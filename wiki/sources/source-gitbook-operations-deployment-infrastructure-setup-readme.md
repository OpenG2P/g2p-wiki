---
title: Production Deployment — Infrastructure Setup Overview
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
  - networking
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: ab32d8fee6d0d3b123680934b4034968f95805846c16a70e788e62deb8b2bec1
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/infrastructure-setup'
---
## Origin

GitBook page at `gitbook/operations/deployment/infrastructure-setup/README.md`, the top-level overview for production OpenG2P deployment covering architecture, the five-stage rollout sequence, and ongoing operational responsibilities.

## Summary

Production OpenG2P deployments run across three role-specialised VM types — Reverse Proxy, Compute (Kubernetes via RKE2), and Storage (PostgreSQL + NFS) — with admin tooling behind a Wireguard VPN and citizen-facing traffic on public channels. Two configurations exist: a minimum four-node setup (Reverse Proxy, Compute, Storage, Backup) suitable for pilots and small-scale production, and a High-Availability configuration with redundant control planes and load-balanced reverse proxies for large-scale or near-zero-downtime needs. Both share the same architecture; the HA variant is a supported scale-up but is not yet fully automated. Rollout follows five stages — Procurement, Provisioning, Infrastructure, Environment, and Modules — where Stages 3 and 4 are executed by a single script (`openg2p-prod.sh`) and Stages 1 and 2 can be parallelised. Procurement in particular carries a 2–4 week lead time for DNS and TLS certificate delivery. The sandbox single-node path is explicitly called out as a separate, collapsed alternative for evaluation and dev/QA use.

## Key claims

- Production deployments use three VM roles: Reverse Proxy, Compute (Kubernetes), and Storage (PostgreSQL + NFS).
- Admin tools are placed behind a Wireguard VPN; citizen-facing services use public 80/443.
- The minimum production configuration is four nodes (Reverse Proxy, Compute, Storage, Backup); the Backup node is required before go-live.
- The HA configuration adds redundant Kubernetes control planes, load-balanced Reverse Proxies, and a PostgreSQL primary/replica pair; it is supported but not yet automated.
- Rollout has five stages: Procurement → Provisioning → Infrastructure → Environment → Modules. Stages 1 and 2 may run in parallel; Stages 3–5 are strictly serial.
- Stage 1 (Procurement) typically takes 2–4 weeks due to DNS and TLS certificate lead times.
- Stages 3 and 4 are executed by the same script (`openg2p-prod.sh`); the environment stage can be re-run independently with `--stage environment`.
- The Infrastructure stage installs RKE2, Istio, Rancher (local auth), monitoring, logging, Wireguard, Nginx with customer-provided TLS, NFS, and host PostgreSQL.
- The Environment stage installs `openg2p-commons-base` and `openg2p-commons-services`, which include PostgreSQL, Kafka, MinIO, Redis, Keycloak realm, Superset, eSignet, and ODK.
- Stage 5 (Modules) installs product-specific Helm charts (Registry, PBMS, SPAR, G2P Bridge, etc.).
- Backups (pgBackRest, etcd snapshots, rancher-backup, restic) must be configured before go-live, not after.
- The sandbox single-node path collapses all five stages into one VM and two scripts; it is a different path from production, not a subset.

## Terminology introduced

- **Reverse Proxy VM** — the VM role that terminates TLS, runs Nginx, and routes public traffic.
- **Compute VM** — the Kubernetes (RKE2) worker node VM role.
- **Storage VM** — the VM role hosting PostgreSQL directly on the host OS and NFS storage.
- **Backup node** — a fourth VM required in minimum production; runs backup automation (pgBackRest, etcd, rancher-backup, restic).
- **Production — Minimum** — four-node configuration; suitable for pilots where some downtime is acceptable.
- **Production — High-Availability** — multi-node configuration for near-zero-downtime at scale; not yet fully automated.
- **openg2p-prod.sh** — the infrastructure automation script that runs both Stages 3 (Infrastructure) and 4 (Environment).
- **openg2p-commons-base / openg2p-commons-services** — Helm chart bundles that install shared platform services (Kafka, MinIO, Redis, Keycloak, Superset, eSignet, ODK, PostgreSQL) into the environment namespace.
- **Sandbox — Single-Node** — the evaluation/dev path; not production; collapses all five stages into one VM.

## Cross-references

- OpenG2P Deployment Architecture (conceptual model page)
- Prerequisites & Procurement page
- Provisioning page and AWS Provisioning sub-page
- Infrastructure Automation (production-automation)
- Environment Setup (multi-node, standalone path via `env-cluster.sh`)
- Farmer Registry deployment
- PBMS deployment
- SPAR deployment
- G2P Bridge deployment
- Backups (pgBackRest, etcd snapshots, rancher-backup, restic)
- Production Best Practices page

## Notes for synthesis

- Stages 3 and 4 being unified under one script (`openg2p-prod.sh`) is operationally significant — entity pages for the infrastructure automation should reflect that the environment install is a stage within, not a separate tool.
- The HA configuration is described as "supported but not yet automated" — entity or deployment pages should not imply full automation exists for HA today.
- The source explicitly distinguishes sandbox from production; any entity page covering deployment should preserve this distinction rather than treating sandbox as a lighter production variant.
- `openg2p-commons-base` and `openg2p-commons-services` are bundle names worth capturing in entity or comparison pages covering the shared services layer.
