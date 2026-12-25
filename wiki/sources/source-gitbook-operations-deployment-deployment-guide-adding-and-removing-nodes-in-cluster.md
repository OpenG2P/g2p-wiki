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
  - cluster-operations
  - deployment
  - infrastructure
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: e576f221a18e91916dfe41266677c9fa9205ff2f48c4c0eb19180ffdc408b969
source_urls:
  - https://docs.openg2p.org/operations/deployment/deployment-guide/adding-and-removing-nodes-in-cluster
---
## Origin

GitBook page at `gitbook/operations/deployment/deployment-guide/adding-and-removing-nodes-in-cluster.md`, part of the OpenG2P operations/deployment documentation.

## Summary

This guide describes the manual steps to add new nodes to an existing RKE2-based Kubernetes cluster and to safely remove nodes from one. For adding nodes, the process involves copying the appropriate RKE2 config template (server or agent depending on node role), setting the RKE2 version to match existing nodes, downloading RKE2, and starting the service. For removing nodes, the process requires setting PodDisruptionBudget to 0, draining the node, deleting it via kubectl, and removing its IP from the load balancer. The guide notes that an updated automation workflow exists in the `add-node/README.md` companion document.

## Key claims

- New nodes are configured using either `rke2-server.conf.subsequent.template` (control plane) or `rke2-agent.conf.template` (worker), sourced from the [`kubernetes/rke2`](https://github.com/OpenG2P/openg2p-deployment/tree/main/kubernetes/rke2) directory of the `openg2p-deployment` repo.
- The RKE2 version must be consistent across all nodes in the cluster; the version can be checked on existing nodes with `rke2 --version`.
- RKE2 is installed via `curl -sfL https://get.rke2.io | sh -`.
- Nodes are started using systemd: `systemctl enable rke2-server && systemctl start rke2-server`.
- Before removing a node, PodDisruptionBudget must be set to 0 to avoid disruption.
- Node removal sequence: drain with `kubectl drain <nodename> --ignore-daemonsets --delete-emptydir-data`, then `kubectl delete node <nodename>`.
- After node deletion, the node's IP must be removed from the LoadBalancer/NGINX configuration to prevent intermittent failures.
- A bundled automation guide for the add-node workflow exists at `add-node/README.md`, with optional AWS EC2 provisioning documented at `add-node/aws-provisioning.md`.

## Terminology introduced

- **rke2-server** — the RKE2 control-plane node role; uses `rke2-server.conf.subsequent.template`.
- **rke2-agent** — the RKE2 worker node role; uses `rke2-agent.conf.template`.
- **PodDisruptionBudget (PDB)** — Kubernetes construct that must be set to 0 before draining a node for removal.

## Cross-references

- OpenG2P Deployment repository (`openg2p-deployment`), specifically the [`kubernetes/rke2`](https://github.com/OpenG2P/openg2p-deployment/tree/main/kubernetes/rke2) directory
- RKE2 (Rancher Kubernetes Engine 2)
- Add Node automation guide (`add-node/README.md`)
- AWS Add-Node Provisioning (`add-node/aws-provisioning.md`)

## Notes for synthesis

- This page is a manual/reference guide; a more current automation-based workflow is described in the linked `add-node/README.md`. Entity or playbook pages covering cluster operations should prefer referencing the automation guide as the primary path.
- No version of OpenG2P is explicitly tied to this guide; the RKE2 version shown (`v1.35.8+rke2r1`) is an example and may be outdated.
