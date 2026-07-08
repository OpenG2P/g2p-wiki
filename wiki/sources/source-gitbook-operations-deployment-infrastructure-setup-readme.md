---
title: Production Deployment — Infrastructure Setup Overview
type: source
slug: source-gitbook-operations-deployment-infrastructure-setup-readme
sources:
  - gitbook/operations/deployment/infrastructure-setup/README.md
related:
  - concept-openg2p-deployment
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-pbms
  - entity-spar
tags:
  - deployment
  - infrastructure
  - production
  - kubernetes
  - rke2
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 116eec46723b0a254cc757f8183815662c5ee0fd2f048be2d575fef2779b5d9f
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/infrastructure-setup'
---
## Origin

GitBook page at `gitbook/operations/deployment/infrastructure-setup/README.md`, part of the OpenG2P operations/deployment section describing the production deployment model and rollout sequence.

## Summary

Production OpenG2P deployments run across three role-specialised VM types — Reverse Proxy, Compute (Kubernetes via RKE2), and Storage (PostgreSQL + NFS) — with a Wireguard VPN for admin access and public channels for citizen-facing services. Two configurations share the same architecture: Minimum (four nodes, suitable for pilots) and High-Availability (more nodes, for near-zero-downtime deployments). A production rollout follows five sequential stages — Procurement, Provisioning, Infrastructure, Environment, and Modules — where Stages 3 and 4 are executed by a single `openg2p-prod.sh` script. Stages 3 and 4 are strictly serial, but Stage 1 (Procurement) can run in parallel with Stage 2 (Provisioning) since DNS and TLS certificate delivery typically takes 2–4 weeks. Ongoing operational responsibilities — backups and production best practices — must begin before go-live.

## Key claims

- Production has two configurations: **Production — Minimum** (four nodes: one Reverse Proxy, one Compute, one Storage, one Backup) and **Production — High-Availability** (more nodes with HA Kubernetes control plane, redundant RPs, and PostgreSQL primary/replica).
- The Backup node is required for production and installed via a separate backup automation tool; HA is a supported extension but not yet automated.
- The five stages are: Procurement, Provisioning, Infrastructure, Environment, Modules; Stages 3–5 are strictly serial.
- Stage 1 (Procurement) carries a 2–4 week lead time for DNS and TLS certificates and should start in parallel with Stage 2 (Provisioning).
- Stages 3 and 4 are executed as one command via `openg2p-prod.sh`; the environment stage runs at the tail of that script and can be re-run independently with `./openg2p-prod.sh --stage environment`.
- Stage 3 (Infrastructure) produces: RKE2, Istio, Rancher with local auth, monitoring, logging, Wireguard, Nginx with customer-provided TLS, NFS server, and host PostgreSQL.
- Stage 4 (Environment) produces: a working namespace with Rancher Project, Istio Gateway, `openg2p-commons-base`, and `openg2p-commons-services` (PostgreSQL, Kafka, MinIO, Redis, Keycloak realm, Superset, eSignet, ODK, etc.).
- Stage 5 (Modules) installs per-product Helm charts: Registry, PBMS, SPAR, G2P Bridge.
- Sandbox (single-node) collapses all five stages into one VM and two scripts; the staged flow applies only to production.
- Ongoing responsibilities — backups and production best practices (hardening, HA, air-gap, RBAC) — are continuous, not a deployment stage, and must be in place before go-live.

## Terminology introduced

- **Production — Minimum** — four-node production configuration suitable for pilots or small-scale deployments where some downtime is acceptable.
- **Production — High-Availability (HA)** — multi-node configuration with redundant control plane, load-balanced reverse proxies, and PostgreSQL primary/replica; supported but not yet fully automated.
- **openg2p-prod.sh** — the main infrastructure automation script that executes Stages 3 and 4 together.
- **openg2p-commons-base / openg2p-commons-services** — Helm charts that provide shared platform services (Kafka, MinIO, Redis, Keycloak, Superset, eSignet, ODK, etc.) into a production namespace.
- **Reverse Proxy VM** — role-specialised node running Nginx with customer-supplied TLS; fronts public and admin traffic.
- **Compute VM** — role-specialised node running the RKE2 Kubernetes cluster.
- **Storage VM** — role-specialised node hosting PostgreSQL and NFS.

## Cross-references

- OpenG2P Deployment Architecture (conceptual model page)
- Sandbox — Single-Node deployment path
- Prerequisites & Procurement page
- Provisioning page and AWS Provisioning sub-page
- Infrastructure Automation (production-automation) section
- Environment Setup (multi-node) page
- Registry deployment, PBMS deployment, SPAR deployment, G2P Bridge deployment
- Backups section (pgBackRest, etcd snapshots, rancher-backup, restic)
- Production Best Practices page
- Wireguard VPN
- RKE2, Istio, Rancher
- Keycloak, Kafka, MinIO, Redis, Superset, eSignet, ODK

## Notes for synthesis

- The source explicitly states HA mode is "manual/extension work today, not yet automated" — entity or comparison pages covering deployment topology should flag this gap.
- Stages 3 and 4 being a single command is a non-obvious operational fact worth surfacing in any entity page for the infrastructure automation tooling.
- The 2–4 week lead time for DNS/TLS is a planning constraint that playbook pages for production rollout should capture in their Enter/Exit conditions.
