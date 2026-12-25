---
title: OpenG2P Deployment Architecture
type: source
slug: source-gitbook-deployment-openg2p-deployment-model
sources:
  - gitbook/deployment/openg2p-deployment-model.md
related: []
tags:
  - deployment
  - kubernetes
  - infrastructure
  - architecture
  - security
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 3d4b6c0e2f8d9a57496fac6d961d511169a70f99dcf761376a135e75bed8dfc6
source_urls:
  - https://docs.openg2p.org/operations/deployment/openg2p-deployment-model
---
## Origin

GitBook page at `gitbook/deployment/openg2p-deployment-model.md` — the canonical overview of OpenG2P's production-grade Kubernetes-based deployment architecture.

## Summary

OpenG2P provides a Kubernetes-based deployment model packaged as Helm charts, scripts, and instructions that is cloud-agnostic and suitable for on-premises deployments. Three deployment tiers are defined — Sandbox (single-node), Production Minimum (four-node: Reverse Proxy, Compute, Storage, Backup), and Production High-Availability (same topology scaled out with redundant control-plane nodes, reverse proxies, and PostgreSQL primary/replica). All architectures share a common channel separation model with exactly two access paths: a private channel over Wireguard VPN for admin tools and a public channel for citizen-facing services, enforced through three independent layers (cloud/perimeter firewall, host ufw, nginx allowlist). Environments map to Kubernetes namespaces and share common infrastructure components installed via the `openg2p-commons` Helm chart; a single PostgreSQL instance per environment is the norm. The deployment has earned an A+ rating in third-party penetration testing (March 2025 audit).

## Key claims

- Three deployment architectures are defined: **Sandbox (single-node)**, **Production — Minimum (four-node)**, and **Production — High-Availability** (same design, more nodes).
- Production — Minimum is a four-node topology: Reverse Proxy, Compute (Kubernetes/RKE2), Storage, and a dedicated Backup node; the Backup node is **required for production**.
- The deployment is **cloud-agnostic** — no cloud-specific components; suitable for on-premises.
- The same deployment model is used for development and production, reducing transition complexity.
- Access control uses exactly two channels: private (Wireguard VPN) for admin tools and public for citizen-facing services.
- Channel separation is enforced by three independent layers: perimeter/cloud firewall, host `ufw`, and nginx source-allowlist — not by separate network interfaces.
- On AWS, binding admin nginx to the private IP is insufficient because Elastic IP is a 1:1 NAT; the firewall + nginx allowlist enforce the boundary.
- Each environment runs in its own Kubernetes namespace, using `openg2p-commons` for shared resources (PostgreSQL, S3, Kafka, Keycloak).
- For sandbox, PostgreSQL runs as Docker inside the namespace; for production, PostgreSQL runs natively on the Storage Node.
- Rancher runs **in-cluster** (not on a separate management cluster) across all architectures.
- For sandbox, Rancher uses **local authentication** — no infrastructure-level Keycloak. Keycloak is installed per environment by the commons-base chart.
- SSL terminates at Nginx; traffic onward to the Istio Ingress Gateway is HTTP.
- Scaling to the HA layout (extra control-plane nodes, redundant reverse proxies, PostgreSQL replication) is a supported but **not yet automated** architecture step.
- An environment requires: a short name (used as namespace and domain label), a wildcard domain, `openg2p-commons` install, and module installs (Registry, PBMS, SPAR, G2P Bridge, Beneficiary Portal).
- Logging uses an OpenTelemetry + Grafana Loki pipeline (OTel agent → gateway → Loki, backed by MinIO), replacing an earlier Fluentd/OpenSearch stack.
- Monitoring uses Prometheus and Grafana.

## Terminology introduced

- **Sandbox (Single-node)** — all OpenG2P components including Kubernetes, Wireguard, Nginx, NFS run on one VM; environments are namespaces.
- **Production — Minimum** — four-node topology (Reverse Proxy, Compute, Storage, Backup); suited for pilots and small-scale production where high uptime is not critical.
- **Production — High-Availability** — same four-tier design scaled out with redundant nodes for near-zero downtime; suited for citizen-facing portals.
- **Private channel** — admin-only access path, reachable only over Wireguard VPN or from inside the private network.
- **Public channel** — citizen-facing access path, exposed to the internet.
- **openg2p-commons** — the Helm chart that installs shared infrastructure resources (PostgreSQL, S3/MinIO, Kafka, Keycloak) for each environment namespace.
- **Environment** — an isolated Kubernetes namespace for a specific purpose (dev, qa, staging, prod, pilot); each has its own domain label and `openg2p-commons` instance.
- **Wireguard Bastion / Wireguard Server** — the VPN component providing the private access channel (terms used interchangeably).
- **Istio Ingress Gateway** — routes external traffic from Nginx into Kubernetes services; provides mTLS, traffic management, and observability.
- **Rancher** — Kubernetes cluster management UI, runs in-cluster; uses local auth at infrastructure level (not Keycloak).

## Cross-references

- Helm charts release catalog (referenced as `../releases/helm-charts.md`)
- Private Access Channels deployment guide (`../operations/deployment/deployment-guide/private-access-channel.md`)
- Prerequisites & Procurement — Compute (`../operations/deployment/prerequisites-procurement.md`)
- Backups documentation (`../operations/deployment/backups/`)
- Security audit March 2025 (`../privacy-and-security/security-audits/security-audit-2025-march.md`)
- `openg2p-commons` Helm chart page (`openg2p-commons-helm-chart.md`)
- Base infrastructure installation instructions
- OpenG2P modules: Registry, PBMS, SPAR, G2P Bridge, Beneficiary Portal
- Third-party components: Wireguard, Nginx, Istio, Rancher, Keycloak, NFS, PostgreSQL, Prometheus, Grafana, OpenTelemetry, Grafana Loki, MinIO, RKE2

## Notes for synthesis

- The document states HA scaling is "a supported architecture but a manual/extension step today, not yet automated" — entity pages for deployment should reflect this gap between documented and automated capability.
- The claim that the same deployment model is used for dev and production is a key design rationale worth surfacing in any entity page on deployment.
- PostgreSQL topology differs by tier (Dockerized in namespace for sandbox vs. native on Storage Node for production) — this is non-obvious and worth calling out in entity pages.
- The nginx allowlist as the "durable guarantee" (surviving even after public 80/443 is opened for citizen services) is a notable security design decision worth preserving in concept or entity pages on access control.
- The AWS footnote about Elastic IP NAT is a real operational gotcha that belongs in a deployment entity or playbook, not just the source page.
