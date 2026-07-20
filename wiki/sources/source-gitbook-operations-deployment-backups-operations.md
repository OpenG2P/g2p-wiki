---
title: 'Backup Operations: Day-to-Day Subcommands and Group Toggles'
type: source
slug: source-gitbook-operations-deployment-backups-operations
sources:
  - gitbook/operations/deployment/backups/operations.md
related: []
tags:
  - backup
  - operations
  - deployment
  - postgres
  - etcd
  - rancher
  - nfs
  - restic
  - pgbackrest
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 7d8e377666b611150762d54e41168b14a8da9ef7fff920a0d6668b2730fec535
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/backups/operations'
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/operations.md`, part of the OpenG2P operations/deployment/backups section.

## Summary

This page documents the day-to-day operational interface for the OpenG2P backup system, centred on the orchestrator script `automation/backups/openg2p-backup.sh`. It describes nine subcommands (`install`, `run`, `verify`, `drill`, `list`, `status`, `wal-health`, `daily-report`, `help`) that all accept `--config backup-config.yaml` and most accept `--component` to target a single backup group. Six backup groups are defined (`pg`, `etcd`, `rancher`, `nfs`, `configs`, `objectstore`), each with distinct tooling and cadence; group membership is toggled in `backup-config.yaml` and applied by re-running `install`. The `install` subcommand performs an ordered, idempotent bootstrap — SSH probes, preflight checks, passphrase resolution, host bootstrap, per-group provisioning, SMTP setup, PrometheusRule application, and cron deployment. Status and alerting are driven by a `.status.json` file on the backup host, Prometheus textfile metrics, and optional SMTP email.

## Key claims

- The orchestrator is `automation/backups/openg2p-backup.sh`; every subcommand takes `--config backup-config.yaml`.
- `--component` accepts exactly one group name or `all`; multiple group names on one line are not supported.
- `install` is idempotent and safe to re-run; `--force` overrides state markers under `automation/backups/.state/` (laptop) and `/var/lib/openg2p/deploy-state/` (remote).
- Backup-host preflight enforces hard limits (≥4 CPU, ≥8 GB RAM, ≥64 GB root disk) and a warn-only limit (≥1 TB repo data volume); skip with `--skip-preflight`.
- Passphrases are read from `*_passphrase_file` keystore entries; missing passphrases are auto-generated with a banner reminder to move them into the keystore.
- `pg` group uses pgBackRest with `PGBR_TYPE=full|diff`; cron passes `full` on Sundays and `diff` other days.
- `rancher` backup cadence is driven by an in-cluster `Schedule` CR (Rancher Backup Operator chart `107.1.5+up8.1.5`); `run --component rancher` from the laptop creates an ad-hoc `Backup` CR, not the routine backup.
- `verify` performs integrity checks without restoring data; etcd verify falls back to RKE2-bundled tools when the distro `etcd-client` cannot read RKE2 snapshot format.
- `nfs` and `configs` verify use `restic check --read-data-subset=5%`; `objectstore` uses 1%.
- `wal-health` runs independently every 5 minutes via cron and measures `pg_wal` size and `pg_stat_archiver` against `monitoring.wal.*` thresholds.
- `daily-report` emails operators a `.status.json` summary at `0 7 * * *` by default; failure emails are sent automatically on backup/drill failure without invoking `daily-report`.
- `objectstore` group defaults to disabled (`false`) when the key is absent to avoid surprising existing installs.
- NFS PVC-to-UUID mapping is stored in `/var/lib/openg2p-backup/nfs/.pvc-mapping.yaml` on the backup host.
- After pulling new orchestrator code, `install` must be re-run to refresh `/opt/openg2p-backup/lib` and the wrapper scripts.
- The recommended provisioning order is to have the backup node in place before go-live; if added later, `openg2p-aws-provision.sh` is idempotent for RP/compute/storage nodes.

## Terminology introduced

- **openg2p-backup.sh** — the primary orchestrator script for all backup operations.
- **backup group** — a named unit of backup scope: `pg`, `etcd`, `rancher`, `nfs`, `configs`, `objectstore`.
- **stanza-create** — pgBackRest operation executed during `pg` group install to initialise the backup repository.
- **drill** — weekly backup exercise combining verify and dry-run-restore for each group.
- **wal-health** — independent subcommand and cron job that probes PostgreSQL WAL archiving health separately from backup run health.
- **daily-report** — subcommand and cron job that emails a `.status.json` summary to operators.
- **ResourceSet** — Rancher Backup Operator CRD defining what cluster resources to include in a backup.
- **Schedule CR** — in-cluster Kubernetes custom resource (Rancher Backup Operator) that drives the nightly rancher backup cadence.
- **pvc-mapping.yaml** — sidecar file on the backup host mapping restic snapshot UUIDs to Kubernetes PVC names for NFS backups.
- **PrometheusRule** — Kubernetes CRD applied into `cattle-monitoring-system` to register backup alerting rules.

## Cross-references

- pgBackRest (PostgreSQL backup tool used for the `pg` group)
- restic (backup tool used for `nfs`, `configs`, and `objectstore` groups)
- rclone (used alongside restic for the `objectstore` group targeting MinIO/S3)
- RKE2 (Kubernetes distribution whose `etcd` snapshots and bundled tools are referenced)
- Rancher Backup Operator (chart `107.1.5+up8.1.5`, drives `rancher` group)
- MinIO / S3 (object storage targets for the optional `objectstore` group)
- Prometheus / Prometheus textfile collector (metrics backend for backup monitoring)
- `cattle-monitoring-system` namespace (where PrometheusRule is applied)
- Restoration page (cross-referenced for the `restore` subcommand)
- Drills page (cross-referenced for the `drill` subcommand)
- Alerting page (cross-referenced for failure emails and Prometheus metrics)
- `automation/production/aws/openg2p-aws-provision.sh` (used to add the backup node post-deployment)

## Notes for synthesis

- The `rancher` group's split between in-cluster `Schedule` CR (routine cadence) and `run --component rancher` (ad-hoc only) is an important operational distinction that could easily be misread as a single unified flow — synthesis should carry this nuance into any entity or flow page covering backup.
- The `objectstore` group's default-off behaviour is an intentional backwards-compatibility decision; worth noting in any entity page covering the backup system to avoid operators being surprised.
- The page references three companion pages (Drills, Restoration, Alerting) that likely contain load-bearing operational detail not present here; those pages should be ingested and cross-linked.
- Preflight hard limits (CPU, RAM, disk) are specific enough to be operationally significant but are not repeated elsewhere in visible sources — flag for the entity page on the backup system.
