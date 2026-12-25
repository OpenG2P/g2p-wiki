---
title: Postgres PITR Restoration via pgBackRest
type: source
slug: source-gitbook-operations-deployment-backups-restoration-postgres-pitr
sources:
  - gitbook/operations/deployment/backups/restoration/postgres-pitr.md
related: []
tags:
  - backup
  - restore
  - postgres
  - pitr
  - pgbackrest
  - operations
  - disaster-recovery
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 2ac998ea6ed21508f36db2f09a19663a3853014783b839f8bac8ba25d043c6c7
source_urls:
  - https://docs.openg2p.org/operations/deployment/infrastructure-setup/backups/restoration/postgres-pitr
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/restoration/postgres-pitr.md`, part of the OpenG2P operations / deployment / backups / restoration documentation set.

## Summary

This runbook describes how to restore a PostgreSQL database to a specific point in time (PITR) or to the latest available backup using the `openg2p-backup.sh` orchestrator on top of pgBackRest. The procedure is four-phase: dry-run to validate, staged restore to a temporary directory (leaving live Postgres untouched), verify by spinning up a temporary Postgres instance against the staged data, and finally cutover via either a full directory swap (Option A) or selective table-level restore (Option B). The restore is designed to be safe-by-default — the staged directory is always a complete `PGDATA` that can be inspected before any live data is touched. Post-cutover, the pgBackRest stanza must be re-created so future backups continue normally.

## Key claims

- The `openg2p-backup.sh` script accepts `--point-in-time '<ISO-8601 timestamp>'` for PITR; omitting it selects the latest backup set.
- The `--dry-run` flag prints the resolved pgBackRest command without touching anything — it is the mandated first step.
- The staged restore creates the target directory at `/var/lib/openg2p-backup-restore/pg-<timestamp>/` on the storage node, owned by `postgres`; it does not modify the live Postgres instance.
- For PITR, pgBackRest is invoked with `--type=time --target=... --target-action=promote`; for latest, `--type=immediate --target-action=promote`.
- On Ubuntu packaging, Postgres cluster config lives under `/etc/postgresql/…`, not inside `PGDATA`, so a minimal `postgresql.conf`, `pg_hba.conf`, and `pg_ident.conf` must be written into the staged directory before starting a temporary instance.
- The default verification port is `55432`; if that port is in use, the operator should try another (e.g. `56432`, `57432`).
- Option A (full replace) involves stopping the live Postgres service, moving the live `PGDATA` aside (not deleting it), moving the staged directory into place, starting Postgres, and re-creating the pgBackRest stanza with `stanza-create` and `check`.
- Option B (selective table restore) dumps only affected tables from the staged Postgres instance via `pg_dump` and restores them into the live database with `pg_restore`, avoiding full downtime.
- pgBackRest restore is atomic at the dataset level — a failed restore leaves the staged directory incomplete but the live Postgres untouched.
- The pre-crash `PGDATA` moved aside in Option A should be deleted only after at least one successful subsequent backup confirms the restored instance is healthy.

## Terminology introduced

- **PITR (Point-in-Time Recovery)** — restoring a PostgreSQL database to an exact historical moment by replaying WAL segments up to a target timestamp.
- **staged restore** — a restore into a temporary directory separate from the live `PGDATA`, allowing inspection and verification before cutover.
- **pgBackRest stanza** — a named configuration unit in pgBackRest that groups a PostgreSQL cluster with its backup repository; must be re-created after a full `PGDATA` replacement.
- `--type=time` / `--type=immediate` — pgBackRest restore flags selecting PITR or latest-backup mode respectively; set by the orchestrator, not passed directly by the operator.
- `--target-action=promote` — pgBackRest flag that promotes the restored standby to primary after WAL replay completes.
- `openg2p-backup.sh` — the OpenG2P backup orchestrator script wrapping pgBackRest with a simplified interface.

## Cross-references

- pgBackRest backup and restore infrastructure (OpenG2P backup configuration)
- OpenG2P backup architecture documentation
- OpenG2P backup operations runbooks
- pgBackRest upstream documentation (pgbackrest.org user guide, restore command, recovery options)

## Notes for synthesis

- This page is part of a restoration sub-section; related pages cover etcd in-place restoration, full rebuild, and backup configuration — cross-referencing those would strengthen the entity or concept page for the backup/restore subsystem.
- The port `55432` as a default for the temporary verification Postgres is a non-obvious operational detail worth surfacing in any operator-facing concept page on PITR.
- The requirement to re-run `stanza-create` and `check` after Option A cutover is a step that could easily be missed; synthesis of an operational concept page should flag it as a common pitfall.
- The source does not specify which OpenG2P deployments or environments this runbook applies to (on-prem only? cloud? specific Kubernetes vs bare-metal?); that scope is ambiguous.
