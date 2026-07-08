---
title: Single PVC Restore from NFS Restic Repo
type: source
slug: source-gitbook-operations-deployment-backups-restoration-single-pvc
sources:
  - gitbook/operations/deployment/backups/restoration/single-pvc.md
related:
  - entity-openg2p-deployment
tags:
  - operations
  - backup
  - restore
  - pvc
  - nfs
  - restic
  - kubernetes
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 43749170788484c3951301873444658afe877434214722d677a5f7d56e2d82cc
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/backups/restoration/single-pvc
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/restoration/single-pvc.md`, part of the OpenG2P operations > deployment > backups > restoration documentation.

## Summary

This source documents the step-by-step procedure for restoring a single Kubernetes PersistentVolumeClaim (PVC) from an NFS-backed restic repository. The procedure is intended for cases where one application's data is corrupt or deleted but the cluster and other apps remain healthy (e.g., Keycloak themes overwritten, MinIO bucket data deleted). A sidecar manifest file (`.pvc-mapping.yaml`) maps opaque NFS UUID paths to PVC names and namespaces; this file is regenerated on every NFS backup run. The restore process stages recovered data on the backup host and then requires a manual push to the live NFS storage node, with the application scaled down during the swap. The source also covers restoring deleted PVC/PV Kubernetes objects and a set of common operational gotchas.

## Key claims

- Each PVC's NFS data lives in a UUID-named directory under the NFS export root; the UUID is the PV name.
- The sidecar manifest at `/var/lib/openg2p-backup/nfs/.pvc-mapping.yaml` maps each UUID to PVC namespace, name, size, storage class, app label, and last backup timestamp.
- The restore script (`openg2p-backup.sh restore`) with `--dry-run` confirms the manifest entry and staging path without making changes.
- The staged restore lands in `/tmp/openg2p-nfs-restore/<ns>-<pvc>-<timestamp>/` on the backup host; the script stops there and does not push to live NFS.
- The NFS export is mounted read-only on the backup host; pushing restored data to live storage requires a separate `tar`-over-SSH copy to the storage node.
- The consuming Deployment or StatefulSet must be scaled to zero before replacing PVC data to avoid mid-restore corruption.
- Existing live data should be moved aside (e.g., `.precrash` suffix) before overwriting — not deleted — so it can be recovered if the restore itself fails.
- File ownership after restore must match the original directory's ownership, taking into account NFS `root_squash` settings (restored files may default to `nobody:nogroup`).
- If the PVC/PV Kubernetes objects were deleted (not just the data), they must be recreated via a rancher-backup `Restore` CR before data can be rebound; the new PV's NFS path will differ from the original unless the PV manifest is manually edited before application.
- Anything written to the PVC after the last NFS backup snapshot is permanently lost on restore.

## Terminology introduced

- **NFS restic repo** — a restic backup repository stored on an NFS export, used as the backing store for PVC data backups.
- **sidecar manifest / `.pvc-mapping.yaml`** — a YAML file regenerated on each NFS backup run that joins UUID-named NFS paths to Kubernetes PV/PVC metadata, enabling human-readable targeting of a restore.
- **staging path** — the temporary directory on the backup host (`/tmp/openg2p-nfs-restore/...`) where restic restores data before it is pushed to live NFS storage.
- **Plan A / Plan B restore** — the source's terminology for whole-PVC replacement vs. selective file restore from the staged data.
- **`.precrash` aside** — the convention of renaming the current live NFS directory with a `.precrash` suffix as a rollback point before overwriting with restored data.
- **rancher-backup `Restore` CR** — a Kubernetes custom resource used to restore Kubernetes object state (including PV/PVC objects) from a rancher-backup snapshot.

## Cross-references

- `openg2p-backup.sh` — the backup/restore script used to invoke the NFS restic restore.
- `backup-config.yaml` — the configuration file passed to the backup script.
- `full-rebuild.md` — referenced for restoring Kubernetes objects (PV/PVC) via rancher-backup when the objects themselves were deleted.
- Keycloak, MinIO — cited as example applications whose PVC data might need single-PVC restoration.
- rancher-backup — the Kubernetes backup operator used to restore deleted PV/PVC objects.

## Notes for synthesis

- The source is a procedural runbook, not architectural documentation; it is most useful for operations playbooks rather than entity or concept pages.
- The `--component nfs` flag implies that the backup script supports multiple components beyond NFS (e.g., databases, object storage); this multi-component architecture is not documented in this source alone.
- The source references `full-rebuild.md` for the rancher-backup restore path but does not reproduce that procedure; a synthesis pass covering full-cluster restore should cross-reference both sources.
- No information is provided about how the backup schedule is configured, what retention policy applies, or how the restic repository itself is secured — gaps that may be covered in sibling pages under `gitbook/operations/deployment/backups/`.
