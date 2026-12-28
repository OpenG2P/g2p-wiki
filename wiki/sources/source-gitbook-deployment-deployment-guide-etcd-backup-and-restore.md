---
title: ETCD Backup and Restore (Deployment Guide)
type: source
slug: source-gitbook-deployment-deployment-guide-etcd-backup-and-restore
sources:
  - gitbook/deployment/deployment-guide/etcd-backup-and-restore.md
related: []
tags:
  - etcd
  - rke2
  - backup
  - restore
  - kubernetes
  - deployment
  - operations
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: e79447a0673facec10bd318cc4483a1552d8a9a333cfc7fb529c8f6e502d74f2
source_urls:
  - >-
    https://docs.openg2p.org/operations/deployment/deployment-guide/etcd-backup-and-restore
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/etcd-backup-and-restore.md` — part of the OpenG2P Deployment Guide section.

## Summary

This guide covers on-demand etcd snapshot creation and restoration for Kubernetes clusters managed by RKE2. RKE2 automatically takes scheduled etcd snapshots every 12 hours (retaining the last 5) under `/var/lib/rancher/rke2/server/db/snapshots/` on each control-plane node. The OpenG2P production minimum runs a single control-plane node, so off-node backup copies are strongly recommended. The guide provides step-by-step procedures for two restoration scenarios: restoring to existing nodes and restoring to new nodes, with a version-specific caveat for RKE2 v1.20.9 and earlier requiring certificate backup/restore first.

## Key claims

- RKE2 saves etcd snapshots automatically every 12 hours, retaining the last 5, on each control-plane node.
- Snapshot default storage path is `/var/lib/rancher/rke2/server/db/snapshots/`.
- OpenG2P production-minimum deployment uses a **single control-plane node**, making off-node snapshot copies essential to avoid losing backups alongside the node.
- On-demand snapshots are created with `rke2 etcd-snapshot save --name <snapshot-name>` while RKE2 is running.
- Restoration moves the old data directory to `/var/lib/rancher/rke2/server/db/etcd-old-%date%/` and creates a new one.
- Existing-node restore procedure: stop `rke2-server` on all server nodes, run `rke2 server --cluster-reset --cluster-reset-restore-path=<PATH>` on the first node, then restart `rke2-server` on all nodes and remove the db directory on non-primary nodes first.
- New-node restore procedure requires backing up and restoring `/var/lib/rancher/rke2/server/cred`, `tls`, `token`, and `/etc/rancher` before installing RKE2.
- The OpenG2P automation default RKE2 version for new-node installs is **v1.35.8+rke2r1**.
- For RKE2 v1.20.9 and earlier, certificate backup/restore is mandatory before snapshot restore due to a known issue with bootstrap data not saving on restore.

## Terminology introduced

- **etcd snapshot** — a point-in-time backup of the Kubernetes cluster state stored in etcd, managed by RKE2.
- **cluster-reset** — the RKE2 server flag that initiates a restore from a snapshot, creating a new single-member etcd cluster.
- **Production-Minimum** — OpenG2P's baseline production topology running a single control-plane node.
- **etcd-old-%date%** — the naming convention RKE2 uses for the displaced data directory during a restore.

## Cross-references

- RKE2 (Rancher Kubernetes Engine 2) — the Kubernetes distribution used by OpenG2P deployments.
- NFS/Storage node — mentioned as a recommended off-node destination for snapshot copies.
- OpenG2P deployment automation — references a default RKE2 version (v1.35.8+rke2r1) used by automation scripts.

## Notes for synthesis

- The guide notes a version-specific caveat (RKE2 ≤ v1.20.9) but the automation default version cited (v1.35.8+rke2r1) is well beyond that range; the caveat is preserved for completeness but is unlikely to apply to current deployments.
- The guide does not describe automated off-node copy procedures (e.g., cron jobs to push snapshots to NFS or S3); this is flagged as a gap — only the recommendation is stated, not the implementation.
- No mention of monitoring or alerting for snapshot failures, which could be a gap worth tracking in the research queue.
