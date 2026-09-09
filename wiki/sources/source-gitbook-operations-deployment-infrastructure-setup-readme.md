---
title: 'GitBook: Operations / Deployment / Infrastructure Setup — Production Overview'
type: source
slug: source-gitbook-operations-deployment-infrastructure-setup-readme
sources:
  - gitbook/operations/deployment/infrastructure-setup/README.md
related: []
tags:
  - deployment
  - infrastructure
  - production
  - kubernetes
  - operations
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 4f8296c449d7e5bf29ecf501a117ac42ac589eaa4be6551ee5daef40f8b154d1
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/infrastructure-setup'
---
## Origin

GitBook page at `gitbook/operations/deployment/infrastructure-setup/README.md` — the top-level overview of the OpenG2P production deployment sequence.

## Summary

Production OpenG2P deployments use three role-specialised VM types — Reverse Proxy, Compute (Kubernetes via RKE2), and Storage (PostgreSQL + NFS) — with admin tooling behind a Wireguard VPN and citizen-facing services on public 80/443. Two configurations share the same architecture: a four-node minimum (Reverse Proxy, Compute, Storage, Backup) suitable for pilots, and a high-availability variant with redundant control-plane nodes and a PostgreSQL primary/replica, intended for large-scale or near-zero-downtime deployments. A production rollout proceeds through five sequential stages — Procurement, Provisioning, Infrastructure, Environment, and Modules — where Procurement and Provisioning may run in parallel because cert and DNS requests carry a 2–4-week lead time. Stages 3 through 5 are strictly serial. Sandbox deployments collapse all five stages into a single VM and a single shell script, and are explicitly out of scope for this production guide.

## Key claims

- Three VM roles: Reverse Proxy, Compute (Kubernetes), and Storage (PostgreSQL + NFS).
- Admin tools are reachable only over a Wireguard VPN; citizen-facing services are on the public channel.
- Minimum production configuration requires four nodes: Reverse Proxy, Compute, Storage, and a Backup node; the Backup node is mandatory for production (not optional).
- High-Availability configuration adds HA Kubernetes control-plane nodes, redundant Reverse Proxies behind a load balancer, and PostgreSQL primary/replica; described as "manual/extension work today, not yet automated."
- Five deployment stages: (1) Procurement, (2) Provisioning, (3) Infrastructure, (4) Environment, (5) Modules.
- Stages 1 and 2 may run in parallel; Stages 3, 4, and 5 are strictly serial.
- DNS and TLS certificate procurement typically takes 2–4 weeks and must be started early.
- Stages 3 and 4 scaffolding are driven by the same script (`openg2p-prod.sh`); environment scaffolding runs as the `environment` stage at the tail of that script and does not require Wireguard (uses SSH tunnel).
- Commons components (Kafka, MinIO, Keycloak, Superset, eSignet, ODK, etc.) are installed via the Rancher UI, not via `openg2p-prod.sh`, and require Wireguard to be connected first.
- Backups (pgBackRest, etcd snapshots, rancher-backup, restic) must be configured before go-live, not after.
- Sandbox uses `openg2p-single-node.sh` on a single VM; the five-stage flow is production-only.

## Terminology introduced

- **Reverse Proxy** — VM role handling public ingress via Nginx with customer-provided TLS.
- **Compute node** — VM running the RKE2 Kubernetes cluster.
- **Storage node** — VM hosting PostgreSQL (directly on the host OS) and NFS for persistent volumes.
- **Backup node** — fourth VM required for production; managed by the separate backup automation.
- **Production — Minimum** — four-node configuration acceptable for pilots where some downtime is tolerable.
- **Production — High-Availability** — expanded configuration for near-zero-downtime at scale; not yet fully automated.
- **openg2p-prod.sh** — the shell script that drives Stages 3 and 4 scaffolding.
- **Commons** — shared platform services (Kafka, MinIO, Keycloak, Superset, eSignet, ODK) installed as Helm charts via Rancher UI after Wireguard is up.
- **Environment stage** — the scaffolding sub-stage at the tail of `openg2p-prod.sh` that creates the namespace, Rancher Project, Istio Gateway, Helm repos, and `commons-postgresql` secret.

## Cross-references

- OpenG2P Deployment Architecture conceptual page (`deployment/openg2p-deployment-model.md` in GitBook)
- Prerequisites & Procurement page
- Provisioning page (with AWS Provisioning sub-page)
- Infrastructure Automation (`production-automation/`) — drives Stages 3 and 4 scaffolding
- Environment Setup multi-node page — documents Commons install via Rancher and standalone scaffolding re-runs
- Farmer Registry deployment, PBMS deployment, SPAR deployment, G2P Bridge deployment — Stage 5 per-product pages
- Backups section — pgBackRest, etcd snapshots, rancher-backup, restic
- Production Best Practices page — hardening, HA recommendations, RBAC, Nginx tuning
- Sandbox / Single-Node Automation — alternative path for non-production deployments

## Notes for synthesis

- The HA configuration is described as not yet automated ("manual/extension work today") — entity or playbook pages covering HA should note this gap explicitly.
- The note that Commons must be installed via Rancher UI (not script) is operationally significant and easy to miss; it should surface in any deployment playbook.
- The Backup node is described as "required for production" but installed via a separate automation path — the dependency between Stage 3 and backup setup is implicit, not captured in the five-stage diagram.
- No version pins or Helm chart versions are mentioned in this overview page; those details live in sub-pages.
