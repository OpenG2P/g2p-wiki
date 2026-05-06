---
title: Single PVC Restore from NFS Restic Repo
type: source
slug: source-gitbook-operations-deployment-automation-backups-restoration-single-pvc
sources:
  - gitbook/operations/deployment/automation/backups/restoration/single-pvc.md
related: []
tags:
  - backup
  - restore
  - pvc
  - nfs
  - restic
  - kubernetes
  - storage
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 43749170788484c3951301873444658afe877434214722d677a5f7d56e2d82cc
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/automation/backups/restoration/single-pvc
---
## Origin

GitBook page at `gitbook/operations/deployment/automation/backups/restoration/single-pvc.md`, part of the OpenG2P deployment automation backup/restoration documentation.

## Summary

This source describes the procedure for restoring a single PersistentVolumeClaim's data from an NFS-backed restic repository without affecting the rest of the cluster. The process relies on a sidecar-generated mapping file (`.pvc-mapping.yaml`) that joins opaque UUID-named NFS directories to their corresponding Kubernetes PVC metadata. Restoration is a five-step workflow: locate the PVC in the mapping file, run a dry-run, stage the restore to the backup host's `/tmp`, push the staged data to the live NFS export, and verify the application. A separate code path handles the case where the PVC/PV Kubernetes objects themselves were deleted, requiring either a rancher-backup `Restore` CR or manual PV manifest editing to rebind to the original NFS path.

## Key claims

- Each PVC's data is stored under a UUID-named subdirectory of the NFS export (e.g., `/srv/nfs/openg2p/pvc-abc123-def456/`).
- The sidecar manifest at `/var/lib/openg2p-backup/nfs/.pvc-mapping.yaml` maps NFS UUIDs to PVC namespace, name, size, storage class, app label, and last backup timestamp; it is regenerated on every NFS backup run.
- The `openg2p-backup.sh restore` command with `--component nfs --target <namespace>/<pvc-name>` stages restored data into `/tmp/openg2p-nfs-restore/<ns>-<pvc>-<timestamp>/` on the backup host; it does not push to the live export.
- The NFS export is mounted read-only on the backup host; data must be pushed to the storage node via `tar` piped over SSH using `rsync`-compatible options to preserve permissions.
- The consuming Deployment or StatefulSet must be scaled to zero replicas before replacing live PVC data to avoid mid-restore corruption.
- After a whole-PVC replacement, the old directory should be renamed with a `.precrash` suffix (not deleted) as a safety aside, and removed only after verifying application health.
- Selective file restore is possible by inspecting the staged restic output and copying individual files over SSH.
- When the PVC/PV objects themselves are deleted, rancher-backup's `Restore` CR (with namespace filters) can recreate the Kubernetes objects; the new PV's NFS path will not match the original, requiring either moving data to the new path or pre-editing the PV manifest to point at the original path.
- NFS `root_squash` settings may cause restored files to land as `nobody:nogroup`; ownership must be matched to the original directory's settings post-restore.

## Terminology introduced

- **`.pvc-mapping.yaml`** — sidecar-generated manifest at `/var/lib/openg2p-backup/nfs/` that maps NFS UUID directory names to Kubernetes PVC metadata; regenerated on every NFS backup run.
- **staging path** — the temporary directory on the backup host (`/tmp/openg2p-nfs-restore/<ns>-<pvc>-<timestamp>/`) where restic restores data before it is pushed to the live NFS export.
- **`.precrash` aside** — the renamed copy of a PVC's live NFS directory created immediately before overwriting, retained until the application is verified healthy.
- **Plan A / Plan B restore** — terminology used in the source to distinguish whole-PVC replacement (Plan A) from selective file-level restore (Plan B).

## Cross-references

- `openg2p-backup.sh` — the backup/restore shell script invoked for NFS component restores.
- rancher-backup `Restore` CR — used to recreate deleted PVC/PV Kubernetes objects; described in the companion `full-rebuild.md` page.
- Keycloak, MinIO — cited as example applications whose PVC data might need single-PVC restore.
- NFS CSI storage class (`nfs-csi`) — the storage class referenced in the mapping file example.

## Notes for synthesis

- The source cross-references `full-rebuild.md` for the rancher-backup restore path; that page is a sibling in the same `restoration/` directory and should be ingested to complete the restore documentation picture.
- The `openg2p-backup.sh` script is referenced throughout but its location in the repository is not stated; entity synthesis should attempt to locate it under `raw/repos/` or `raw/gitbook/`.
- Ownership/`chown` guidance notes a dependency on NFS export `no_root_squash` settings but defers the exact command to the operator; this is an acknowledged gap in the source itself.
- The `backed_up_at` field in `.pvc-mapping.yaml` determines the age of the restored snapshot — operators should check this before committing to a restore.
