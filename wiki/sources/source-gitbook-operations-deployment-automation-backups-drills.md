---
title: Backup Drills — Weekly Automated Verify and Restore
type: source
slug: source-gitbook-operations-deployment-automation-backups-drills
sources:
  - gitbook/operations/deployment/automation/backups/drills.md
related: []
tags:
  - backup
  - disaster-recovery
  - drills
  - postgres
  - etcd
  - rancher
  - nfs
  - restic
  - pgbackrest
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 5e02e2355086a6703759bbda4dac2023468c7782eb68117b1fe93919f7f72c8f
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/automation/backups/drills
---
## Origin

GitBook page at `gitbook/operations/deployment/automation/backups/drills.md`, part of the OpenG2P deployment automation operations documentation.

## Summary

The OpenG2P backup orchestrator exposes a `drill` subcommand that runs a weekly verify-and-dry-run-restore for every enabled backup group (pg, etcd, rancher, nfs, configs) and aggregates results into a single status file at `/var/lib/openg2p-backup/.status.json`. Drills are scheduled for Sunday 05:00 by default so they execute after the nightly backup runs have completed. Each group has a tailored drill procedure: pgBackRest verify plus optional canary table query for pg, snapshot integrity check for etcd, tarball listing for rancher, restic data-subset read plus canary file restore for nfs and configs. A failed drill result requires investigation but does not roll back the broken backup or modify production data. The document also outlines what drills explicitly do not cover: network DR, cross-version restore, full cluster rebuild, and encryption key rotation.

## Key claims

- The `drill` subcommand is invoked as `./openg2p-backup.sh drill --config backup-config.yaml`.
- Default drill schedule is `0 5 * * 0` (Sunday 05:00); it is configurable via `schedules.drill` in `backup-config.yaml` and applied by re-running `install`.
- The pg drill runs `pgbackrest verify`, restores the latest full backup into a temporary directory at `/var/lib/openg2p-backup-restore/drill-pg-<timestamp>`, and optionally queries a canary table on a temporary Postgres instance at port 55432.
- The etcd drill uses `etcdutl --write-out=table snapshot status <latest>` to verify the snapshot file is not truncated or corrupt.
- The rancher drill spawns a busybox pod mounting the backup PVC and runs `tar -tzf` on the latest tarball to confirm expected GVK entries are present.
- The nfs and configs drills both use `restic check --read-data-subset=5%` (re-reading 5% of actual blob bytes) plus a `restic restore` of a canary file into a temp directory.
- Status file schema records `last_run`, `last_run_result`, `last_run_details`, `last_drill`, `last_drill_result`, and `last_drill_details` per component.
- Possible drill result values are `ok`, `fail`, `disabled`, and `-` (never run).
- A failed drill does not modify production data; restore operations target temp directories that are torn down after the drill.
- Total drill runtime is 5–15 minutes.
- Drills do not cover: network partitions, cross-version restores, full cluster rebuild, or encryption key rotation.
- A quarterly manual full DR rehearsal is recommended, provisioning a fresh sandbox VPC and timing an end-to-end rebuild.

## Terminology introduced

- **drill** — the orchestrator subcommand that executes weekly verify-and-dry-run-restore for all enabled backup groups.
- **canary table** (`pg.canary_table`) — a configurable table in the Postgres backup whose row count is checked during a drill to confirm the restored database is queryable.
- **`--read-data-subset=5%`** — a restic flag that re-reads 5% of stored blob bytes to provide statistical confidence against bit-rot without reading the full repository.
- **backup group** — a named component category (pg, etcd, rancher, nfs, configs) managed by the backup orchestrator.
- **status file** — `/var/lib/openg2p-backup/.status.json` on the backup host; aggregated per-component drill and run results, readable via `./openg2p-backup.sh status`.

## Cross-references

- Postgres PITR restoration runbook (referenced as `restoration/postgres-pitr.md`) for cross-version restore guidance.
- Full cluster rebuild runbook (referenced as `restoration/full-rebuild.md`) for the quarterly DR rehearsal procedure.
- `backup-config.yaml` — the orchestrator configuration file controlling group enablement and drill schedule.
- `openg2p-aws-provision.sh` and `openg2p-prod.sh` — provisioning scripts used in the quarterly sandbox rehearsal.
- pgBackRest — used for pg backup verify and restore.
- restic — used for nfs and configs backup verification and restore.
- RKE2 — referenced as the Kubernetes distribution whose etcd snapshots the etcd drill validates.

## Notes for synthesis

- The document references sibling pages (`restoration/postgres-pitr.md`, `restoration/full-rebuild.md`) that should exist under the same backup/operations tree; synthesis passes should check whether those pages are ingested and link to them.
- The `backup-config.yaml` schema is referenced across drill, schedule, and group-enable concerns but its full structure is not defined in this document; a separate source page covering that config file would resolve gaps.
- The canary table feature for pg drills is optional (`if pg.canary_table is set`); the condition for setting it is not explained here — a synthesis pass should look for that context in adjacent backup documentation.
- The document implies an `install` subcommand that writes cron files, but does not fully describe it; entity-level synthesis should cross-reference any source that covers the `install` flow.
