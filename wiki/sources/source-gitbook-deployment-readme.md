---
title: Deployment Overview (GitBook README)
type: source
slug: source-gitbook-deployment-readme
sources:
  - gitbook/deployment/README.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - sandbox
  - production
  - infrastructure
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: aa2040290341441b76ff14d2e045bec576f850877a37ccb7788e5120986bd424
source_urls:
  - 'https://docs.openg2p.org/latest/deployment'
---
## Origin

GitBook page at `gitbook/deployment/README.md` — the top-level deployment landing page for the OpenG2P documentation.

## Summary

OpenG2P offers two deployment shapes: Single-Node (sandbox) and Production. Single-Node targets evaluation, dev/QA, demos, and budget-constrained pilots on one VM with a built-in self-signed CA and local dnsmasq DNS. Production targets pilots and production rollouts on a minimum of four VMs (Reverse Proxy, Compute, Storage, Backup) using customer-provided TLS certificates and DNS, with an optional High-Availability configuration adding more nodes for redundancy. The HA configuration is a supported architecture but is not yet automated. A key operational warning is that data on Kubernetes-hosted PostgreSQL in a single-node deployment must be migrated to standalone PostgreSQL before moving to production.

## Key claims

- Single-Node deployment requires one VM; Production Minimum requires four VMs in fixed roles: Reverse Proxy, Compute, Storage, Backup.
- Single-Node uses a built-in self-signed local CA for TLS; Production requires a customer-provided CA certificate (commercial or sovereign).
- Single-Node uses dnsmasq with a wildcard `*.<local_domain>` pattern; Production requires customer DNS with both admin and citizen records.
- Admin access in Single-Node is Wireguard/VPC private by default with an optional public opt-in; Production uses Wireguard VPN plus a private channel.
- Procurement lead time for Production is 2–4 weeks (compute + certificate); Single-Node has none.
- High-Availability is a supported architecture (more nodes of the same shape — HA control plane, redundant RPs, PG primary/replica) but is not yet automated.
- When graduating from single-node pilot to production, PostgreSQL data hosted inside Kubernetes must be migrated to standalone PostgreSQL.

## Terminology introduced

- **Single-Node** — sandbox deployment shape on one VM with built-in TLS CA and DNS.
- **Production Minimum** — four-node production configuration: Reverse Proxy (RP), Compute, Storage, Backup.
- **High-Availability (HA)** — production configuration with additional nodes for redundancy; supported but not yet automated.
- **Reverse Proxy (RP)** — dedicated VM role in the Production topology handling inbound traffic.
- **Local domain** — the wildcard DNS domain (`*.<local_domain>`) used in Single-Node deployments via dnsmasq.

## Cross-references

- Single-Node automation guide (operations/deployment/infrastructure-setup/single-node-automation)
- Production prerequisites and procurement guide (operations/deployment/prerequisites-procurement)
- Production infrastructure automation (operations/deployment/infrastructure-setup/production-automation)
- OpenG2P Deployment Architecture concept page (openg2p-deployment-model)
- PostgreSQL migration guide: transitioning from Docker-on-K8s to standalone PostgreSQL

## Notes for synthesis

- The HA configuration is explicitly flagged as "supported architecture, not yet automated" — entity or deployment pages should reflect this partial readiness status rather than treating HA as fully available.
- The single-node → production migration requirement for PostgreSQL is a sharp operational gotcha; it warrants a cross-reference in any entity page covering data storage or database configuration.
