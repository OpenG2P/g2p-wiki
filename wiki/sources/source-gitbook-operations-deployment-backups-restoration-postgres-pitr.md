---
title: Postgres PITR — Point-in-Time Recovery Runbook
type: source
slug: source-gitbook-operations-deployment-backups-restoration-postgres-pitr
sources:
  - gitbook/operations/deployment/backups/restoration/postgres-pitr.md
related:
  - entity-openg2p-deployment
tags:
  - postgres
  - pitr
  - backup
  - restore
  - pgbackrest
  - operations
  - disaster-recovery
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: da792f439db4b71f6bf9d4e299a6ff5b97c1d81c6b8f041db485ddd0b1d0b112
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/backups/restoration/postgres-pitr
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/restoration/postgres-pitr.md`, part of the OpenG2P operations/deployment/backups/restoration section.

## Summary

This runbook describes how to restore a PostgreSQL database to a specific point in time using pgBackRest and the `openg2p-backup.sh` orchestration script. The process is a four-step sequence: dry-run to verify the command, staged restore to a temporary data directory, verification against the staged instance on a non-production port, and finally a destructive cutover to replace the live database. The staged restore deliberately stops short of touching the live instance, giving operators a safe window to inspect and validate before committing. Two cutover options are provided: a full data-directory replacement (simpler, more downtime) and a selective table restore (less downtime, more skill required).

## Key claims

- The `openg2p-backup.sh restore` command with `--component pg` and `--point-in-time` drives the pgBackRest PITR restore; `--dry-run` prints the constructed pgBackRest command without executing it.
- The staged restore creates the recovered PGDATA at `/var/lib/openg2p-backup-restore/pg-<timestamp>/` on the storage node, owned by `postgres`.
- pgBackRest is invoked with `--type=time --target=... --target-action=promote`; WAL replay stops at the target time and the instance is promoted to a standalone primary.
- The staged restore does not touch the live PostgreSQL instance — operators must manually perform the cutover (Option A or B).
- Option A (full replace) stops `postgresql@16-main`, moves the live datadir aside to `main.precrash` (explicitly not deleted until verified), moves the staged dir into place, and restarts the service.
- Option B (selective table restore) dumps only affected tables from the staged instance using `pg_dump` and restores them into the still-running live database.
- After a full replace cutover, the pgBackRest stanza must be re-created (`pgbackrest --stanza=openg2p stanza-create && check`) before future backups are valid.
- pgBackRest's restore is atomic at the dataset level — a mid-restore failure leaves the staged directory incomplete but leaves the live database untouched.
- Target time must be supplied in ISO-8601 format; the passphrase for the backup encryption is sourced from `backup-config.yaml` / a keystore entry `pgbackrest.pass`.
- Postgres 16 is the version in use (paths reference `/usr/lib/postgresql/16/` and `postgresql@16-main`).

## Terminology introduced

- **PITR** — Point-in-Time Recovery; restoring a database to an exact moment rather than to the latest backup.
- **staged restore** — the intermediate state where a recovered PGDATA exists on disk but the live database is not yet replaced.
- **stanza** — pgBackRest term for a named backup configuration scope; must be re-created after a full data-directory replacement.
- `--type=immediate` — pgBackRest flag to restore to the most recent backup rather than a specific time.
- `--target-action=promote` — pgBackRest flag that promotes the recovered standby to a writable primary after WAL replay reaches the target.

## Cross-references

- `openg2p-backup.sh` orchestration script (referenced but not documented here)
- `backup-config.yaml` configuration file
- pgBackRest (external tool, upstream docs at pgbackrest.org)
- OpenG2P backup/restore operations documentation (parent section)

## Notes for synthesis

- The runbook assumes a single-node PostgreSQL setup on a "storage node"; it does not address replication failover or multi-node topologies.
- The `backup-config.yaml` format and the location of `pgbackrest.pass` in the keystore are not documented in this source — a synthesis pass covering the broader backup configuration would need to cross-reference those.
- Postgres 16 is hardcoded in all paths; the runbook does not discuss version migration or multi-version coexistence.
- No mention of application-level quiescing (stopping application writes before cutover) — operators relying on Option A should be aware that the runbook only says "workloads paused or tolerant of DB outage" without prescribing how to achieve that.
