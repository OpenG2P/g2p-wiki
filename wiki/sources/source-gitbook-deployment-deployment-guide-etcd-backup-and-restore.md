---
title: ETCD Backup and Restore (Deployment Guide)
type: source
slug: source-gitbook-deployment-deployment-guide-etcd-backup-and-restore
sources:
  - gitbook/deployment/deployment-guide/etcd-backup-and-restore.md
related: []
tags:
  - deployment
  - kubernetes
  - etcd
  - rke2
  - backup
  - restore
  - operations
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 1aefa8a81ff7c5504e1c8ed2e2034708757d301cb1a67f33cf029adcb8e369a4
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/etcd-backup-and-restore
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/etcd-backup-and-restore.md`, part of the OpenG2P Deployment Guide section on Kubernetes cluster operations.

## Summary

RKE2, the Kubernetes distribution used in OpenG2P deployments, automatically takes etcd snapshots every 12 hours and retains the last 5 under `/var/lib/rancher/rke2/server/db/snapshots/` on each control-plane node. The production minimum deployment runs a single control-plane node, making off-node backup copies essential to avoid losing snapshots when the node fails. The guide documents the on-demand snapshot command and two restore procedures: restoring to the existing nodes (a 5-step stop-restore-restart sequence) and restoring to entirely new nodes (a 6-step procedure that additionally requires backing up and restoring certificates for RKE2 v1.20.9 and earlier). The OpenG2P automation default RKE2 version is v1.35.8+rke2r1.

## Key claims

- RKE2 automatic snapshot schedule: every 12 hours, retaining the last 5 snapshots.
- Snapshot storage path: `/var/lib/rancher/rke2/server/db/snapshots/` on each control-plane node.
- Production-Minimum topology uses a single control-plane node — snapshots must be copied off-node (e.g., NFS/Storage node or object storage) to survive node loss.
- On-demand snapshot command: `rke2 etcd-snapshot save --name <snapshot-name>`.
- Restore to existing nodes: stop all server nodes → `rke2 server --cluster-reset --cluster-reset-restore-path=<path>` on first node → start first node → wipe `/var/lib/rancher/rke2/server/db` on remaining nodes → start remaining nodes.
- Restore to new nodes requires installing the same RKE2 version as the snapshot source; OpenG2P default is **v1.35.8+rke2r1**.
- For RKE2 ≤ v1.20.9, certificates (`cred`, `tls`, `token`, `/etc/rancher`) must be backed up and restored separately before the etcd restore due to a known bootstrap-data issue.
- After a restore, the old data directory is moved to `/var/lib/rancher/rke2/server/db/etcd-old-%date%/`.

## Terminology introduced

- **etcd snapshot** — a point-in-time backup of the Kubernetes cluster state stored by RKE2.
- **Production-Minimum** — the OpenG2P single control-plane node production topology referenced in the deployment guide.
- **cluster-reset** — the RKE2 flag that initiates a restore by rebuilding the etcd cluster from a snapshot with a single member.
- **rke2 etcd-snapshot** — the RKE2 subcommand used to manage on-demand snapshots.

## Cross-references

- RKE2 Kubernetes distribution (external: docs.rke2.io)
- OpenG2P NFS/Storage node (referenced as off-node snapshot destination)
- OpenG2P Production-Minimum deployment topology

## Notes for synthesis

The guide specifies a concrete default RKE2 version (v1.35.8+rke2r1) which may drift over time — flag for review if other deployment sources cite a different version. The certificate-backup caveat for ≤ v1.20.9 is likely historical dead weight given the default is v1.35.8, but is preserved verbatim here. No contradiction with other known sources; this is a standalone operational procedure page.
