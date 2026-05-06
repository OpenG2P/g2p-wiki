---
title: 'Kubernetes Cluster Deployment Guide: Master Nodes'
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
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 93e6c0f854b0f75206a0061a3acec91168c2c4c132b165b33726023bafaf6752
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/kubernetes-master-nodes
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/kubernetes-master-nodes.md`, part of the OpenG2P deployment guide section.

## Summary

This document explains best practices for choosing the number of Kubernetes master (control plane) nodes in an OpenG2P deployment. It centers on etcd's quorum requirement as the reason master nodes must be deployed in odd numbers to avoid split-brain scenarios. The document provides a fault-tolerance table, distinguishes between non-production single-master setups and production HA configurations, and recommends a minimum of three master nodes for small-to-medium production clusters and five or more for large enterprise deployments. A one-master, one-worker topology is explicitly flagged as unsuitable for production due to absence of redundancy and a single point of failure.

## Key claims

- Kubernetes master nodes rely on etcd, which requires a quorum (majority vote) for leader election; this mandates an odd number of master nodes.
- An even number of master nodes (e.g., 2 or 4) increases the risk of a split-brain scenario, potentially making the cluster unstable or unavailable.
- A 3-node master configuration tolerates 1 failure; a 5-node configuration tolerates 2 failures.
- Each master node runs etcd, the API server, the scheduler, and controllers.
- A single master node is suitable only for non-production/testing environments.
- Three master nodes with at least two worker nodes is the recommended minimum for production high-availability.
- Five or more master nodes are recommended for large-scale enterprise deployments.
- A single master with one worker is not recommended for production: no HA, single point of failure, no etcd redundancy.

## Terminology introduced

- **etcd** — distributed key-value store used by Kubernetes to persist cluster state; requires a quorum majority to function.
- **quorum** — the majority vote threshold etcd requires for leader election and cluster decision-making.
- **split-brain** — condition where etcd cannot reach a majority (e.g., after losing half the masters in an even-count cluster), rendering the cluster unstable.
- **control plane nodes** — the Kubernetes master nodes that manage cluster state, workload scheduling, and availability.

## Cross-references

- Kubernetes (upstream project; not an OpenG2P module)
- OpenG2P deployment guide (parent documentation section)
- Multi-node environment setup (likely companion page covering worker node and overall cluster topology)

## Notes for synthesis

The document is self-contained and introductory; it does not reference any OpenG2P-specific configuration values, helm charts, or infrastructure-as-code files. It is general Kubernetes best-practice content placed within the OpenG2P deployment guide. Entity or playbook pages covering OpenG2P cluster setup should cite this page for the HA master-node rationale but will need additional sources for OpenG2P-specific cluster provisioning steps.
