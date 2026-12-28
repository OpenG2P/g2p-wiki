---
title: Etcd In-Place Restore (OpenG2P Operations)
type: source
slug: source-gitbook-operations-deployment-backups-restoration-etcd-in-place
sources:
  - gitbook/operations/deployment/backups/restoration/etcd-in-place.md
related: []
tags:
  - operations
  - backup
  - restore
  - etcd
  - rke2
  - kubernetes
  - disaster-recovery
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: d499a3e5c4514bae329f2454bae193e791cef7772fb3fece89221fbccc6bb189
source_urls:
  - >-
    https://docs.openg2p.org/operations/deployment/infrastructure-setup/backups/restoration/etcd-in-place
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/restoration/etcd-in-place.md` — part of the OpenG2P operations documentation covering backup and restoration procedures.

## Summary

This page describes how to perform an in-place etcd restore on an existing RKE2 compute node using a previously taken snapshot. It is explicitly framed as a cluster reset operation, meaning the entire Kubernetes control plane rolls back to the snapshot moment, discarding all Helm releases, certs, and CRs created after the snapshot. The procedure applies when the compute node's disk and OS are intact but etcd is corrupted or the control plane is in an unrecoverable state. It contrasts with the full-rebuild path, which is used when the compute node itself is destroyed or unreachable. The guide covers staging the snapshot, optionally restoring RKE2 filesystem state (TLS/creds), performing the cluster reset via `rke2 server --cluster-reset`, and post-restore reconciliation of Postgres, NFS data, and missing Kubernetes resources.

## Key claims

- Etcd in-place restore is a **cluster reset operation** that rolls back the entire Kubernetes control plane; resources created after the snapshot are permanently lost.
- Use in-place restore when the compute node's OS boots and disk is intact, but etcd is corrupted or the control plane is in a bad state (failed upgrade, accidental deletion of critical resources).
- The `openg2p-backup.sh restore --component etcd` command stages the snapshot to `/tmp/openg2p-etcd-restore/` on the compute node but does not apply it; the operator must run the `rke2 server --cluster-reset` command manually.
- RKE2 filesystem state (`tls/`, `cred/`, `rke2-token`) only needs to be restored if the compute node had a partial wipe or the directory contents don't match the era of the target snapshot; in most cases these directories are stable across snapshots.
- After the cluster reset, `rke2 server --cluster-reset` is a one-shot operation that exits when done; normal service start follows with `systemctl start rke2-server`.
- Postgres (on storage, not compute) and NFS data are **not** touched by the etcd restore; PVCs created post-snapshot won't exist in the restored cluster but their NFS data remains as orphans.
- The restore will not work if: the snapshot is corrupted, the snapshot was taken on a different RKE2 minor version, or the compute node IP/hostname has changed since the snapshot (etcd has node identity baked in — in that case, full rebuild is required).
- The `openg2p-backup.sh` orchestrator automatically rewires the destination IP after a DR rebuild via the `compute_private_ip` config value.

## Terminology introduced

- **Cluster reset operation** — an etcd restore that rolls back the entire Kubernetes control plane state to a snapshot point in time.
- `--cluster-reset` — RKE2 CLI flag that triggers a one-shot etcd reset from a snapshot file and then exits; not a persistent server mode.
- `--cluster-reset-restore-path` — RKE2 CLI argument specifying the filesystem path to the etcd snapshot to restore from.
- `openg2p-backup.sh` — the OpenG2P backup orchestration script used for both creating and restoring backups across components.
- `backup-config.yaml` — the configuration file consumed by the backup orchestrator specifying compute IPs, backup hosts, and component settings.
- `etcd_verify` — an implied verification step (mentioned as catching corrupted snapshots) that is part of the backup/restore workflow.
- `*.precrash` — the naming convention for pre-restore backups of existing RKE2 TLS/cred directories on the compute node.

## Cross-references

- Full rebuild procedure (`full-rebuild.md`) — the alternative restore path when the compute node is destroyed or unreachable.
- RKE2 (Rancher Kubernetes Engine 2) — the Kubernetes distribution used by OpenG2P deployments.
- Rancher — the Kubernetes management platform (`cattle-system` namespace) whose pod health is used as a verification signal post-restore.
- NFS — the network filesystem used for persistent volume data storage in the OpenG2P deployment.
- Postgres — the relational database, stored on the storage layer (not compute), unaffected by etcd restore.
- Restic — implied by the `restic.pass` passphrase reference; used as the underlying backup tool for `cred/` and `tls/` directories.
- Helmfile — referenced as the tool for re-running Helm releases lost after restore.
- Rancher Backup — referenced as a targeted restore mechanism for specific namespaces.

## Notes for synthesis

- The page assumes a single-node RKE2 control plane (one compute node); multi-node etcd cluster scenarios are not covered.
- The `openg2p-backup.sh` script and `backup-config.yaml` are referenced throughout but not defined in this document — their full interface and configuration schema are documented elsewhere.
- The relationship between this in-place restore and the broader backup system (snapshot scheduling, verification, storage on the backup host) is implied but not fully described here.
- The page warns about RKE2 minor version mismatch as a failure condition but does not describe how to check or match versions before proceeding.
- Post-restore NFS orphan reconciliation is described at a high level but the specific tooling or commands to identify and re-link orphan NFS UUID directories are not provided.
