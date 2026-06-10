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
  - security
  - helm
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 33ccb30fef12867339bfc8c9e987ba4cf646cb3435b3593fbbc7d70fd615c6c3
source_urls:
  - 'https://docs.openg2p.org/latest/deployment/openg2p-deployment-model'
---
## Origin

GitBook page at `gitbook/deployment/openg2p-deployment-model.md` — the canonical deployment architecture guide for OpenG2P components.

## Summary

OpenG2P provides a Kubernetes-based, cloud-agnostic deployment architecture packaged as Helm charts, scripts, and instructions. Three reference architectures are defined: Sandbox (single-node, all services on one VM), Production Minimum (three-node with separate compute, storage, and reverse-proxy), and Production High-Availability (same three-node design scaled out with redundant control-plane nodes, reverse proxies, and PostgreSQL primary/replica). All environments run as Kubernetes namespaces on the same cluster; a shared `openg2p-commons` namespace provides PostgreSQL, MinIO, Kafka, and other common resources. The deployment enforces two access channels — a private Wireguard VPN channel for admin tools (Rancher, Keycloak) and a public channel for citizen-facing services — hardened by three independent security layers: perimeter firewall, host ufw rules, and nginx source-IP allowlists. The architecture has received an A+ rating in a March 2025 third-party penetration test.

## Key claims

- The deployment is cloud-agnostic and fully on-prem compatible; it uses no cloud-provider-specific components.
- Three architectures are defined: Sandbox (single-node), Production Minimum (three-node), and Production HA (scaled-out three-node). HA is a supported but currently manual/non-automated extension.
- In Production Minimum, PostgreSQL runs natively on the Storage Node; in Sandbox, it runs as a Docker container within each Kubernetes namespace.
- Each environment maps to exactly one Kubernetes namespace. Sharing the same PostgreSQL server across environments is possible but requires distinct database names per environment.
- Admin tooling (Rancher, Keycloak) is never exposed to the public internet; it is reachable only via Wireguard VPN or from within the private network.
- Channel separation is enforced by three independent layers — perimeter/cloud firewall, host ufw, and nginx source-IP allowlist — not by separate network interfaces.
- The nginx allowlist is the durable enforcement guarantee: it rejects requests from non-authorized source IPs regardless of the `Host` header, even after public 80/443 is opened for citizen services.
- On AWS, binding admin services to the private IP is insufficient to hide them from the internet (Elastic IP is 1:1 NAT); the firewall and nginx allowlist remain the enforcing boundary.
- The current automation provisions only the minimum (single control-plane) configuration; HA scaling is a manual extension step.
- Istio is used as the service mesh and ingress gateway, enabling mTLS, advanced traffic management (canary, A/B), rate limiting, and observability (Kiali).
- SSL/TLS terminates at Nginx; traffic onward to the Istio Ingress Gateway is plain HTTP.
- Prometheus/Grafana handle system monitoring; FluentD ships logs to OpenSearch; OpenSearch handles log indexing and reporting.
- An additional node (beyond the three) is always required for backups and hosting local Git/Docker repositories.

## Terminology introduced

- **Sandbox (Single-node)** — all deployment components on one VM, multiple environments as Kubernetes namespaces; suited for dev/QA and small pilots.
- **Production — Minimum (Three-node)** — compute/storage/reverse-proxy separation; suited for pilots and small-scale production where some downtime is acceptable.
- **Production — High-Availability** — scaled-out three-node design with redundant control-plane, reverse proxies, and PostgreSQL replication; suited for citizen-facing portals requiring near-zero downtime.
- **Private channel** — access path for admin tools (Rancher, Keycloak) over Wireguard VPN, never public.
- **Public channel** — access path for citizen-facing services over the public internet.
- **openg2p-commons** — shared Helm chart providing common infrastructure per environment (PostgreSQL, MinIO, Kafka, etc.).
- **Private Access Channel** — fine-grained per-environment access control mechanism combining Wireguard, Nginx, and Istio Gateway.
- **Wireguard Bastion / Wireguard Server** — interchangeable terms for the Wireguard VPN node.
- **RKE2** — the Kubernetes distribution used for the HA control-plane (3 server nodes with embedded etcd).

## Cross-references

- OpenG2P Registry
- OpenG2P PBMS (Payments and Benefits Management System)
- SPAR
- G2P Bridge
- Beneficiary Portal
- Rancher (cluster management)
- Keycloak (organisation-wide SSO and authorisation)
- Istio and Istio Ingress Gateway
- Wireguard (VPN)
- Nginx (reverse proxy and SSL termination)
- NFS (Kubernetes persistent storage)
- PostgreSQL (primary database)
- MinIO (object storage)
- Kafka (messaging)
- Prometheus and Grafana (monitoring)
- FluentD and OpenSearch (log collection and indexing)
- Helm charts for deployment packaging

## Notes for synthesis

- The HA architecture is documented but explicitly noted as not yet automated — entity and concept pages should reflect this as an aspirational/manual path rather than a default.
- PostgreSQL placement differs significantly between Sandbox (Docker in-cluster) and Production (native VM) — this distinction matters for the data model and deployment shape of any entity that owns a database.
- The three-layer security model (firewall → ufw → nginx allowlist) is a notable design decision worth capturing in any concept or entity page covering OpenG2P security or deployment. The rationale for the nginx allowlist as the "durable" layer (versus bind address or firewall alone) is explicitly explained and non-obvious.
- The AWS/Elastic IP caveat is a deployment gotcha not derivable from architecture diagrams alone — worth surfacing in any deployment playbook.
- The backup/Git/Docker node requirement (one extra node beyond the core architecture) is easily missed; it should be noted in deployment prerequisite playbooks.
