---
title: 'Operations: Day-to-day Backup Operations'
type: source
slug: source-gitbook-operations-deployment-backups-operations
sources:
  - gitbook/operations/deployment/backups/operations.md
related: []
tags:
  - backups
  - operations
  - orchestrator
  - cron
  - postgresql
  - etcd
  - rancher
  - nfs
  - restic
  - pgbackrest
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 2f9a22729e1578b2bfbd37ba7ab26aac786220e5339ce97e8f648ccf2d831236
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/backups/operations'
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/operations.md`, part of the OpenG2P operations/deployment/backups section.

## Summary

This source documents the day-to-day CLI interface of `automation/backups/openg2p-backup.sh`, the central orchestrator for OpenG2P backup operations. It describes all subcommands (`install`, `run`, `verify`, `drill`, `list`, `status`, `wal-health`, `daily-report`), each of which takes `--config backup-config.yaml` and optionally `--component <name>` to target a single backup group. The six backup groups are `pg`, `etcd`, `rancher`, `nfs`, `configs`, and `objectstore` (the last disabled by default). `install` is idempotent and bootstraps the backup host, deploys wrapper scripts, writes cron entries, and optionally applies a PrometheusRule; re-running it after config changes is the standard way to apply updates. Group toggles in `backup-config.yaml` gate which groups are active, and `run` fails gracefully per group rather than stopping all groups on a single failure.

## Key claims

- The orchestrator script is `automation/backups/openg2p-backup.sh`; every subcommand requires `--config backup-config.yaml`.
- `--component` accepts exactly one value (`all` or a single group name); passing multiple names on one line is not supported.
- `install` is idempotent and safe to re-run; re-running after pulling new orchestrator code refreshes `/opt/openg2p-backup/lib` and all wrapper scripts on the backup host.
- `install` performs a backup-host preflight (Ubuntu version, ≥4 CPU, ≥8 GB RAM, ≥64 GB root disk — hard limits; ≥1 TB repo volume — warn only); `--skip-preflight` bypasses this on known-good hosts.
- `install` deploys five wrapper scripts on the backup host: `openg2p-backup-run`, `openg2p-backup-drill`, `openg2p-backup-status`, `openg2p-backup-wal-health`, `openg2p-backup-daily-report`.
- `run` honors `PGBR_TYPE=full|diff` for PostgreSQL; the cron file passes `full` on Sundays and `diff` on other days.
- The nightly rancher backup is driven by an in-cluster `Schedule` CR, not by the cron file; `run --component rancher` creates an ad-hoc `Backup` CR, useful before upgrades but not the routine path.
- `verify` for `etcd` auto-pulls a snapshot from compute if the backup host has none; if compute also has none, it triggers an on-demand RKE2 snapshot before checking.
- `verify` for `rancher` resolves the static NFS path and checks for a non-zero `*.tar.gz` or `*.tar.gz.enc`; encrypted tarballs skip `gzip -t`.
- `wal-health` runs every 5 minutes via cron, independently of the `pg` backup group, measuring `pg_wal` size and `pg_stat_archiver`.
- `daily-report` runs automatically via cron at `0 7 * * *` (default); the laptop invocation is for smoke-testing only.
- Failure emails are sent automatically on backup/drill run failure; `daily-report` is a separate scheduled summary, not a failure alert.
- State markers under `automation/backups/.state/` (laptop) and `/var/lib/openg2p/deploy-state/` (remote) can be bypassed with `--force`.
- `objectstore` defaults to `false` when the key is absent, so existing installs are not unexpectedly affected.
- Per-group Prometheus textfile metrics are written to `$backup_repo_root/metrics/` on each run when `monitoring.enabled: true`.
- For NFS restic snapshots, `.pvc-mapping.yaml` maps UUID snapshot names to PVC identities; it must be read directly from the backup host.

## Terminology introduced

- **backup groups** — the six logical backup targets: `pg`, `etcd`, `rancher`, `nfs`, `configs`, `objectstore`; each has its own install, run, verify, and drill functions gated by a toggle in `backup-config.yaml`.
- **`openg2p-backup.sh`** — the central orchestrator script for all backup lifecycle operations.
- **`.status.json`** — JSON file on the backup host at `/var/lib/openg2p-backup/.status.json` capturing last-run and last-drill results per group; the source for `status`, `daily-report`, and Prometheus metrics.
- **`PGBR_TYPE`** — environment variable controlling pgBackRest backup type (`full` or `diff`).
- **PrometheusRule** — Kubernetes CRD applied into `cattle-monitoring-system` to expose backup health metrics; applied by `install` when `monitoring.enabled` and `monitoring.apply_prometheusrule` are true.
- **NFS sidecar / `.pvc-mapping.yaml`** — metadata file written alongside NFS restic snapshots mapping snapshot UUIDs to PVC names.
- **`wal-health` subcommand** — an independent WAL archiver health probe for PostgreSQL, separate from the `pg` backup group's run/verify cycle.

## Cross-references

- pgBackRest (PostgreSQL backup tool)
- RKE2 (etcd snapshot mechanism)
- restic (backup tool used for nfs, configs, objectstore groups)
- rancher-backup operator (chart `107.1.5+up8.1.5`)
- Prometheus / PrometheusRule CRD (monitoring integration)
- MinIO / S3 (objectstore group target)
- Drills page (`drills.md`) — weekly drill procedure
- Alerting page (`alerting.md`) — failure email and Prometheus metrics details
- Restoration page — `restore` subcommand details
- `aws-provision` script — adding a backup node post-deployment

## Notes for synthesis

- The `restore` subcommand is mentioned but not documented here; it is covered in a separate "Restoration" page.
- The `drill` subcommand body here is minimal (points to `drills.md`); a dedicated source page for that doc would carry the per-group canary restore details.
- The default cron schedule for `daily-report` (`0 7 * * *`) is stated inline; other group schedules are not enumerated here — they live in the configuration and architecture documents.
- The `--enable-secret-encryption` flag triggers a kube-apiserver restart; this is a significant side effect worth flagging in any entity or playbook page that references `install`.
