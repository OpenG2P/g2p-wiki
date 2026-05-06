---
title: Resource Requirements for OpenG2P Deployment
type: source
slug: source-gitbook-deployment-resource-requirements
sources:
  - gitbook/deployment/resource-requirements.md
related: []
tags:
  - deployment
  - infrastructure
  - compute
  - kubernetes
  - networking
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: efdb0735d9d87050d2fff669f632281331dc10e1d1b2e216c5596f74d58e105f
source_urls:
  - 'https://docs.openg2p.org/latest/deployment/resource-requirements'
---
## Origin

GitBook documentation page at `gitbook/deployment/resource-requirements.md` describing compute, networking, and certificate requirements for deploying OpenG2P.

## Summary

This source specifies the hardware and infrastructure prerequisites for a full OpenG2P deployment across three tiers: single-node, three-node, and full-scale (multi-node Kubernetes). Each tier lists machine purposes, CPU/RAM/disk specifications, and OS requirements (Ubuntu Server 24.04 throughout). Beyond compute, the source defines a domain naming convention, explains DNS mapping requirements (A records to load balancer, wildcard CNAME records for modules), and notes that at least one wildcard TLS certificate is required. The source also recommends single-node for dev/sandbox environments, three-node for pilots and production, and emphasises the importance of backups before attempting single-node production use.

## Key claims

- Single-node deployment requires one compute node with 16 vCPU / 64 GB RAM / 128 GB SSD and 2 NICs; supports 2 full OpenG2P environments.
- Three-node deployment separates concerns into compute node (16 vCPU/64 GB/128 GB SSD), storage node (8 vCPU/32 GB/256 GB SSD), and reverse proxy node (2 vCPU/4 GB/64 GB SSD with 2 NICs).
- Full-scale deployment uses 3 Kubernetes nodes (8 vCPU/32 GB/128 GB SSD each) for the OpenG2P cluster, 1 Rancher cluster node (same spec, optionally 3 for HA), 1 reverse proxy, and 1 storage node (16 vCPU/64 GB/512 GB SSD).
- The two NICs on reverse proxy / single-node are required specifically for setting up the private access channel.
- Suggested domain naming convention: `<module>.<environment>.<organisation>.<tld>` (e.g., `spar.dev.openg2p.org`).
- DNS mapping requires an A record pointing to the load balancer IP and a wildcard CNAME record pointing to that A record's domain.
- At least one wildcard TLS certificate is required; can be generated via Let's Encrypt.
- For pilots, three-node architecture is strongly recommended; single-node pilots must have backups and may require a PostgreSQL migration to standalone.
- Additional hardware such as tablets/phones for offline registration and firewalls for on-prem may be needed.

## Terminology introduced

- **Single-node** — a deployment topology where all OpenG2P components run on one compute node.
- **Three-node** — a deployment topology splitting compute, storage, and reverse proxy roles across three machines.
- **Full-scale** — a multi-node Kubernetes topology with separate OpenG2P cluster, Rancher cluster, reverse proxy, and storage nodes.
- **Private access channel** — a network path requiring 2 NICs on the reverse proxy or single compute node.
- **Rancher cluster** — a dedicated Kubernetes cluster for running Rancher management infrastructure alongside the OpenG2P cluster.

## Cross-references

- Private access channel (referenced for NIC requirement)
- Let's Encrypt SSL certificate guide
- PostgreSQL migration guide (transitioning from Docker-on-Kubernetes to standalone PostgreSQL)
- AWS Route 53 (example domain mapping provider)
- Kubernetes (the container orchestration platform underpinning full-scale and three-node deployments)

## Notes for synthesis

- The storage node in the full-scale topology hosts both PostgreSQL and NFS, which is a significant co-location decision worth surfacing in entity/deployment pages.
- The note about expanding the Rancher cluster to 3 nodes for HA is advisory, not a hard requirement — synthesis passes should flag this as a conditional recommendation.
- No explicit guidance is given on storage node scaling beyond the note that PostgreSQL overload may require CPU/RAM expansion on the three-node storage node.
