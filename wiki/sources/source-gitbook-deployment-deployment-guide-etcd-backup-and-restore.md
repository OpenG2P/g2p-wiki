---
title: ETCD Backup and Restore
type: source
slug: source-gitbook-deployment-deployment-guide-etcd-backup-and-restore
sources:
  - gitbook/deployment/deployment-guide/etcd-backup-and-restore.md
related: []
tags:
  - deployment
  - etcd
  - backup
  - restore
  - rke2
  - kubernetes
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 746a51107b363d985845758069c31295c437c553302bbb7e63b2aa5003089fd0
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/etcd-backup-and-restore
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/etcd-backup-and-restore.md`, covering backup and restore of Kubernetes master ETCD data in an RKE2 cluster.

## Summary

This guide describes how to create and restore etcd snapshots in an RKE2 Kubernetes cluster. The default RKE2 data directory is `/var/lib/rancher/rke2`, and snapshots are stored locally on each etcd node, meaning multiple etcd nodes yield multiple snapshot copies. Snapshots can be taken manually using the `rke2 etcd-snapshot save` subcommand while RKE2 is running. Two restore scenarios are covered: restoring to existing nodes and restoring to entirely new nodes. The new-node path requires additional certificate backup steps for RKE2 versions v1.20.9 and prior due to a known bootstrap data issue.

## Key claims

- The default RKE2 data directory is `/var/lib/rancher/rke2`.
- Manual snapshots are created with `rke2 etcd-snapshot save --name <snapshot-name>` while RKE2 is running.
- On restore, the old data directory is moved to `/var/lib/rancher/rke2/server/db/etcd-old-%date%/` and a new single-member etcd cluster is created.
- Restoring to existing nodes requires stopping `rke2-server` on all server nodes, running `rke2 server --cluster-reset --cluster-reset-restore-path=<PATH>` on the first node, then removing `/var/lib/rancher/rke2/server/db` on remaining nodes before restarting them.
- Restoring to new nodes for RKE2 v1.20.9 and prior requires backing up and restoring certificates from `/var/lib/rancher/rke2/server/cred`, `/var/lib/rancher/rke2/server/tls`, `/var/lib/rancher/rke2/server/token`, and `/etc/rancher` before initiating the snapshot restore.
- After restore on new nodes, additional server and worker nodes can be joined to the cluster normally.

## Terminology introduced

- **etcd snapshot** — a point-in-time backup of the RKE2 cluster's etcd data, stored locally on each etcd node.
- **cluster-reset** — the RKE2 server flag that triggers a restore from a named snapshot, creating a new single-member etcd cluster.
- **rke2-server** — the systemd service name for the RKE2 server process on control-plane/etcd nodes.

## Cross-references

- RKE2 (Rancher Kubernetes Engine 2) — the Kubernetes distribution used by OpenG2P deployments.
- OpenG2P deployment guide — the broader deployment guide series of which this page is a part.

## Notes for synthesis

- The guide references a known RKE2 bug for versions v1.20.9 and prior where bootstrap data may not save on restore; this caveat may be obsolete for current deployments if OpenG2P has moved to newer RKE2 versions.
- No OpenG2P-specific snapshot schedules, storage locations, or retention policies are mentioned; this page covers only the RKE2 mechanics, not any OpenG2P operational runbook around etcd backup frequency or off-node storage.
