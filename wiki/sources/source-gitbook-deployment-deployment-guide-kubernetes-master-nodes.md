---
title: 'Kubernetes Cluster Deployment Guide: Master Node Count'
type: source
slug: source-gitbook-deployment-deployment-guide-kubernetes-master-nodes
sources:
  - gitbook/deployment/deployment-guide/kubernetes-master-nodes.md
related: []
tags:
  - kubernetes
  - deployment
  - infrastructure
  - high-availability
  - etcd
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 93e6c0f854b0f75206a0061a3acec91168c2c4c132b165b33726023bafaf6752
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/kubernetes-master-nodes
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/kubernetes-master-nodes.md` in the OpenG2P deployment guide section.

## Summary

This document explains the rationale for deploying Kubernetes master (control plane) nodes in odd numbers to ensure high availability via etcd quorum. It covers fault tolerance calculations, the risks of even-numbered master configurations, minimum cluster requirements for production, and guidance on single-master setups. The core message is that production deployments should use at least three master nodes, with three or more worker nodes, while single-master configurations are acceptable only for development and testing.

## Key claims

- Kubernetes uses etcd for cluster state management; etcd requires a quorum (majority vote) for leader election and decision-making.
- An odd number of master nodes prevents split-brain scenarios; a 3-node master cluster tolerates 1 failure, a 5-node cluster tolerates 2 failures.
- Even numbers of master nodes (e.g., 2 or 4) increase the risk of split-brain, where etcd cannot reach a majority and the cluster becomes unstable or unavailable.
- A high-availability cluster requires at least 3 master nodes, each running etcd, the API server, scheduler, and controllers.
- A 3-master cluster is recommended for small to medium HA deployments; 5+ masters for large-scale enterprise deployments.
- A single-master, single-worker configuration is acceptable for development/testing but not for production due to no HA, single point of failure, and no etcd redundancy.
- The minimum recommended production topology is 3 masters and 2+ workers.

## Terminology introduced

- **etcd** — distributed key-value store used by Kubernetes to persist all cluster state; requires a quorum to function.
- **quorum** — majority vote threshold required by etcd for leader election and cluster decisions.
- **split-brain** — failure scenario where etcd nodes cannot reach a majority, causing the cluster to become unavailable.
- **control plane nodes** — Kubernetes term for master nodes; run etcd, API server, scheduler, and controllers.
- **HA cluster** — high-availability cluster configuration with redundant master nodes to tolerate node failures.

## Cross-references

- Kubernetes (upstream infrastructure dependency for OpenG2P deployments)
- OpenG2P deployment guide (parent documentation section)

## Notes for synthesis

This is a generic Kubernetes best-practices document with no OpenG2P-specific content. It provides infrastructure baseline context for any OpenG2P production deployment that runs on Kubernetes. No OpenG2P module names, APIs, or configuration specifics are mentioned. Synthesis passes producing entity or deployment pages for OpenG2P modules should treat this as foundational infrastructure guidance rather than OpenG2P-specific guidance.
