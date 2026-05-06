---
title: Deleting Nodes from Cluster
type: source
slug: >-
  source-gitbook-deployment-scaling-base-infrastructure-openg2p-cluster-cluster-setup-deleting-nodes-from-cluster
sources:
  - >-
    gitbook/deployment/scaling/base-infrastructure/openg2p-cluster/cluster-setup/deleting-nodes-from-cluster.md
related: []
tags:
  - deployment
  - kubernetes
  - cluster-management
  - node-management
  - scaling
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 37b976ea1a547675ecbfc4d29e6966a2e3493bb06dbc3e82f20ec5598d8805c0
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/scaling/base-infrastructure/openg2p-cluster/cluster-setup/deleting-nodes-from-cluster
---
## Origin

GitBook page at `gitbook/deployment/scaling/base-infrastructure/openg2p-cluster/cluster-setup/deleting-nodes-from-cluster.md`, part of the OpenG2P deployment scaling documentation.

## Summary

This source is a short operational guide for safely removing nodes from an existing Kubernetes cluster. It prescribes a three-step sequence: set PodDisruptionBudget to 0, drain the node using `kubectl drain`, then delete it with `kubectl delete node`. It also emphasises a post-deletion cleanup step: removing the node's IP from the LoadBalancer or NGINX configuration to prevent intermittent routing failures.

## Key claims

- PodDisruptionBudget must be set to `0` on the target node before deletion begins.
- Draining is performed with `kubectl drain <nodename> --ignore-daemonsets --delete-emptydir-data`.
- Deletion is performed with `kubectl delete node <nodename>`.
- After deletion, the operator should verify the node no longer appears in the cluster.
- The deleted node's IP must be removed from the LoadBalancer/NGINX configuration to avoid intermittent environment issues.

## Terminology introduced

- **PodDisruptionBudget (PDB)** — a Kubernetes resource controlling how many pods of a set can be simultaneously disrupted; must be set to 0 before node removal.
- **drain** — the process of evicting all pods from a node and marking it unschedulable before removal.

## Cross-references

- Kubernetes PodDisruptionBudget documentation (external reference: `https://kubernetes.io/docs/tasks/run-application/configure-pdb/`)
- NGINX / LoadBalancer configuration used in the OpenG2P cluster setup

## Notes for synthesis

The guide is concise and complete for its scope. No ambiguities. The NGINX/LoadBalancer cleanup step is highlighted twice (once in the bullet list and once in a hint box), indicating it is a commonly missed step that causes real issues.
