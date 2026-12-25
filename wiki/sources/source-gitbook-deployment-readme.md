---
title: Deployment README (GitBook)
type: source
slug: source-gitbook-deployment-readme
sources:
  - gitbook/deployment/README.md
related: []
tags:
  - deployment
  - infrastructure
  - sandbox
  - production
  - kubernetes
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 47afc67aec25a3d05c108d7d6fd46198d12520c94d9af78e2569f7306bc7d091
source_urls:
  - https://docs.openg2p.org/operations/deployment
---
## Origin

GitBook page at `gitbook/deployment/README.md` — the top-level deployment landing page for OpenG2P documentation.

## Summary

OpenG2P offers two deployment shapes: Single-Node (sandbox) and Production, each targeting a different operational stage. Single-Node runs on one VM with a built-in self-signed CA and local DNS, suited for evaluation, dev/QA, demos, and budget pilots. Production requires a minimum of four VMs (Reverse Proxy, Compute, Storage, Backup) with customer-supplied TLS certificates and DNS, and supports a High-Availability extension adding redundant nodes. Access in both cases is gated through Wireguard VPN; Production additionally requires a private channel. The page explicitly warns that PostgreSQL hosted inside Kubernetes on a sandbox deployment must be migrated to a standalone PostgreSQL server before moving to production.

## Key claims

- Single-Node uses a built-in self-signed local CA and dnsmasq for `*.<local_domain>` DNS — no external dependencies.
- Production minimum topology is exactly four nodes: Reverse Proxy, Compute, Storage, and Backup (Backup is required, not optional).
- High-Availability is a supported architecture on top of Production Minimum but is described as "not yet automated."
- Procurement lead time for Production is 2–4 weeks (compute + TLS certificate).
- PostgreSQL data on a Kubernetes-hosted sandbox must be migrated to a standalone PostgreSQL server when transitioning to production.
- Admin access on sandbox is Wireguard/VPC private by default, with an optional public opt-in; Production uses Wireguard VPN plus a private channel.

## Terminology introduced

- **Single-Node** — the sandbox deployment shape: one VM, built-in CA and DNS, no procurement required.
- **Production Minimum** — four-node production configuration: Reverse Proxy (RP), Compute, Storage, Backup.
- **High-Availability (HA)** — production extension adding redundant RPs, HA control plane, and PostgreSQL primary/replica; architecture defined but automation not yet available.
- **Reverse Proxy (RP)** — dedicated node role in the Production topology handling ingress.
- **local_domain** — the wildcard DNS domain used by dnsmasq in Single-Node deployments.

## Cross-references

- Single-Node automation guide (operations/deployment/infrastructure-setup/single-node-automation)
- Production prerequisites and procurement guide (operations/deployment/prerequisites-procurement)
- Production infrastructure automation guide (operations/deployment/infrastructure-setup/production-automation)
- OpenG2P Deployment Architecture conceptual overview (deployment/openg2p-deployment-model)
- PostgreSQL migration guide: transitioning from Docker-on-K8s to standalone PostgreSQL

## Notes for synthesis

- The HA tier is documented as a supported architecture but explicitly flagged as not yet automated — entity or concept pages covering deployment should reflect this gap rather than presenting HA as a fully ready option.
- The mandatory Backup node in Production Minimum is easy to undercount (often omitted in "three-tier" mental models); synthesis should call this out explicitly when describing the production topology.
- No version or release tag is attached to this source; confidence in topology details is high but the HA automation status may change across releases.
