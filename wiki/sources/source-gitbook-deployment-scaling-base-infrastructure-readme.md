---
title: Base Infrastructure (Deployment Scaling)
type: source
slug: source-gitbook-deployment-scaling-base-infrastructure-readme
sources:
  - gitbook/deployment/scaling/base-infrastructure/README.md
related:
  - concept-openg2p-deployment
tags:
  - deployment
  - infrastructure
  - v4
  - kubernetes
  - networking
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 72c992700392a5cf13e41b23e9a6a22efbb4cc9e131342f303fc1eb3d80720f8
source_urls:
  - 'https://docs.openg2p.org/latest/deployment/scaling/base-infrastructure'
---
## Origin

GitBook page at `gitbook/deployment/scaling/base-infrastructure/README.md`, part of the OpenG2P V4 deployment scaling documentation.

## Summary

This page describes the base infrastructure layer of the V4 deployment architecture. It lists five components that must be installed in a specific sequence: Wireguard bastion, NFS server, Rancher cluster (used as the observation cluster), OpenG2P cluster, and Load Balancer. The page is a brief index/overview pointing to sub-pages for each component.

## Key claims

- The V4 deployment architecture has a defined base infrastructure layer with five components.
- Components must be installed in the sequence: Wireguard bastion → NFS server → Rancher cluster → OpenG2P cluster → Load Balancer.
- The Rancher cluster serves as the observation cluster in this architecture.
- Each component has its own dedicated sub-page with detailed setup instructions.

## Terminology introduced

- **Base Infrastructure** — the foundational layer of components required before OpenG2P services can be deployed in the V4 architecture.
- **Observation cluster** — the role assigned to the Rancher cluster; implies monitoring/management responsibilities distinct from the workload cluster.
- **V4 deployment architecture** — the deployment model version this infrastructure applies to.

## Cross-references

- Wireguard bastion (sub-page: wireguard-bastion/)
- NFS server (sub-page: nfs-server.md)
- Rancher cluster (sub-page: rancher.md)
- OpenG2P cluster (sub-page: openg2p-cluster/)
- Load Balancer (sub-page: load-balancer/)

## Notes for synthesis

The page is sparse — it is a pure index with no detail on why this sequence is required or what dependencies exist between components. Synthesis of entity or concept pages covering V4 deployment architecture should read the linked sub-pages for substantive content. The designation of Rancher as the "observation cluster" is worth capturing in any entity page for Rancher in this context.
