---
title: 'Production Deployment: Infrastructure Setup Overview'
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
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 2cbe7b75e0b2368fb5029aca798995c101d0119e7a981986557324619f8797fc
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/infrastructure-setup'
---
## Origin

GitBook page at `gitbook/operations/deployment/infrastructure-setup/README.md` — the overview and sequencing guide for production OpenG2P deployments.

## Summary

Production OpenG2P deployments run across three role-specialised VMs: Reverse Proxy, Compute (Kubernetes via RKE2), and Storage (host PostgreSQL + NFS), with admin tooling behind a Wireguard VPN. Two configurations exist — Production Minimum (three nodes, suitable for pilots) and Production High-Availability (multiple nodes with redundant control plane and PostgreSQL primary/replica) — sharing the same architecture but differing in node count; only the three-node configuration is currently automated. A full rollout proceeds through five ordered stages (Procurement → Provisioning → Infrastructure → Environment → Modules), where stages 3 and 4 are driven by a single script (`openg2p-prod.sh`) and stage 1 can run in parallel with stage 2 due to its 2–4 week lead time for DNS and TLS certificates. Ongoing operational responsibilities — backups and hardening — are continuous concerns that must be in place before go-live, not one-time deployment steps. The sandbox path (single-node, pair of scripts) is an entirely separate track and does not follow this staged model.

## Key claims

- Production uses three VM roles: **Reverse Proxy**, **Compute** (Kubernetes), and **Storage** (PostgreSQL + NFS).
- **Production Minimum** = 3 nodes (1 RP, 1 Compute, 1 Storage); suitable for pilots and small-scale production where some downtime is acceptable. This is the configuration automated today.
- **Production High-Availability** = more nodes with HA Kubernetes control plane, redundant RPs behind a load balancer, and PostgreSQL primary/replica; supported but not yet automated (manual/extension work).
- Both configurations share the same architecture; HA is a scaling-up of Minimum, not a redesign.
- Deployment proceeds through five stages; stages 3–5 are strictly serial; stage 1 (Procurement) can overlap with stage 2 (Provisioning).
- Stage 1 (Procurement) has a **2–4 week lead time** due to DNS record creation and TLS certificate issuance.
- Stage 3 (Infrastructure) delivers: RKE2, Istio, Rancher (local auth), monitoring, logging, Wireguard, Nginx with customer-provided TLS, NFS server, and host PostgreSQL.
- Stage 4 (Environment) delivers: namespace, Rancher Project, Istio Gateway, `openg2p-commons-base` and `openg2p-commons-services` (PostgreSQL, Kafka, MinIO, Redis, Keycloak realm, Superset, eSignet, ODK). Public ports 80/443 opened.
- **Stages 3 and 4 are one command**: `openg2p-prod.sh` runs the environment install as its final `--stage environment` phase; stage 4 can also be re-run standalone.
- Stage 5 (Modules) installs per-product Helm charts (Registry, PBMS, SPAR, G2P Bridge) into the prepared environment.
- Backups (pgBackRest, etcd snapshots, rancher-backup, restic for NFS/configs) must be configured and drills scheduled **before** go-live.
- Sandbox collapses all five stages to a single VM and two scripts; the staged production model does not apply to it.

## Terminology introduced

- **RKE2** — the Kubernetes distribution used for the Compute node.
- **openg2p-commons-base** / **openg2p-commons-services** — Helm chart bundles that install shared infrastructure (databases, messaging, auth, analytics, forms) into the environment namespace.
- **openg2p-prod.sh** — the infrastructure automation script that runs stages 3 and 4 together.
- **env-cluster.sh** — the underlying script behind the environment stage, usable standalone for multi-environment deployments.
- **Production Minimum** — the three-node, currently-automated production configuration.
- **Production High-Availability (HA)** — the multi-node, redundant configuration; documented but not yet automated.

## Cross-references

- OpenG2P Deployment Architecture (conceptual model)
- Registry, PBMS, SPAR, G2P Bridge products (Stage 5 module Helm charts)
- Sandbox Single-Node path (alternative non-staged track)
- Prerequisites & Procurement page (Stage 1 detail)
- Infrastructure Automation / three-node-automation (Stage 3 detail)
- Environment Setup / environment-setup-multi-node (Stage 4 standalone reference)
- Backups section (pgBackRest, etcd, rancher-backup, restic)
- Production Best Practices page (hardening, HA recommendations, air-gap, RBAC)
- Wireguard VPN (admin access channel)
- Istio (service mesh)
- Rancher (Kubernetes management UI)

## Notes for synthesis

- The collapse of stages 3 and 4 into a single script invocation is architecturally significant — entity and playbook pages covering production deployment should note that the infrastructure and environment phases are not independently invoked tools.
- The HA configuration exists conceptually and is documented as a supported path, but automation coverage is explicitly incomplete; synthesis passes should not imply HA is fully automated.
- The 2–4 week lead time for stage 1 is a planning constraint that playbooks should surface early — it is easy to overlook and delays the rest of the pipeline.
- `openg2p-commons-services` bundles a notable list of dependencies (Kafka, MinIO, Redis, Keycloak, Superset, eSignet, ODK) that are worth cross-referencing against individual module dependency claims.
