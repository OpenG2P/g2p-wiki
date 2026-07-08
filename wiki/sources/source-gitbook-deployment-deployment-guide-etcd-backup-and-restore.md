---
title: ETCD Backup and Restore
type: source
slug: source-gitbook-deployment-deployment-guide-etcd-backup-and-restore
sources:
  - gitbook/deployment/deployment-guide/etcd-backup-and-restore.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - kubernetes
  - etcd
  - backup
  - restore
  - rke2
  - operations
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 59992c3e72603d7ee4d63ed90d596e8949a4afceeb7c04fa7ce2cfcfe9ce886e
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/etcd-backup-and-restore
---
## Origin

GitBook deployment guide at `gitbook/deployment/deployment-guide/etcd-backup-and-restore.md`, covering on-demand etcd snapshot and restore procedures for RKE2-managed Kubernetes clusters.

## Summary

RKE2 automatically takes etcd snapshots every 12 hours, retaining the last 5 under `/var/lib/rancher/rke2/server/db/snapshots/` on each control-plane node. The OpenG2P production environment runs a single control-plane node (Production-Minimum), so snapshots must be copied off-node to prevent loss if that node fails. The guide documents how to take on-demand snapshots and two restore scenarios: restoring to existing nodes and restoring to new nodes. Restore to new nodes on RKE2 v1.20.9 and prior requires backing up and restoring certificates first due to a known bootstrap data issue.

## Key claims

- RKE2 saves an etcd snapshot every 12 hours and retains the last 5 by default.
- Snapshot storage path: `/var/lib/rancher/rke2/server/db/snapshots/` on each control-plane node.
- Production installs run a single control-plane node (Production-Minimum), making off-node backup copy critical.
- On-demand snapshot command: `rke2 etcd-snapshot save --name <snapshot-name>` (can run while RKE2 is running).
- Restoring to existing nodes requires stopping the RKE2 service on all server nodes before initiating the restore.
- Restore uses `rke2 server --cluster-reset --cluster-reset-restore-path=<PATH>` on the first server node.
- After restore, the old data directory is moved to `/var/lib/rancher/rke2/server/db/etcd-old-%date%/`.
- Restoring to new nodes on RKE2 ≤ v1.20.9 requires manually backing up and restoring `/var/lib/rancher/rke2/server/cred`, `tls`, `token`, and `/etc/rancher` due to a known issue with bootstrap data not saving on restore.
- After restore on existing nodes, other server nodes must have their `db` directory removed (`rm -rf /var/lib/rancher/rke2/server/db`) before restarting.

## Terminology introduced

- **etcd snapshot** — point-in-time backup of the Kubernetes cluster state stored by RKE2.
- **cluster-reset** — RKE2 flag that wipes the existing etcd data directory and initialises a fresh single-member etcd cluster from a snapshot.
- **Production-Minimum** — the OpenG2P term for the single-control-plane production topology.

## Cross-references

- RKE2 (the Kubernetes distribution used for OpenG2P deployments)
- NFS/Storage node (recommended off-node snapshot destination)
- OpenG2P deployment guide series

## Notes for synthesis

- The guide references an external RKE2 documentation note (`docs.rke2.io/backup_restore`) for version-specific caveats on restore — this is not reproduced here, so the version caveat for ≤ v1.20.9 may be incomplete.
- No mention of automated off-node transfer — the recommendation to copy snapshots off-node is stated but no tooling or schedule for doing so is described, which is a gap for operators.
- The guide does not specify what version of RKE2 is deployed in the current OpenG2P production environment, so it is unclear whether the v1.20.9 certificate-backup caveat applies.
