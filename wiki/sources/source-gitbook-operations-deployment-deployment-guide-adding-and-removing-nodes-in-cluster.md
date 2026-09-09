---
title: Adding and Removing Nodes in Cluster
type: source
slug: >-
  source-gitbook-operations-deployment-deployment-guide-adding-and-removing-nodes-in-cluster
sources:
  - >-
    gitbook/operations/deployment/deployment-guide/adding-and-removing-nodes-in-cluster.md
related: []
tags:
  - kubernetes
  - rke2
  - cluster-management
  - operations
  - deployment
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: d3accd7747ee8b7f76f43302d6fb954559a6bd7e48b96f78904f97d7a24463e2
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/deployment-guide/adding-and-removing-nodes-in-cluster
---
## Origin

GitBook page at `gitbook/operations/deployment/deployment-guide/adding-and-removing-nodes-in-cluster.md`, part of the OpenG2P operations/deployment guide.

## Summary

This source is a procedural guide for adding and removing nodes from an existing OpenG2P Kubernetes cluster running RKE2. For node addition, it covers copying RKE2 configuration templates (for either control plane or worker roles), setting the correct RKE2 version to match the cluster, downloading RKE2, and starting the systemd service. For node removal, it covers draining workloads safely (with PodDisruptionBudget set to 0), deleting the node via kubectl, and removing the node IP from the LoadBalancer/NGINX configuration. The guide also references a newer bundled automation guide ("Add Node") for the current production workflow.

## Key claims

- Use `rke2-server.conf.subsequent.template` for new control plane nodes and `rke2-agent.conf.template` for new worker nodes; both are in the `kubernetes/rke2` directory of `openg2p-deployment`.
- The RKE2 version must match across all nodes in the cluster; use `rke2 --version` on an existing node to determine the version.
- RKE2 is installed via `curl -sfL https://get.rke2.io | sh -`.
- Before removing a node, PodDisruptionBudget must be set to `0` on the target node.
- Node removal sequence: drain with `kubectl drain <nodename> --ignore-daemonsets --delete-emptydir-data`, then delete with `kubectl delete node <nodename>`.
- After node deletion, the node IP must be removed from the LoadBalancer/NGINX to prevent intermittent routing issues.
- A newer, more complete add-node automation guide exists separately (referenced as `add-node/README.md` and `add-node/aws-provisioning.md`).

## Terminology introduced

- **RKE2** — Rancher's Kubernetes distribution used by OpenG2P clusters; manages both control-plane and worker node roles.
- **PodDisruptionBudget (PDB)** — Kubernetes object controlling minimum available pods; must be set to 0 before draining a node for removal.
- **rke2-server** / **rke2-agent** — systemd service names for RKE2 control plane and worker nodes respectively.

## Cross-references

- `openg2p-deployment` repository, `kubernetes/rke2` directory (RKE2 config templates)
- Add Node automation guide (`add-node/README.md`)
- AWS EC2 provisioning for new nodes (`add-node/aws-provisioning.md`)
- Kubernetes PodDisruptionBudget documentation (external)

## Notes for synthesis

- This page is flagged by its own hint as superseded for add-node workflows — the current production path is the bundled automation guide. Entity or playbook pages covering cluster operations should prefer referencing the newer add-node guide rather than these manual steps.
- No version pin on the RKE2 example (`v1.28.9+rke2r1`) — this is illustrative, not prescriptive; synthesis passes should not treat it as a canonical version requirement.
