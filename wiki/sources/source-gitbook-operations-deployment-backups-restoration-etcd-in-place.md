---
title: Etcd In-Place Restore (Operations)
type: source
slug: source-gitbook-operations-deployment-backups-restoration-etcd-in-place
sources:
  - gitbook/operations/deployment/backups/restoration/etcd-in-place.md
related: []
tags:
  - backup
  - restore
  - etcd
  - rke2
  - kubernetes
  - disaster-recovery
  - operations
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 51334d4427ace8a3fec7a3644651f7ca315b70325f51b034011d60fc272e9b9f
source_urls:
  - https://docs.openg2p.org/operations/deployment/infrastructure-setup/backups/restoration/etcd-in-place
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/restoration/etcd-in-place.md`, part of the OpenG2P operations / deployment / backups / restoration section.

## Summary

This source documents the procedure for restoring etcd in-place on an existing compute node using an RKE2 snapshot. It applies when the compute node's disk and OS are intact but etcd is corrupted or the control plane is in an unrecoverable bad state. The restore is a full cluster reset: everything created after the snapshot — Helm releases, runtime-issued certs, user-created CRs — is lost, requiring a planned maintenance window. The procedure uses the `openg2p-backup.sh` orchestrator script to stage the snapshot, optionally restores RKE2 filesystem state (`tls/`, `cred/`, `token`), performs the RKE2 cluster reset, and ends with verification and post-restore reconciliation of Postgres, NFS data, and any post-snapshot Kubernetes resources.

## Key claims

- This procedure is explicitly a **cluster reset operation** that rolls back the entire Kubernetes control plane to the moment of the chosen snapshot.
- The prerequisite is that the compute node's disk is intact and the OS boots; if the compute node is destroyed or unreachable, the full-rebuild procedure must be used instead.
- `./openg2p-backup.sh restore --component etcd --target latest` stages the snapshot to `/tmp/openg2p-etcd-restore/` on the compute node but does **not** apply it; it also prints the cluster-reset commands to run next.
- The `--component configs` sub-targets `rke2-tls`, `rke2-cred`, and `rke2-token` restore RKE2 filesystem state; existing trees are moved to `*.precrash` backups, and `rke2-server` must **not** be restarted between this step and the cluster reset.
- `rke2 server --cluster-reset --cluster-reset-restore-path=<snapshot>` is a one-shot operation: it resets etcd and exits without starting the server; `systemctl start rke2-server` is the subsequent step.
- Postgres and NFS data are not touched by the etcd restore; they remain in their current state, which may be ahead of the snapshot point.
- PVCs created post-snapshot will not exist in the restored cluster, but their NFS UUID directories remain on disk as orphans; reconciliation requires either recreating the PVC or accepting data loss.
- Restore will not work if: the snapshot is corrupted, the snapshot was taken on a different RKE2 minor version, or the compute node IP/hostname has changed since the snapshot (node identity is baked into etcd).
- The backup orchestrator SSH path (`Host openg2p-compute` / `openg2p-backup-orch`) is auto-rewired after a disaster-recovery rebuild via `install --force`, so the destination IP does not need manual updating.

## Terminology introduced

- **Etcd in-place restore** — restoring the Kubernetes control plane from an RKE2 etcd snapshot onto the same (surviving) compute node, without reprovisioning the node.
- **Cluster reset** (`--cluster-reset`) — RKE2's one-shot mode that rewrites etcd state from a snapshot file and exits; distinct from a normal server start.
- **`*.precrash`** — naming convention used by the orchestrator when backing up existing RKE2 `tls/` and `cred/` directories before overwriting them during a restore.
- **`openg2p-backup.sh`** — the OpenG2P backup/restore orchestrator script; wraps restic and RKE2 operations with a unified `--component` / `--target` interface.
- **FS state** — the RKE2 filesystem directories (`/var/lib/rancher/rke2/server/tls/`, `cred/`, `token`) that must match the era of the etcd snapshot for a successful restore.

## Cross-references

- Full rebuild procedure (`full-rebuild.md`) — referenced as the alternative when the compute node is destroyed or unreachable, and as a source for rancher-backup targeted namespace restores post-etcd-restore.
- `openg2p-backup.sh` with `backup-config.yaml` — the orchestrator script used throughout.
- RKE2 upstream documentation on snapshot restore and cluster reset.
- Rancher (`cattle-system` namespace) — used as a verification indicator post-restore.
- Postgres and NFS storage — explicitly called out as unaffected by this procedure.

## Notes for synthesis

- The document explicitly separates "FS state restore" (tls/cred/token) as a conditional step, which is a non-obvious subtlety — synthesis passes covering backup/restore should capture this conditional dependency.
- The instruction not to restart `rke2-server` between FS restore and cluster reset is a critical sequencing constraint worth surfacing in any procedural summary.
- The "when this won't work" section lists version-mismatch and node-identity-change as hard blockers; these are constraints that entity or playbook pages covering DR scenarios should reference.
- The `restic.pass` passphrase is mentioned as needed for `cred/` and `tls/` restores but not explained further — the source for passphrase management is likely elsewhere in the backups documentation.
