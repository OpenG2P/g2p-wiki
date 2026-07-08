---
title: RKE2 Kubernetes Cluster not Starting due to ETCD Quorum Loss
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-troubleshooting-section-rke2-kubernetes-cluster-not-starting-due-to-etcd-quorum-loss
sources:
  - >-
    gitbook/deployment/deployment-guide/troubleshooting-section/rke2-kubernetes-cluster-not-starting-due-to-etcd-quorum-loss.md
related:
  - entity-openg2p-deployment
tags:
  - rke2
  - kubernetes
  - etcd
  - troubleshooting
  - deployment
  - ha
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 6d21ff410b0f538b5585a94c1aa4cc17e400707c8859cae41de279e133ca8e14
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/troubleshooting-section/rke2-kubernetes-cluster-not-starting-due-to-etcd-quorum-loss
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/troubleshooting-section/rke2-kubernetes-cluster-not-starting-due-to-etcd-quorum-loss.md`, part of the OpenG2P deployment troubleshooting guide.

## Summary

This source is a short operational guide for recovering an RKE2 high-availability Kubernetes cluster that has lost etcd quorum. It describes the built-in `--cluster-reset` flag provided by RKE2, which resets the cluster to a single-member state while preserving the existing etcd data directory at `/var/lib/rancher/rke2/server/db/etcd`. The recovery procedure requires stopping the RKE2 systemd service, running the reset command, and then restarting the service normally.

## Key claims

- RKE2 supports a `--cluster-reset` flag on the server process that forces the cluster into a single-member state without destroying existing data.
- The etcd data directory preserved during reset is `/var/lib/rancher/rke2/server/db/etcd`.
- Recovery requires stopping the `rke2-server` systemd service before invoking the reset flag.
- After a successful cluster reset, RKE2 can be restarted without any additional flags and will initialise as a single-member cluster.

## Terminology introduced

- **ETCD quorum loss** — a state where a majority of etcd members in an RKE2 HA cluster are unavailable, preventing the cluster from starting or operating.
- **`--cluster-reset`** — RKE2 server flag that resets etcd to a single-member cluster while preserving existing data.

## Cross-references

- RKE2 (Rancher Kubernetes Engine 2) — the Kubernetes distribution used in OpenG2P deployments.
- OpenG2P deployment guide troubleshooting section.

## Notes for synthesis

None. The source is unambiguous and self-contained; it covers a single, narrow recovery procedure with no contradictions or gaps.
