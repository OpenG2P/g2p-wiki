---
title: Single PVC Restore from NFS Restic Repo
type: source
slug: source-gitbook-operations-deployment-backups-restoration-single-pvc
sources:
  - gitbook/operations/deployment/backups/restoration/single-pvc.md
related: []
tags:
  - operations
  - backup
  - restore
  - pvc
  - nfs
  - restic
  - kubernetes
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: f03d38cfd14cbe36c19f507f335931690a74a8c5467ee25162248af786aad617
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/backups/restoration/single-pvc
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/restoration/single-pvc.md`, documenting how to restore a single Kubernetes PersistentVolumeClaim from the NFS restic backup repository.

## Summary

This source covers the procedure for restoring one application's PVC data when the cluster and other apps are healthy but a specific PVC's data is corrupt or wiped. Restoration relies on a sidecar-maintained mapping file (`.pvc-mapping.yaml`) that joins opaque NFS directory names to PVC identities via `kubectl get pv`. The process has five steps: locate the PVC in the mapping file, dry-run the restore, stage data onto the backup host via `restic restore`, push data to the live NFS export node using `rsync`/`tar` over SSH, then verify the application. A separate sub-procedure handles the case where the PVC Kubernetes object itself was deleted, requiring either rancher-backup object restoration or manual PV manifest edits.

## Key claims

- The mapping file `/var/lib/openg2p-backup/nfs/.pvc-mapping.yaml` is regenerated on every NFS backup run and maps NFS subdirectory names to PVC namespace, PVC name, size, storage class, app label, and last backup timestamp.
- `./openg2p-backup.sh restore --component nfs --target <namespace>/<pvc-name>` stages restored data into `/tmp/openg2p-nfs-restore/<ns>-<pvc>-<timestamp>/` on the backup host; it does not push data to live storage automatically.
- The NFS export is mounted read-only on the backup host; data must be pushed from the backup host to the storage node via SSH + `tar` or `rsync`.
- The consuming Deployment or StatefulSet must be scaled to zero before replacing live PVC data to prevent mid-restore corruption.
- After a full PVC object deletion, restored PVCs bind to freshly-provisioned PVs whose NFS paths differ from the original; operators can either move restic-restored data into the new path or pre-edit the PV manifest to point at the original NFS path before applying.
- NFS `root_squash` settings commonly cause restored files to land as `nobody:nogroup`; permissions must be matched to the original directory before bringing the app back.
- Any writes after the last NFS backup snapshot are unrecoverable; the `backed_up_at` field in `.pvc-mapping.yaml` shows the latest safe restore point.

## Terminology introduced

- **`.pvc-mapping.yaml`** — sidecar-maintained mapping file on the backup host that joins NFS export subdirectory names to Kubernetes PVC/PV metadata; regenerated every NFS backup run.
- **`nfs-csi` StorageClass** — the CSI-based NFS storage class used in the cluster; subdirectory names under the NFS export correspond to PV UUIDs via `volumeAttributes.subdir`.
- **Plan A / Plan B restore** — operator shorthand for whole-PVC replacement (Plan A) versus selective file restore (Plan B).
- **`.precrash` aside** — convention of renaming the current live NFS directory with a `.precrash` suffix before overwriting, preserving a fallback copy during the restore window.

## Cross-references

- `openg2p-backup.sh` restore command — the CLI tool that drives NFS restic restores
- rancher-backup `Restore` CR — used to restore deleted Kubernetes PVC/PV objects (referenced as `full-rebuild.md`)
- Keycloak — cited as the primary example application for single-PVC restore scenarios
- MinIO — mentioned as another example application whose bucket data might need single-PVC restore
- restic — the underlying backup tool used for snapshot management and data retrieval

## Notes for synthesis

- The procedure assumes SSH access to both a dedicated backup host and a separate storage host (NFS server); the deployment topology distinguishing these two roles is not documented in this source and may need cross-referencing with infrastructure entity pages.
- The `full-rebuild.md` page referenced for deleted-PVC object restoration is a sibling document not yet confirmed as ingested; the synthesis pass should check for a corresponding source page.
- The `chown` step notes its correct value depends on the NFS export's `no_root_squash` settings — the source leaves this as operator-determined rather than prescribing a value, which is an intentional gap.
