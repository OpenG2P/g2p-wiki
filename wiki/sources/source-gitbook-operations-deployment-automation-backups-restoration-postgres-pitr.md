---
title: 'Postgres PITR: Point-in-Time Recovery via pgBackRest'
type: source
slug: >-
  source-gitbook-operations-deployment-automation-backups-restoration-postgres-pitr
sources:
  - >-
    gitbook/operations/deployment/automation/backups/restoration/postgres-pitr.md
related: []
tags:
  - postgres
  - backup
  - restore
  - pitr
  - pgbackrest
  - operations
  - deployment
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: da792f439db4b71f6bf9d4e299a6ff5b97c1d81c6b8f041db485ddd0b1d0b112
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/automation/backups/restoration/postgres-pitr
---
## Origin

GitBook page at `gitbook/operations/deployment/automation/backups/restoration/postgres-pitr.md`, part of the OpenG2P operations/deployment/automation/backups documentation.

## Summary

This source documents the step-by-step procedure for restoring a PostgreSQL database to a specific point in time using pgBackRest within an OpenG2P deployment. It covers a four-stage workflow: dry-run validation, staged restore to an isolated data directory, verification against a temporary Postgres instance on a non-standard port, and final cutover to replace the live database. Two cutover strategies are offered — a full datadir replacement (simpler, more downtime) and a selective table restore (less downtime, requires more operator skill). The guide also addresses recovery from a failed mid-way restore and links to upstream pgBackRest documentation.

## Key claims

- Target time must be supplied in ISO-8601 format (e.g., `'2026-04-26 14:00:00 IST'`) and the operator must know the time zone.
- The `openg2p-backup.sh restore` script accepts `--component pg`, `--point-in-time`, and `--dry-run` flags; `--dry-run` prints the pgBackRest command without executing it.
- The staged restore creates `/var/lib/openg2p-backup-restore/pg-<timestamp>/` on the storage node, owned by `postgres`, and runs `pgbackrest --type=time --target=... --target-action=promote`.
- The staged restore does not touch the live Postgres instance; it produces a complete, valid `PGDATA` at the target time that can be inspected on port 55432.
- Option A (full replace) requires stopping `postgresql@16-main`, moving the live datadir aside (not deleting it), moving the staged dir into place, and re-creating the pgBackRest stanza after recovery.
- After a full replace, the pre-crash datadir (`main.precrash`) should be retained until at least one successful subsequent backup confirms the restored instance is healthy.
- Option B (selective table restore) uses `pg_dump` from the staged instance and `pg_restore` into the live database, suitable when only one or two tables are affected.
- pgBackRest's restore is atomic at the dataset level: a mid-way failure leaves the live PG untouched and the staged directory incomplete; the operator re-runs after fixing the root cause.
- The pgBackRest stanza name in use is `openg2p`; verification commands are `stanza-create` then `check`.
- PostgreSQL version referenced is 16; binaries are at `/usr/lib/postgresql/16/bin/`.

## Terminology introduced

- **PITR (Point-in-Time Recovery)** — restoring a database to a precise historical moment by replaying WAL records up to a target timestamp.
- **Staged restore** — restoring to an isolated data directory rather than replacing the live instance immediately, enabling verification before cutover.
- **pgBackRest stanza** — a named pgBackRest configuration unit (here `openg2p`) that must be re-created after a full datadir replacement.
- `--type=immediate` — pgBackRest flag to restore to the latest available backup rather than a specific time.
- `--target-action=promote` — pgBackRest flag that promotes the standby to primary after WAL replay reaches the target.
- `openg2p-backup.sh` — the OpenG2P backup orchestration script that wraps pgBackRest commands.

## Cross-references

- pgBackRest (external backup tool used for WAL archiving and restore)
- OpenG2P backup orchestration script (`openg2p-backup.sh`) and its configuration (`backup-config.yaml`)
- PostgreSQL 16
- OpenG2P deployment automation (broader context this guide belongs to)

## Notes for synthesis

- The source assumes a single storage node topology where both pgBackRest and the Postgres data directory reside; multi-node or cloud-object-store configurations are not addressed.
- `pgbackrest.pass` passphrase management and keystore integration are mentioned as prerequisites but not documented in this page; a gap exists for how operators obtain or rotate this credential.
- The guide references `postgresql@16-main` as the systemd service name, implying a Debian/Ubuntu packaging convention; this may not apply to all OpenG2P deployment targets.
- No mention of how WAL archiving is configured or verified before a restore is needed — that prerequisite is assumed but not cross-linked.
