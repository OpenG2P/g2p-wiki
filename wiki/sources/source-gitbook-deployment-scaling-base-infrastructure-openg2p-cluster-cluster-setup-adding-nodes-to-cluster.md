---
title: Adding Nodes to Cluster
type: source
slug: >-
  source-gitbook-deployment-scaling-base-infrastructure-openg2p-cluster-cluster-setup-adding-nodes-to-cluster
sources:
  - >-
    gitbook/deployment/scaling/base-infrastructure/openg2p-cluster/cluster-setup/adding-nodes-to-cluster.md
related: []
tags:
  - deployment
  - kubernetes
  - rke2
  - cluster
  - scaling
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 8a94a0e490cdb2a13057a40ca0b8f5200ebae547ede99418b0da1cd2dbc48c33
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/scaling/base-infrastructure/openg2p-cluster/cluster-setup/adding-nodes-to-cluster
---
## Origin

GitBook page at `gitbook/deployment/scaling/base-infrastructure/openg2p-cluster/cluster-setup/adding-nodes-to-cluster.md`, part of the OpenG2P deployment documentation.

## Summary

This source provides a step-by-step guide for adding new nodes (either control plane or worker) to an existing RKE2-based Kubernetes cluster. The process involves copying the appropriate RKE2 config template, setting the matching RKE2 version, downloading RKE2 via the official install script, and starting the RKE2 service. After each node addition, the node's IP must be registered in the Nginx configuration.

## Key claims

- Two config templates exist in `kubernetes/rke2` of the `openg2p-deployment` repo: `rke2-server.conf.subsequent.template` for control plane nodes and `rke2-agent.conf.template` for worker nodes; the chosen file is copied to `/etc/rancher/rke2/config.yaml` on the new node.
- The RKE2 version must be consistent across all nodes in the cluster; it is set via the `INSTALL_RKE2_VERSION` environment variable before running the install script.
- RKE2 is downloaded using `curl -sfL https://get.rke2.io | sh -`.
- The RKE2 node service is started with `systemctl enable rke2-server && systemctl start rke2-server`.
- After adding each node, its IP address must be added to the Nginx configuration.

## Terminology introduced

- **RKE2** — Rancher's Kubernetes distribution used by OpenG2P for cluster setup.
- **rke2-server** — The systemd service name for an RKE2 control plane (server) node.
- **rke2-agent** — Config template variant for worker (agent) nodes.
- **`rke2-server.conf.subsequent.template`** — Template for adding additional control plane nodes to an existing cluster.
- **`rke2-agent.conf.template`** — Template for adding worker nodes to an existing cluster.

## Cross-references

- OpenG2P deployment repository (`openg2p-deployment`), specifically the `kubernetes/rke2` directory.
- Nginx (used as a load balancer or proxy whose configuration must be updated after each node addition).
- RKE2 Releases page on GitHub (`github.com/rancher/rke2/releases`).

## Notes for synthesis

- The guide uses `systemctl enable rke2-server` for both control plane and worker node startup, but worker nodes would typically use `rke2-agent` as the service name — the source does not explicitly differentiate the start commands for server vs. agent nodes, which may be an omission.
- No detail is provided on how to update the Nginx configuration after node addition; a complementary source likely covers that step.
