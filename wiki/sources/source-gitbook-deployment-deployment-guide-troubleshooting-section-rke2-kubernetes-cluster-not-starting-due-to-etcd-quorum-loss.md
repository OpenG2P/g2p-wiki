---
title: RKE2 Kubernetes Cluster not Starting due to ETCD Quorum Loss
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-troubleshooting-section-rke2-kubernetes-cluster-not-starting-due-to-etcd-quorum-loss
sources:
  - >-
    gitbook/deployment/deployment-guide/troubleshooting-section/rke2-kubernetes-cluster-not-starting-due-to-etcd-quorum-loss.md
related: []
tags:
  - deployment
  - rke2
  - kubernetes
  - etcd
  - troubleshooting
  - ha
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 6d21ff410b0f538b5585a94c1aa4cc17e400707c8859cae41de279e133ca8e14
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/troubleshooting-section/rke2-kubernetes-cluster-not-starting-due-to-etcd-quorum-loss
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/troubleshooting-section/rke2-kubernetes-cluster-not-starting-due-to-etcd-quorum-loss.md` in the OpenG2P documentation repository.

## Summary

This guide covers recovery from etcd quorum loss in a multi-node RKE2 high-availability Kubernetes cluster. When one or more RKE2 server nodes fail to start due to lost etcd quorum, RKE2's built-in `--cluster-reset` flag can restore the cluster to a single-member state while preserving the existing etcd data directory at `/var/lib/rancher/rke2/server/db/etcd`. The procedure requires stopping the `rke2-server` systemd service, running the reset command, then restarting the service normally.

## Key claims

- RKE2 supports a `--cluster-reset` flag that resets an HA cluster to a single-member cluster.
- The cluster reset preserves the existing etcd data directory; data is not destroyed.
- The etcd data directory is located at `/var/lib/rancher/rke2/server/db/etcd`.
- The RKE2 service must be stopped via `systemctl stop rke2-server` before performing the reset.
- The reset command is `rke2 server --cluster-reset`.
- After the reset completes, RKE2 can be restarted without any special flags and will initialise as a single-member cluster.

## Terminology introduced

- **Cluster reset** — RKE2 operation triggered by `--cluster-reset` that demotes an HA etcd cluster to a single-member cluster while retaining data.
- **Etcd quorum loss** — condition in which a majority of etcd members are unavailable, preventing the cluster from making progress.
- **RKE2 server** — the control-plane component of an RKE2 Kubernetes cluster, which embeds etcd.

## Cross-references

- RKE2 (Rancher Kubernetes Engine 2) — the Kubernetes distribution used in OpenG2P deployments.
- Systemd — used to manage the `rke2-server` service lifecycle.

## Notes for synthesis

The guide addresses only the single-node recovery path (reset to one member). It does not cover how to re-join additional server nodes after the reset to restore full HA, which may be a gap worth noting in a broader RKE2 operations entity page.
