---
title: Etcd In-Place Restore
type: source
slug: >-
  source-gitbook-operations-deployment-automation-backups-restoration-etcd-in-place
sources:
  - >-
    gitbook/operations/deployment/automation/backups/restoration/etcd-in-place.md
related: []
tags:
  - etcd
  - rke2
  - backup
  - restore
  - kubernetes
  - disaster-recovery
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: a2433ac756df10da254f50c14f80506978ca413034c93aaad346e2774cedff23
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/automation/backups/restoration/etcd-in-place
---
## Origin

GitBook page at `gitbook/operations/deployment/automation/backups/restoration/etcd-in-place.md`, part of the OpenG2P deployment automation documentation on etcd backup and restoration.

## Summary

This source documents the procedure for restoring etcd in-place on an existing compute node from an RKE2 snapshot. It is intended for situations where the compute node's disk is intact and the OS boots, but etcd is corrupted or the control plane is in an unrecoverable state. The restore is a cluster reset operation that rolls the entire Kubernetes control plane back to the snapshot moment, discarding any Helm releases, certs, and custom resources created after the snapshot. The process involves staging the snapshot, optionally restoring RKE2 filesystem state (TLS and credential directories), executing `rke2 server --cluster-reset`, restarting RKE2, and then reconciling post-restore state for Postgres, NFS data, and any resources created after the snapshot.

## Key claims

- This procedure is a **cluster reset operation** that rolls back the entire Kubernetes control plane to the snapshot moment; all resources created after the snapshot (Helm releases, certs, CRs) are lost.
- Use this procedure only when the compute node's disk is intact and the OS boots; if the compute node is destroyed or unreachable, a full rebuild is required instead.
- The snapshot is staged to `/tmp/openg2p-etcd-restore/` on the compute node using `./openg2p-backup.sh restore --component etcd --target latest`; it is not applied at this stage.
- RKE2 filesystem state (`/var/lib/rancher/rke2/server/tls/` and `cred/`) should also be restored if the FS state is broken or does not match the era of the snapshot; these are restored via `--component configs` targets `rke2-tls`, `rke2-cred`, and `rke2-token`.
- The cluster reset is performed with `sudo rke2 server --cluster-reset --cluster-reset-restore-path=<path>`; after the reset completes, RKE2 is started normally with `systemctl start rke2-server`.
- `--cluster-reset` is a one-shot, non-running operation — it resets etcd and exits; normal service start follows.
- Postgres and NFS data are **not touched** by this procedure; they remain in their current state and must be reconciled separately.
- PVCs created after the snapshot will not exist post-restore, but their NFS data remains on disk as orphans; reconciliation requires either recreating the PVC pointing to the existing NFS UUID directory or accepting data loss.
- Known failure conditions: corrupted snapshot, snapshot from a different RKE2 minor version than what is running, or compute node IP/hostname change since the snapshot (node identity is baked into etcd).
- Verification involves checking `kubectl get nodes`, `kubectl get ns`, and Rancher pod status in `cattle-system` namespace after the API comes back.

## Terminology introduced

- **Cluster reset operation** — an RKE2 procedure (`--cluster-reset`) that resets the etcd datastore to a prior snapshot state and exits; not a running server invocation.
- **`openg2p-backup.sh`** — the OpenG2P backup/restore orchestration script used to stage snapshots and restore config components.
- **`backup-config.yaml`** — the configuration file consumed by `openg2p-backup.sh`.
- **`restic.pass`** — the Restic passphrase stored in the keystore, required when restoring `cred/` and `tls/` directories.
- **`rke2-tls`, `rke2-cred`, `rke2-token`** — named config component targets within the backup tool for restoring RKE2 server TLS, credential, and token filesystem state.

## Cross-references

- RKE2 (Rancher Kubernetes Engine 2) — the Kubernetes distribution whose etcd snapshot and cluster-reset mechanisms this procedure relies on.
- Rancher — workload management layer verified post-restore via `cattle-system` namespace pod status.
- NFS (Network File System) — external storage whose data is unaffected by the etcd restore but may have orphaned volumes post-restore.
- Postgres — external database unaffected by the restore; must be reconciled separately.
- Helmfile — referenced as the tool to re-apply Helm releases lost after the snapshot restore.
- Full rebuild procedure (`full-rebuild.md`) — the alternative path when the compute node is destroyed or when restoring specific namespaces via rancher-backup.
- `openg2p-backup.sh list --component etcd` — utility command to enumerate available etcd snapshots.

## Notes for synthesis

- This page assumes a single compute node ("control plane on a single node") topology; multi-node etcd cluster restore is not addressed.
- The procedure references `full-rebuild.md` as the companion document for node-destruction scenarios; that page should be linked if a corresponding source page is created.
- The source does not specify where `openg2p-backup.sh` is located or how it is installed; the entity/concept synthesis pass should cross-reference the backup tooling entity if one exists.
- The reconciliation guidance for NFS orphans is advisory only; the source does not provide a definitive automated reconciliation path.
