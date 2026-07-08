---
title: OpenG2P Deployment Architecture
type: source
slug: source-gitbook-deployment-openg2p-deployment-model
sources:
  - gitbook/deployment/openg2p-deployment-model.md
related:
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-pbms
  - entity-spar
tags:
  - deployment
  - kubernetes
  - architecture
  - infrastructure
  - security
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: c01a9c860af7f0eae8786e27783d047f20bba829395d974c283dbfcc91db3e3b
source_urls:
  - 'https://docs.openg2p.org/latest/deployment/openg2p-deployment-model'
---
## Origin

GitBook page at `gitbook/deployment/openg2p-deployment-model.md`, the primary reference document for OpenG2P's production deployment architecture and infrastructure model.

## Summary

OpenG2P provides a Kubernetes-based, cloud-agnostic deployment architecture offered as a package of Helm charts, scripts, and guidelines. Three deployment tiers are defined: Sandbox (single-node, for dev/QA/small pilots), Production — Minimum (four-node topology: Reverse Proxy, Compute, Storage, Backup — for pilots and small-scale production), and Production — High-Availability (the minimum topology scaled out with redundant control-plane nodes, reverse proxies, and PostgreSQL primary/replica for near-zero-downtime citizen-facing deployments). Across all tiers, exactly two access channels exist: a private channel (admin tools, reachable only over Wireguard VPN) and a public channel (citizen-facing services). Channel separation is enforced by three independent layers — perimeter firewall, host ufw rules, and nginx source allowlists — not by physical network interfaces. Environments map to Kubernetes namespaces; each installs `openg2p-commons` shared infrastructure (PostgreSQL, MinIO, Kafka) plus any combination of Registry, PBMS, SPAR, G2P Bridge, and Beneficiary Portal modules. The architecture earned an A+ rating in third-party penetration testing (March 2025).

## Key claims

- The deployment is cloud-agnostic and fully suitable for on-prem setups; it uses no cloud-specific components.
- Sandbox topology: single VM running Kubernetes, Nginx, Wireguard, NFS, and PostgreSQL (Dockerized per namespace); multiple environments as namespaces.
- Production — Minimum is a **four-node** topology (Reverse Proxy, Compute/K8s, Storage, Backup); PostgreSQL and NFS run on the Storage node (native install, not Dockerized).
- Production — HA adds extra RKE2 control-plane nodes (3-node embedded etcd), redundant Nginx nodes behind a load balancer/VIP, and PostgreSQL primary/replica — same design, more nodes.
- Scaling to HA is a supported but currently manual/extension step; the automation provisions single control-plane only.
- Private channel is reachable only over Wireguard VPN or from inside the private subnet; it is never exposed to the public internet.
- The nginx source allowlist (layer 3) is the durable guarantee: admin server blocks carry `allow <wg_subnet>; allow <private_subnet>; deny all;`, enforced independently of whether public 80/443 is open.
- On AWS, binding the admin listener to a private IP is insufficient because Elastic IP is a 1:1 NAT; the firewall and nginx source allowlist are the actual boundary.
- Keycloak provides organisation-wide SSO for OpenG2P applications; in Sandbox, Rancher uses local authentication (no infrastructure-level Keycloak).
- Sandbox uses dnsmasq for `*.<local_domain>` (default `openg2p.test`) and a local CA for self-signed certificates; no public DNS or Let's Encrypt involved.
- Istio service mesh provides ingress gateway, mTLS, traffic management, and observability (via Kiali); Nginx terminates TLS and forwards HTTP to the Istio NodePort.
- Logging pipeline: OpenTelemetry agent → gateway → Grafana Loki (backed by MinIO); replaced Fluentd/OpenSearch.
- Each environment requires: a short name (no hyphens), a wildcard domain (`*.<env>.<domain>`), `openg2p-commons` install, and module installs.
- All modules within an environment share one PostgreSQL instance (Dockerized in sandbox, native on storage node in production).

## Terminology introduced

- **Sandbox (Single-node)** — all-in-one deployment tier for dev/QA/small pilots.
- **Production — Minimum** — four-node production tier for pilots and small-scale production.
- **Production — High-Availability (HA)** — scaled-out production tier for near-zero-downtime requirements.
- **Private channel** — admin access path, restricted to Wireguard VPN or private subnet.
- **Public channel** — citizen-facing access path, exposed to the internet.
- **openg2p-commons** — shared infrastructure Helm chart installed per environment (PostgreSQL, MinIO, Kafka, Keycloak, etc.).
- **Environment** — an isolated Kubernetes namespace for a specific lifecycle stage (dev, QA, staging, pilot, production).
- **Wireguard Bastion / Wireguard Server** — terms used interchangeably for the VPN node providing private channel access.
- **Private access channel** — the enforced combination of Wireguard, Nginx allowlist, and firewall rules that restricts admin-tool access.

## Cross-references

- openg2p-commons Helm chart
- Rancher (cluster management)
- Keycloak (SSO / authorisation)
- Istio / Ingress Gateway (service mesh, traffic management)
- Nginx (reverse proxy, TLS termination)
- Wireguard (VPN, private access channel)
- NFS (Kubernetes persistent storage)
- PostgreSQL (primary database)
- MinIO (object storage)
- Kafka (message broker)
- Prometheus and Grafana (monitoring)
- OpenTelemetry and Grafana Loki (logging pipeline)
- RKE2 (Kubernetes distribution)
- pgBackRest, etcd snapshots, rancher-backup, restic (backup tooling on the Backup node)
- Registry, PBMS, SPAR, G2P Bridge, Beneficiary Portal (OpenG2P application modules)
- Kiali (Istio observability UI)
- Security audit 2025 March (referenced for A+ pentest rating)

## Notes for synthesis

- The three-layer channel-separation model (firewall → ufw → nginx allowlist) is a cross-cutting security pattern applicable to all deployment tiers; worth capturing in a concept or comparison page on access control.
- HA scaling is architecturally documented but not yet automated — entity or deployment pages should flag this gap clearly to avoid implementors expecting full automation.
- The claim that Production — Minimum is "four nodes" (including Backup) differs from the table description of "four-node topology" names (Reverse Proxy, Compute, Storage, Backup) but also a diagram titled "Three Node" — the source has a minor internal inconsistency in naming; the body text is authoritative (four nodes).
- PostgreSQL installation mode differs by tier (Dockerized per namespace in sandbox vs. native on storage node in production) — this distinction is operationally significant and should be surfaced in any entity or deployment guide page.
