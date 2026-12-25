---
title: 'Restoration: Scenario Index and General Principles'
type: source
slug: source-gitbook-operations-deployment-backups-restoration-readme
sources:
  - gitbook/operations/deployment/backups/restoration/README.md
related: []
tags:
  - operations
  - backup
  - restore
  - disaster-recovery
  - postgres
  - etcd
  - pvc
  - minio
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 7b1c29e148b8162b51417183374b1aec7adc3d11a8abd918c2cc395e825c0d86
source_urls:
  - https://docs.openg2p.org/operations/deployment/infrastructure-setup/backups/restoration
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/restoration/README.md` — the index page for OpenG2P backup restoration, listing available scenarios and governing principles.

## Summary

This page is the entry point for OpenG2P restoration procedures. It catalogues five restore scenarios (Postgres PITR, Single PVC, Etcd in-place, Full rebuild, and opt-in Object store) and directs operators to the appropriate subpage based on what failed. It establishes four general principles: restore destination depends on the component, always use `--dry-run` first, never lose the restic passphrase, and never run two restores in parallel. It also prescribes a recommended restore order for both partial-loss and full-rebuild situations, and explicitly calls out items that are out-of-scope for automated restore.

## Key claims

- There are five restore scenarios; only four are always available — the object-store path is opt-in (`groups.objectstore: true`).
- Each scenario targets a specific failure mode: PITR for bad migrations/accidental drops; Single PVC for one corrupt or wiped app volume; Etcd in-place for a broken control plane with reusable compute; Full rebuild for destroyed hardware.
- Restore destination is component-dependent: NFS/rancher/configs land on the live target; etcd snapshot is copied to compute (manual cluster-reset required); Postgres is staged on storage before cutover; objectstore is staged on the backup host only and must be manually synced into MinIO.
- The `restore` command accepts exactly one `--component` at a time (`pg`, `etcd`, `rancher`, `nfs`, `configs`, or `objectstore`); there is no `--component all`.
- Full rebuild order: provision → install platform → restore PG → restore Kubernetes resources (rancher) → restore NFS PVC data → optionally restore object store → optionally restore RP configs → restart workloads.
- After a storage rebuild, Keycloak and Superset ConfigMaps/Secrets must be updated to the new Postgres private IP.
- PVC-backed object data under the NFS export is restored via the NFS/Single-PVC path, not the objectstore group.
- Items explicitly out of scope: Wireguard client configs on admin laptops, customer-supplied TLS certificate originals, off-cluster integrations (DNS, external Postgres replicas, firewalls), Prometheus time-series history, and outbound SMTP port-25 blocks.

## Terminology introduced

- **PITR (Postgres Point-in-Time Recovery)** — rolling back the database to a specific moment using pgBackRest; `--type=immediate` restores the latest available state.
- **Single PVC restore** — restoring one application's Persistent Volume Claim without touching the rest of the cluster.
- **Etcd in-place** — restoring the cluster control plane from an etcd snapshot onto the existing compute node, followed by RKE2 `--cluster-reset`.
- **Full rebuild** — complete disaster recovery: provision fresh nodes, install the platform, then layer backups.
- **objectstore group** — optional backup group (`groups.objectstore: true`) that snapshots MinIO/S3 bucket contents via rclone + restic onto the backup host; distinct from PVC-backed MinIO data.
- **`--dry-run`** — flag supported by every restore subcommand that prints what would happen without executing it.
- **Backup host** — the dedicated host where restic objectstore snapshots are staged; restore does not push into live MinIO automatically.
- **RP (Reverse Proxy)** — a node type referenced for config restoration (wireguard, nginx, openg2p configs).
- **`openg2p-backup.sh`** — the CLI used to run list and restore operations.

## Cross-references

- OpenG2P backup system (the broader backup architecture this page indexes)
- pgBackRest (used for Postgres PITR)
- RKE2 (Kubernetes distribution; `--cluster-reset` used after etcd restore)
- MinIO / S3 (object store restored via rclone + restic)
- Keycloak (requires ConfigMap/Secret update after storage rebuild)
- Superset (same post-rebuild ConfigMap/Secret update required)
- Restic (backup tool used for NFS, rancher, objectstore snapshots)
- Rclone (used alongside restic for objectstore backup/restore)
- Wireguard (VPN; client configs are out of scope for automated restore)
- Prometheus / Alertmanager (monitoring stack; metrics data is out of scope; alerting rules may return via rancher-backup ResourceSet)

## Notes for synthesis

- The page distinguishes PVC-backed MinIO (restored via NFS/Single-PVC path) from S3-API objectstore (restored to backup host only) — this is a non-obvious split that entity pages covering storage or backup should surface explicitly.
- The out-of-scope list is unusually explicit and detailed; it is directly useful for operator training and gap-analysis synthesis.
- The page references subpages (`postgres-pitr.md`, `single-pvc.md`, `etcd-in-place.md`, `full-rebuild.md`) that likely have their own source pages; cross-references should be wired once those are ingested.
- The note about Keycloak and Superset requiring manual IP updates after a storage rebuild is a subtle operational dependency that a backup-operations entity page should highlight.
