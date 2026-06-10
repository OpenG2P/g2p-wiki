---
title: ETCD Backup and Restore
type: source
slug: source-gitbook-deployment-deployment-guide-etcd-backup-and-restore
sources:
  - gitbook/deployment/deployment-guide/etcd-backup-and-restore.md
related: []
tags:
  - deployment
  - kubernetes
  - etcd
  - backup
  - rke2
  - operations
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 746a51107b363d985845758069c31295c437c553302bbb7e63b2aa5003089fd0
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/etcd-backup-and-restore
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/etcd-backup-and-restore.md`, part of the OpenG2P deployment guide series.

## Summary

This guide covers backup and restore procedures for etcd data in RKE2 Kubernetes clusters used by OpenG2P deployments. The default RKE2 data directory is `/var/lib/rancher/rke2`, and snapshots are stored locally on each etcd node — multi-node clusters therefore have multiple local copies. Two restore scenarios are documented: restoring to existing nodes (where RKE2 is already installed) and restoring to entirely new nodes (which requires certificate backup/restore as a prerequisite for RKE2 v1.20.9 and prior). Both scenarios involve stopping the RKE2 service, running a cluster-reset with a snapshot path, then restarting nodes in sequence.

## Key claims

- Snapshots can be taken manually while RKE2 is running using `rke2 etcd-snapshot save --name <snapshot-name>`.
- On restore, RKE2 moves the old data directory to `/var/lib/rancher/rke2/server/db/etcd-old-%date%/` before creating a new data directory.
- Restore to existing nodes requires stopping `rke2-server` on all server nodes first, running the cluster-reset restore on the first node, then starting `rke2-server` on the first node, removing `/var/lib/rancher/rke2/server/db` on remaining nodes, and starting `rke2-server` on them.
- Restore to new nodes for RKE2 v1.20.9 and prior requires manually backing up and restoring certificates (`cred`, `tls`, `token` directories and `/etc/rancher`) before initiating the snapshot restore, due to a known bug where bootstrap data might not save on restore.
- After a new-node restore, additional server and worker nodes can be joined to the cluster normally.

## Terminology introduced

- **etcd snapshot** — a point-in-time backup of the etcd data store, created via `rke2 etcd-snapshot save`.
- **cluster-reset** — the RKE2 server flag (`--cluster-reset`) that triggers snapshot-based restoration, forming a new single-member etcd cluster from the snapshot.
- **RKE2** — the Kubernetes distribution used by OpenG2P for cluster deployments; default data path is `/var/lib/rancher/rke2`.

## Cross-references

- RKE2 Kubernetes distribution
- OpenG2P deployment infrastructure / Kubernetes clusters

## Notes for synthesis

The guide is specific to RKE2 and does not cover other Kubernetes distributions. The version caveat for v1.20.9 and prior (certificate backup requirement) may be obsolete depending on which RKE2 version OpenG2P currently targets — synthesis should cross-check against the deployment manifest or helm charts to determine if this caveat is still relevant.
