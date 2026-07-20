---
title: Postgres PITR Restoration Guide
type: source
slug: source-gitbook-operations-deployment-backups-restoration-postgres-pitr
sources:
  - gitbook/operations/deployment/backups/restoration/postgres-pitr.md
related: []
tags:
  - operations
  - backup
  - restore
  - postgresql
  - pitr
  - pgbackrest
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: e64ce5a8e357e1a7a34ff626a48d47670283c3dda1a0eb50832c6520b6ea07e1
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/backups/restoration/postgres-pitr
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/restoration/postgres-pitr.md`, part of the OpenG2P operations/deployment/backups documentation set.

## Summary

This source is a step-by-step operator runbook for restoring a PostgreSQL database to a specific point in time using pgBackRest. It covers a four-phase procedure: dry-run to validate the target, staged restore into an isolated directory, inspection of the staged data on a temporary Postgres instance, and a destructive cutover replacing the live data directory. Two cutover options are documented: a full replacement (simpler, more downtime) and a selective table restore (less downtime, more skill required). The runbook applies to Ubuntu-packaged Postgres 16 and assumes pgBackRest is already configured with a stanza named `openg2p`.

## Key claims

- The `openg2p-backup.sh restore` script wraps pgBackRest; it accepts `--component pg`, `--point-in-time`, and `--dry-run` flags.
- Staged restores land in `/var/lib/openg2p-backup-restore/pg-<timestamp>/` on the storage node, owned by `postgres`.
- The staged restore uses `pgbackrest --type=time --target=... --target-action=promote` and replays WAL up to the target time.
- The staged restore does **not** touch the live Postgres instance; it creates a valid, standalone `PGDATA` for inspection.
- On Ubuntu packaging, Postgres cluster config lives under `/etc/postgresql/…`, not inside `PGDATA`, so a temporary instance against the staged directory requires a minimal `postgresql.conf` injected into the staged dir.
- Full cutover (Option A) stops `postgresql@16-main`, moves the live `main` datadir aside (not deleted), moves the staged dir into place, then starts the service and re-creates the pgBackRest stanza with `stanza-create` and `check`.
- The live precrash datadir (`main.precrash`) should be kept until at least one successful subsequent backup confirms the new primary is healthy, then can be removed.
- Selective table restore (Option B) starts the staged instance on port 55432, uses `pg_dump`/`pg_restore` to move only affected tables, and avoids a full cutover.
- pgBackRest's restore is atomic at the dataset level: a mid-restore failure leaves the staged directory incomplete but leaves the live Postgres untouched.
- pgBackRest path-mismatch warnings (`[032]`) during archive recovery are described as typically noisy but harmless if recovery completes.

## Terminology introduced

- **PITR** — Point-In-Time Recovery; rolling the database back to a specific ISO-8601 timestamp using WAL replay.
- **staged restore** — restoring into an isolated directory separate from the live data directory so the result can be inspected before cutover.
- **`openg2p-backup.sh`** — the OpenG2P backup orchestrator script wrapping pgBackRest commands.
- **stanza** — pgBackRest's named configuration unit for a Postgres cluster; the OpenG2P stanza is named `openg2p`.
- **`--target-action=promote`** — pgBackRest flag that promotes the restored standby to primary after WAL replay reaches the target time.

## Cross-references

- pgBackRest (external tool, not an OpenG2P module)
- OpenG2P deployment backup infrastructure (the broader backup/restore subsystem this runbook belongs to)
- Ubuntu Postgres 16 packaging conventions

## Notes for synthesis

- The runbook assumes the backup infrastructure (`openg2p-backup.sh`, pgBackRest stanza `openg2p`) is already set up — no reference to how it is configured or where `backup-config.yaml` is maintained. A synthesis pass covering the broader backup subsystem should cross-link to the stanza configuration source.
- No mention of which OpenG2P services write to Postgres or how they handle the maintenance window during cutover — the entity pages for service components should note the dependency.
- The passphrase reference (`pgbackrest.pass` from "your keystore") is vague; no link to how the keystore is provisioned.
- Port 55432 for the temporary inspection instance is hardcoded in the runbook; operators should ensure no other service is bound to that port.
