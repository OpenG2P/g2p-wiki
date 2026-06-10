---
title: 'Deployment Overview: Sandbox vs Production'
type: source
slug: source-gitbook-deployment-readme
sources:
  - gitbook/deployment/README.md
related: []
tags:
  - deployment
  - sandbox
  - production
  - infrastructure
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: d9297947a9a8a45958d5e0380a2b7c747553bce7b6f3e42320cf739a7c60732f
source_urls:
  - 'https://docs.openg2p.org/latest/deployment'
---
## Origin

GitBook page at `gitbook/deployment/README.md` — the top-level entry point for the OpenG2P Deployment section.

## Summary

The source introduces the two deployment shapes OpenG2P supports: Sandbox (single-node) and Production (multi-node). It presents a comparison table of the two shapes across machines, TLS, DNS, admin access, and procurement lead time, then directs readers to the appropriate automation guides. A callout note warns that single-node pilots require a PostgreSQL migration when moving to production, and that High-Availability production (more than 3 nodes) is a supported architecture but not yet automated.

## Key claims

- OpenG2P has exactly two deployment shapes: Sandbox (single-node) and Production (multi-node).
- Sandbox targets evaluation, dev/QA, demos, and budget pilots; Production targets pilots and production rollouts.
- Production minimum requires 3 VMs: Reverse Proxy (RP), Compute, and Storage.
- Production High-Availability adds more nodes of the same shape (HA control plane, redundant RPs, PG primary/replica) but is not yet automated.
- Sandbox uses Let's Encrypt or self-signed TLS; Production requires a customer CA certificate (commercial or sovereign).
- Production requires customer DNS for both admin and citizen records; DNS is optional for Sandbox.
- Admin access in Production is via Wireguard VPN plus a private channel; Sandbox allows direct access with optional Wireguard.
- Production procurement lead time is 2–4 weeks (compute + certificate); Sandbox has none.
- Data on Kubernetes-hosted PostgreSQL in a single-node deployment must be migrated to standalone PostgreSQL when moving to production.
- The Sandbox path links to a single-node automation guide; the Production path starts with a Prerequisites & Procurement page, then an infrastructure automation guide.
- A separate architecture page (`openg2p-deployment-model.md`) covers deployment models, architecture, and channel separation conceptually.

## Terminology introduced

- **Single-Node** — the sandbox deployment shape running on one VM.
- **Production path** — the multi-node deployment shape; has two configurations: Minimum (3-node, automated) and High-Availability (more nodes, not yet automated).
- **Minimum configuration** — the 3-VM production setup (RP, Compute, Storage) that the automation provisions today.
- **High-Availability configuration** — the production configuration with additional nodes for redundancy; supported architecture but not yet automated.
- **RP** — Reverse Proxy node in the 3-VM production topology.
- **Wireguard VPN** — the admin access channel required for Production deployments.

## Cross-references

- Single-Node automation guide (referenced as `operations/deployment/infrastructure-setup/single-node-automation`)
- Prerequisites & Procurement page (referenced as `operations/deployment/prerequisites-procurement`)
- Three-node infrastructure automation guide (referenced as `operations/deployment/infrastructure-setup/three-node-automation/`)
- PostgreSQL migration guide for transitioning from Docker-on-Kubernetes to standalone PostgreSQL
- OpenG2P Deployment Architecture page (`openg2p-deployment-model.md`)

## Notes for synthesis

The source is a routing/overview page with minimal technical depth — it establishes topology vocabulary (Minimum vs HA, RP/Compute/Storage node roles) but defers details to linked pages. The HA configuration being "supported but not yet automated" is a notable gap worth flagging in any deployment entity page. The PostgreSQL migration warning implies a known operational risk for single-node pilots that get promoted to production.
