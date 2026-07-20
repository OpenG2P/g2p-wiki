---
title: 'Restoration: Index of Restore Scenarios'
type: source
slug: source-gitbook-operations-deployment-backups-restoration-readme
sources:
  - gitbook/operations/deployment/backups/restoration/README.md
related: []
tags:
  - operations
  - deployment
  - backup
  - restore
  - disaster-recovery
  - postgres
  - etcd
  - pvc
  - minio
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: e613b5632af584a88fa4bb3a0bc0ebf24b4db8c021213a198dd15562cb1d7bfa
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/backups/restoration'
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/restoration/README.md` — the index page for OpenG2P backup restoration scenarios, part of the operations/deployment/backups section.

## Summary

This page is a decision guide for operators choosing among four primary restore scenarios: Postgres point-in-time recovery (PITR), single PVC restore, etcd in-place restore, and full cluster rebuild — plus an opt-in object-store path for MinIO/S3 content backed up with rclone and restic. It establishes general principles (staged restores, dry-run first, keystore dependency, no parallel restores) and prescribes an ordered restore sequence for both partial-loss and full-rebuild situations. Restoration always lands in a staging directory and requires a manual operator cutover; the orchestrator never overwrites live data directly. Several categories of state are explicitly out of scope for automatic restoration, including WireGuard client configs, customer-supplied TLS cert originals, off-cluster integrations, and Prometheus time-series history.

## Key claims

- There are four restore scenarios: Postgres PITR, Single PVC, Etcd in-place, and Full rebuild; object-store restore is opt-in (only when `groups.objectstore: true`).
- Every restore lands in `/var/lib/openg2p-backup-restore/` (on the storage/backup host) or `/tmp/openg2p-*-restore/` and requires an explicit operator cutover — the orchestrator never overwrites live data.
- Every restore subcommand supports `--dry-run` mode.
- Restores require the same passphrases used at backup time; losing the passphrase means losing the backup. Object-store restores additionally need `rclone.conf` / `objectstore-restic.pass` or `/etc/openg2p-backup/restic-objectstore.env`.
- The `restore` command requires a single `--component` value (`pg`, `etcd`, `rancher`, `nfs`, `configs`, or `objectstore`); there is no `--component all`.
- Parallel restores across components are explicitly prohibited due to inter-dependencies between PG, NFS data, and PV/PVC bindings.
- The prescribed full-rebuild restore order is: install platform → restore Postgres → restore Kubernetes resources (rancher-backup CR) → restore NFS data + reconcile PVC mappings → restore object-store if applicable → restart workloads.
- PVC-backed object data under NFS is restored via the single-PVC / NFS restic path, not the objectstore group.
- Object-store restore stages content onto the backup host only; the operator must manually copy/sync into live MinIO using `mc mirror` or `rclone sync` during a maintenance window.
- Prometheus time-series data is explicitly out of scope for restoration; alerting rules may return via rancher-backup ResourceSet but metrics history does not.
- WireGuard client-side `.conf` files, customer-supplied TLS cert originals, off-cluster integrations, and in-cluster SMTP delivery state are not automatically restored.

## Terminology introduced

- **Postgres PITR** — point-in-time recovery for the database; used when a bad migration, accidental DROP TABLE, or DELETE without WHERE has occurred.
- **Single PVC restore** — restoration of one application's persistent volume claim when the cluster and other apps are intact.
- **Etcd in-place restore** — recovery of the Kubernetes control plane from an etcd snapshot when the compute node and disk are reusable.
- **Full rebuild** — disaster-level restore where node(s) are destroyed or hardware is lost; involves provisioning fresh nodes before layering backups.
- **objectstore group** — opt-in backup group (`groups.objectstore: true`) covering S3-API bucket contents snapshotted onto the backup host via rclone and restic; distinct from PVC-backed NFS object data.
- **`openg2p-backup.sh`** — the orchestrator CLI used for listing snapshots and triggering restore operations.
- **`openg2p-prod.sh install`** — the platform installation command used as the first step in a full rebuild.
- **rancher-backup `Restore` CR** — Kubernetes custom resource used to restore Kubernetes resources during a full rebuild.

## Cross-references

- Postgres PITR restore detail page (`postgres-pitr.md`)
- Single PVC restore detail page (`single-pvc.md`)
- Etcd in-place restore detail page (`etcd-in-place.md`)
- Full rebuild restore detail page (`full-rebuild.md`)
- Alerting configuration (`alerting.md`) — referenced for SMTP delivery issues post-restore
- MinIO / S3 object store
- rancher-backup (Rancher's backup operator)
- RKE2 (the Kubernetes distribution — referenced in the etcd cluster-reset procedure)
- WireGuard (VPN peer config management)

## Notes for synthesis

- The page references four sub-pages (`postgres-pitr.md`, `single-pvc.md`, `etcd-in-place.md`, `full-rebuild.md`) that likely each warrant their own source pages if not already ingested.
- The distinction between PVC-backed NFS object data (restored via single-pvc path) and objectstore-group content (S3 API snapshots) is subtle and easily conflated — entity pages covering the backup system should call this out explicitly.
- The staging-then-cutover model is a load-bearing design principle that should surface in any entity page describing the backup/restore subsystem.
- No version numbers or explicit product versions are mentioned; confidence in version-specific behaviour is not possible from this source alone.
