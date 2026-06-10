---
title: Backup Drills — Weekly Automated Verify and Dry-Run Restore
type: source
slug: source-gitbook-operations-deployment-backups-drills
sources:
  - gitbook/operations/deployment/backups/drills.md
related: []
tags:
  - operations
  - backup
  - disaster-recovery
  - drills
  - postgres
  - etcd
  - restic
  - rancher
  - nfs
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: ead00fc36fec918caf38c302b100ad5f97e78d403dbd04f8a5e71e69fd4728f6
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/backups/drills'
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/drills.md`, part of the OpenG2P operations / deployment / backups section.

## Summary

The OpenG2P backup orchestrator includes a `drill` subcommand that runs a weekly verify-plus-dry-run-restore cycle across every enabled backup group (pg, etcd, rancher, nfs, configs). Drills are cron-scheduled for Sunday 05:00 by default and aggregate per-group results into a status file at `/var/lib/openg2p-backup/.status.json`. Each component has a distinct drill procedure suited to its backup tooling — pgBackRest verify + canary SELECT for Postgres, `etcdutl snapshot status` for etcd, gzip integrity check for Rancher tarballs, and `restic check --read-data-subset=5%` plus canary-file restore for NFS and configs. Drills restore into temporary directories and do not touch production data. The source explicitly distinguishes what drills do not cover: network DR, cross-version restore, full cluster rebuild, and encryption key rotation.

## Key claims

- The `drill` subcommand is invoked as `./openg2p-backup.sh drill --config backup-config.yaml`.
- Results are written to `/var/lib/openg2p-backup/.status.json`; the `status` subcommand reads and tabulates this file.
- The pg drill: runs `pgbackrest verify`, restores the latest full backup into a temp directory on storage, and optionally runs a canary `SELECT count(*)` against a temporary Postgres instance on port 55432 if `pg.canary_table` is configured.
- The etcd drill: runs `etcdutl --write-out=table snapshot status <latest>` to confirm the snapshot file is not truncated or corrupt.
- The rancher drill: resolves the rancher-backup PVC's NFS path via `kubectl`, SSHes to storage, and checks the latest `*.tar.gz` is present, non-zero, and passes `gzip -t`; cannot `tar -tzf` when encryption is enabled.
- The nfs and configs drills both use `restic check --read-data-subset=5%` (re-reading 5% of actual blob bytes for statistical integrity confidence) plus a `restic restore` of a canary file or smallest tagged snapshot.
- Status field values are `ok`, `fail`, `disabled`, or `-` (never run).
- A failed drill does not roll back the broken backup; the last passing backup remains the safe restore point.
- Drill cadence is tunable via `schedules.drill` in `backup-config.yaml`; minimum recommended cadence is weekly (Sunday).
- Full cluster DR rehearsal (full rebuild into a sandbox VPC) is recommended quarterly and is distinct from the automated weekly drills.
- Each failure mode maps to a specific diagnostic command (e.g., `pgbackrest --stanza=openg2p info` for `pg fail`, `mount | grep openg2p-nfs-ro` for `nfs fail`).

## Terminology introduced

- **drill subcommand** — the `./openg2p-backup.sh drill` operation that runs verify + dry-run-restore across all enabled backup groups.
- **canary_table** — a pg-specific config option naming a table to query via a temporary Postgres instance during the drill, confirming data is accessible post-restore.
- **read-data-subset=5%** — a restic flag that re-reads 5% of stored blob bytes (not just metadata) to detect bit-rot while keeping runtime short.
- **status file** — `/var/lib/openg2p-backup/.status.json`, the aggregated per-component drill and run result record.
- **full DR rehearsal** — a quarterly manual exercise: provision a fresh sandbox VPC and run the full-rebuild runbook end-to-end; distinct from the automated weekly drill.

## Cross-references

- Postgres PITR restoration (cross-version restore caveats)
- Full rebuild runbook (`restoration/full-rebuild.md`)
- pgBackRest (Postgres backup and restore tooling)
- restic (backup tool used for NFS and configs groups)
- Rancher backup operator (rancher-backup PVC, `backup.resources.cattle.io` CRD)
- RKE2 (Kubernetes distribution; etcd snapshot location `/var/lib/rancher/rke2/server/db/snapshots/`)
- `openg2p-aws-provision.sh` and `openg2p-prod.sh` (provisioning scripts referenced for quarterly DR rehearsal)

## Notes for synthesis

- The source references `restoration/postgres-pitr.md` and `restoration/full-rebuild.md` as sibling pages; entity and concept synthesis should check whether source pages for those exist and link accordingly.
- The canary_table feature for pg drills is only exercised when explicitly configured — synthesis of the pg backup entity should note this is optional but recommended.
- Encryption of Rancher tarballs (`encryptionConfigSecretName`) prevents content listing during drills, which is a notable limitation not present for other groups; worth surfacing in any backup entity page covering Rancher.
