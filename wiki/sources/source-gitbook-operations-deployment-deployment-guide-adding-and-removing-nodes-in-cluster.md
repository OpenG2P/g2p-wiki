---
title: Adding and Removing Nodes in Cluster
type: source
slug: >-
  source-gitbook-operations-deployment-deployment-guide-adding-and-removing-nodes-in-cluster
sources:
  - >-
    gitbook/operations/deployment/deployment-guide/adding-and-removing-nodes-in-cluster.md
related:
  - entity-openg2p-deployment
tags:
  - kubernetes
  - rke2
  - operations
  - cluster-management
  - deployment
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: c66f2ae9b2293f15f50cc989e8386ad1f2f3ce18942c0f6af2eb44e3dedacd1b
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/deployment-guide/adding-and-removing-nodes-in-cluster
---
## Origin

GitBook page at `gitbook/operations/deployment/deployment-guide/adding-and-removing-nodes-in-cluster.md`, part of the OpenG2P deployment guide series.

## Summary

This source is a procedural guide for adding and removing nodes from an existing OpenG2P Kubernetes cluster running on RKE2. For adding nodes, it covers copying the appropriate RKE2 config template (server or agent depending on node role), setting the matching RKE2 version, downloading RKE2, and starting the service. For removing nodes, it covers the safety prerequisite of setting PodDisruptionBudget to 0, draining the node with kubectl, deleting it, and cleaning up the LoadBalancer/NGINX config to avoid intermittent issues.

## Key claims

- New nodes use config templates from `kubernetes/rke2` in the `openg2p-deployment` repo: `rke2-server.conf.subsequent.template` for control plane nodes and `rke2-agent.conf.template` for worker nodes.
- The RKE2 version must be consistent across all nodes in the cluster; use `rke2 --version` on an existing node to determine the version in use.
- RKE2 is installed via `curl -sfL https://get.rke2.io | sh -` and the referenced example version is `v1.28.9+rke2r1`.
- Node removal requires setting PodDisruptionBudget to 0 before draining.
- Node drain uses `kubectl drain <nodename> --ignore-daemonsets --delete-emptydir-data`.
- After deletion, the node's IP must be removed from the LoadBalancer/NGINX configuration to prevent intermittent issues.

## Terminology introduced

- **RKE2** — Rancher's Kubernetes distribution used by OpenG2P clusters; version pinned across all nodes.
- **PodDisruptionBudget (PDB)** — Kubernetes resource that must be set to 0 on the target node before draining to allow safe removal.
- `rke2-server` — systemd service name for RKE2 control plane nodes.
- `rke2-agent` — config template name for RKE2 worker nodes (implied by template naming).

## Cross-references

- OpenG2P deployment repository (`openg2p-deployment`), specifically the `kubernetes/rke2` directory containing config templates.
- RKE2 (Rancher) upstream releases page for version pinning.
- Kubernetes PodDisruptionBudget documentation.
- LoadBalancer/NGINX ingress layer that routes traffic to cluster nodes.

## Notes for synthesis

- The guide references `rke2-server` systemd commands for adding nodes but does not explicitly show the worker-node (`rke2-agent`) equivalent startup commands — synthesis should note this gap if documenting the worker node path.
- No mention of post-add verification steps (e.g., `kubectl get nodes`) beyond what is implied; verification is only mentioned on the delete path.
- The LoadBalancer/NGINX cleanup step on deletion is easy to miss and is the only place in this source where a non-Kubernetes external component (NGINX/LB) is called out as requiring manual action.
