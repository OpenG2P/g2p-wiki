---
title: Single PVC Restore from NFS Restic Backup
type: source
slug: source-gitbook-operations-deployment-backups-restoration-single-pvc
sources:
  - gitbook/operations/deployment/backups/restoration/single-pvc.md
related: []
tags:
  - backup
  - restore
  - kubernetes
  - pvc
  - nfs
  - restic
  - disaster-recovery
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 6f01f064f0a01a858c9c2f6681e6ba5c02959e6fecde4057191d34dceb15d9ed
source_urls:
  - https://docs.openg2p.org/operations/deployment/infrastructure-setup/backups/restoration/single-pvc
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/restoration/single-pvc.md`, part of the OpenG2P operations/deployment/backups/restoration section.

## Summary

This source documents the procedure for restoring a single Kubernetes PersistentVolumeClaim's data from the NFS restic backup repository without touching the broader cluster. The workflow relies on a `.pvc-mapping.yaml` sidecar file (regenerated each NFS backup run) that maps opaque restic directory names to PVC namespace/name/size metadata. The normal path uses `openg2p-backup.sh restore --component nfs --target <namespace>/<pvc>`, which resolves the currently-Bound PV subDir, runs `restic restore`, and SSH-pushes the tree to the live NFS export (moving existing contents aside to `.precrash`). A manual fallback via `tar` over SSH is provided for when the orchestrator's SSH push fails. Post-full-rebuild restores must pin a pre-disaster snapshot by ID because a new empty snapshot may already exist with the same tag.

## Key claims

- Each PVC's data lives in a per-volume subdirectory under the NFS export; the backup host's `.pvc-mapping.yaml` at `/var/lib/openg2p-backup/nfs/.pvc-mapping.yaml` maps those opaque paths to PVC identities by joining against `kubectl get pv`.
- The restore orchestrator targets the **currently-Bound** PV's `subDir` (not the UUID captured in restic), so the procedure works correctly after a full cluster rebuild where PVs are reprovisioned with new UUIDs.
- The consuming Deployment/StatefulSet must be scaled to zero before restore begins to prevent mid-restore corruption.
- Bitnami MinIO volumes require `chown -R 1001:1001` on the PVC directory after restore; failing to do so causes `Permission denied` on `.root_user`.
- After a full rebuild, NFS cron may have already written a new empty snapshot under the same `--tag nfs`; the operator must explicitly pass `--point-in-time <snapshot-id>` to target a pre-disaster snapshot.
- If the PVC object itself was deleted (not just its data), cluster objects must first be restored via a rancher-backup `Restore` CR; the new PV will have a different NFS path, requiring either moving restored data into the new path or editing the PV manifest before application.
- `spec.csi.volumeAttributes.subDir` and `spec.csi.volumeAttributes.server` are immutable on a CSI PV — patching is not possible; the PV must be recreated or data must be copied into the Bound path.
- Post-restore CrashLoops in Keycloak/Superset on a storage rebuild are often caused by stale Postgres IP references in ConfigMaps/Secrets pointing at the old storage host's private IP.

## Terminology introduced

- **`.pvc-mapping.yaml`** — sidecar manifest regenerated each NFS backup run; maps restic subdirectory names to PVC namespace, name, size, storage class, and app label.
- **Bound subDir** — the `volumeAttributes.subDir` of the currently-Bound PV, which may differ from the UUID stored in the restic snapshot after a full cluster rebuild.
- **`.precrash`** — naming convention for the aside directory the orchestrator creates when moving existing PVC contents out of the way before writing restored data.
- **`--point-in-time <snapshot-id>`** — flag on `openg2p-backup.sh restore` to pin a specific restic snapshot by ID rather than using the latest tagged snapshot.
- **Plan A / Plan B restore** — terminology used in the manual fallback section: Plan A replaces the whole PVC directory; Plan B restores individual files selectively.

## Cross-references

- `openg2p-backup.sh` — the backup/restore orchestration script referenced throughout
- rancher-backup `Restore` CR — used when PVC objects are fully deleted and must be re-created before data restore
- full-rebuild procedure (`full-rebuild.md`) — referenced for the cluster-object restoration step and for post-rebuild Postgres IP update steps
- Keycloak, MinIO, Superset — named as concrete workload examples with app-specific restore considerations
- NFS CSI StorageClass (`nfs-csi`) — the storage class underpinning PVC provisioning
- restic — the underlying backup tool used for NFS volume snapshots

## Notes for synthesis

- The "Bound UUID ≠ restored UUID after full rebuild" gotcha is architecturally significant and should be surfaced in any entity page covering the backup/restore system — it means the restore target is always derived from live cluster state, not from the backup archive.
- The immutability of CSI PV volume attributes is a Kubernetes constraint worth noting in any entity or concept page covering PVC lifecycle.
- The `.pvc-mapping.yaml` regeneration-on-every-run pattern means the file is authoritative only for the most recent backup run; historical mapping for a given snapshot must be inferred from snapshot metadata or prior backup logs.
- No explicit mention of how many NFS snapshots are retained or the backup schedule frequency — gap for synthesis if coverage is needed.
