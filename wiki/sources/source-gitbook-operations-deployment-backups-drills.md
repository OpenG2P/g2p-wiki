---
title: Backup Drills — Weekly Automated Verify and Restore
type: source
slug: source-gitbook-operations-deployment-backups-drills
sources:
  - gitbook/operations/deployment/backups/drills.md
related:
  - entity-openg2p-deployment
tags:
  - backup
  - disaster-recovery
  - drills
  - operations
  - postgres
  - etcd
  - nfs
  - restic
  - pgbackrest
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: b7fdb3451f333fac585ad761e8ef0ca65733323ea7056b720541083173f3c381
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/backups/drills'
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/drills.md`, documenting the OpenG2P backup orchestrator's `drill` subcommand and weekly automated backup verification process.

## Summary

The OpenG2P backup system includes a `drill` subcommand that runs weekly (Sunday 05:00 by default) to verify and dry-run-restore every enabled backup group. Each component group (pg, etcd, rancher, nfs, configs) has its own drill steps — ranging from pgBackRest verify plus canary-table checks for Postgres, to `restic check --read-data-subset=5%` plus canary-file restore for NFS and configs. Results are aggregated into a JSON status file at `/var/lib/openg2p-backup/.status.json` on the backup host. Drills restore into temporary directories and do not modify production data. They do not cover full cluster rebuild, network DR simulation, cross-version restores, or encryption key rotation — those require separate quarterly rehearsals.

## Key claims

- The `drill` subcommand is the mechanism for automated backup verification; cron schedules it for Sunday 05:00 by default.
- Each backup group has distinct drill steps: pg uses pgBackRest verify + optional canary table check on port 55432; etcd uses `etcdutl snapshot status`; rancher uses kubectl + SSH + `gzip -t`; nfs and configs both use `restic check --read-data-subset=5%` plus canary-file restore.
- `--read-data-subset=5%` re-reads 5% of actual blob bytes, providing statistical confidence against bit-rot while keeping runtime short (5–15 minutes total).
- Drill results are written to `/var/lib/openg2p-backup/.status.json`; the `status` subcommand reads and tabulates this file.
- Possible drill result values are `ok`, `fail`, `disabled`, and `-` (never run).
- A failed drill does NOT roll back the broken backup; the last successfully verified backup remains the recovery point.
- Drill cadence is configurable via `schedules.drill` in `backup-config.yaml`; re-running `install` updates the cron file.
- Drills explicitly do not cover: network DR, cross-version restore, full cluster rebuild, and encryption key rotation.
- Quarterly full DR rehearsal procedure involves provisioning a fresh sandbox VPC, running provisioning scripts, then following the Full rebuild runbook end-to-end.
- Common `pg fail` cause: pgBackRest stanza dropped (e.g., PG reinstalled) or `archive_command` not set.
- Common `nfs fail` cause: NFS export not mounted read-only on backup host or recent restic snapshots absent.

## Terminology introduced

- **drill** — the `openg2p-backup.sh` subcommand that runs verify + dry-run-restore for all enabled backup groups.
- **canary table** — a Postgres table configured via `pg.canary_table`; queried during drill to confirm a restored database is queryable.
- **canary file** — `.pvc-mapping.yaml`; the specific file restored from the NFS restic repo during drills to confirm recoverability.
- **`--read-data-subset=5%`** — restic flag that re-reads 5% of actual blob bytes to detect bit-rot without full repo verification.
- **status file** — `/var/lib/openg2p-backup/.status.json`; aggregated per-component drill and backup run results on the backup host.
- **Full DR rehearsal** — quarterly manual exercise of the full cluster rebuild runbook in a sandbox VPC.

## Cross-references

- Postgres PITR restoration runbook (referenced as `restoration/postgres-pitr.md`)
- Full rebuild runbook (referenced as `restoration/full-rebuild.md`)
- OpenG2P backup orchestrator (`openg2p-backup.sh`) and its `backup-config.yaml`
- pgBackRest (used for Postgres backup and verify)
- restic (used for NFS and configs backup groups)
- RKE2 / rancher-backup operator
- `openg2p-aws-provision.sh` and `openg2p-prod.sh` provisioning scripts

## Notes for synthesis

- The drill documentation assumes the backup orchestrator (`openg2p-backup.sh`) is already installed and configured; there is no cross-reference to where that orchestrator is defined or how it is installed — the entity synthesis pass should locate the orchestrator source or configuration documentation.
- The rancher group drill cannot verify tarball contents when `encryptionConfigSecretName` is set, which is a known gap in drill coverage for encrypted rancher backups.
- The quarterly full DR rehearsal procedure is described briefly here but defers to `restoration/full-rebuild.md`; that runbook should be ingested and cross-referenced.
