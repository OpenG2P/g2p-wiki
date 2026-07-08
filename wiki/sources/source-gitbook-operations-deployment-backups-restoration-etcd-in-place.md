---
title: Etcd In-Place Restore (RKE2)
type: source
slug: source-gitbook-operations-deployment-backups-restoration-etcd-in-place
sources:
  - gitbook/operations/deployment/backups/restoration/etcd-in-place.md
related:
  - entity-openg2p-deployment
tags:
  - operations
  - deployment
  - backup
  - restore
  - etcd
  - rke2
  - kubernetes
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: a2433ac756df10da254f50c14f80506978ca413034c93aaad346e2774cedff23
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/backups/restoration/etcd-in-place
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/restoration/etcd-in-place.md`, part of the OpenG2P operations / deployment / backups / restoration section.

## Summary

This page describes how to restore etcd in-place on an existing RKE2 compute node from a previously taken snapshot. It is used when the control plane is broken (corrupted etcd, failed upgrade, accidental deletion of critical resources) but the compute node's disk is intact and the OS still boots. The procedure stages the snapshot onto the node, optionally restores RKE2 filesystem state (TLS certs and credentials), runs `rke2 server --cluster-reset` to rewind etcd, and then restarts the service normally. The operation is explicitly a full cluster rollback — anything created after the snapshot (Helm releases, CRs, secrets) is lost. Post-restore reconciliation covers Postgres, NFS data, and orphaned PVCs.

## Key claims

- This is a **cluster reset operation** that rolls back the entire Kubernetes control plane to the snapshot moment; resources created after the snapshot are permanently lost.
- The procedure applies only when the compute node disk is intact and the OS boots; if the node is destroyed, a full rebuild is required instead.
- The restore tool is `openg2p-backup.sh` with `--component etcd --target latest` (or a specific snapshot filename); it stages the file to `/tmp/openg2p-etcd-restore/` without applying it.
- RKE2 filesystem state (`/var/lib/rancher/rke2/server/tls/` and `cred/`) must also be restored if the node had a partial wipe or its state does not match the era of the chosen snapshot.
- The reset command is `sudo rke2 server --cluster-reset --cluster-reset-restore-path=<path>`; it is a one-shot operation that exits after rewinding etcd, after which the service is started normally.
- Postgres and NFS data are **not touched** by this restore; only the Kubernetes control plane state is rewound.
- PVCs created after the snapshot will not exist in the restored cluster; their NFS data becomes orphaned and must be manually reconciled or accepted as lost.
- Snapshots taken on a different RKE2 minor version than the currently running version cannot be used; versions must match.
- If the compute node IP or hostname has changed since the snapshot was taken, in-place restore will fail because etcd has node identity baked in; a full rebuild is required instead.

## Terminology introduced

- **Cluster reset operation** — RKE2 terminology for rewinding the entire Kubernetes control plane to a snapshot point, not a graceful rollback.
- `--cluster-reset` — RKE2 server flag that performs a one-shot etcd rewind and exits without starting the server.
- `--cluster-reset-restore-path` — RKE2 server flag specifying the etcd snapshot file to restore from.
- `openg2p-backup.sh` — OpenG2P backup/restore orchestration script; manages listing, staging, and restoring etcd and config components.
- `rke2-tls`, `rke2-cred`, `rke2-token` — named config components in the backup system corresponding to RKE2 server filesystem state.

## Cross-references

- OpenG2P backup script (`openg2p-backup.sh`) used for staging and restoring snapshots
- Full rebuild procedure (referenced as `full-rebuild.md`) for cases where the compute node is destroyed
- RKE2 (Rancher Kubernetes Engine 2) — the Kubernetes distribution in use
- Rancher (cattle-system) — workload verified as part of post-restore validation
- Restic — implied by the `restic.pass` passphrase requirement for config restores
- Postgres — called out explicitly as unaffected by this restore
- NFS — storage layer called out as unaffected but requiring manual PVC reconciliation
- Helmfile — mentioned as the tool to re-run for re-deploying post-snapshot Helm releases

## Notes for synthesis

- The page references `full-rebuild.md` as a sibling page in the same restoration section; a source page for that doc would complete the restore decision tree.
- The `restic.pass` reference implies Restic is the underlying backup storage engine for at least the config components, but this is not stated explicitly on this page.
- The reconciliation section implicitly assumes Helm/helmfile is used for application deployment on the cluster; this is a cross-cutting architectural assumption worth capturing in an entity or concept page for the deployment stack.
- No version numbers for RKE2 are given; the version-matching constraint is stated as a hard requirement but the specific supported versions are not documented here.
