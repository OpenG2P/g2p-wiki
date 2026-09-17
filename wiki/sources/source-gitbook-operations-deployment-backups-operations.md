---
title: 'Operations: Day-to-Day Backup Operations'
type: source
slug: source-gitbook-operations-deployment-backups-operations
sources:
  - gitbook/operations/deployment/backups/operations.md
related: []
tags:
  - backups
  - operations
  - automation
  - postgresql
  - etcd
  - rancher
  - nfs
  - restic
  - pgbackrest
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: 055a5356ca2eab2c79cc6da6ad7913b45d94d63eeb9b8c6ca62ce2e6634345da
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/backups/operations'
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/operations.md`, covering day-to-day invocation of the `openg2p-backup.sh` orchestrator script.

## Summary

The backup orchestrator is `automation/backups/openg2p-backup.sh`, driven by `--config backup-config.yaml` and an optional `--component` flag that targets one of six backup groups: `pg`, `etcd`, `rancher`, `nfs`, `configs`, or `objectstore`. The script exposes nine subcommands spanning bootstrap (`install`), execution (`run`), integrity checking (`verify`), weekly drills (`drill`), inventory (`list`), status reporting (`status`), WAL health probing (`wal-health`), and daily email reporting (`daily-report`). The `install` subcommand is idempotent and covers SSH trust setup, preflight hardware checks, per-group tool installation, cron deployment, and optional PrometheusRule application. Backup groups are toggled in `backup-config.yaml`; re-running `install` applies changes. Logs are split across the laptop orchestrator, the backup host's system log, and Prometheus textfile gauges.

## Key claims

- The orchestrator script is `automation/backups/openg2p-backup.sh`; all subcommands take `--config backup-config.yaml`.
- `--component` accepts exactly one group name or `all`; passing multiple names on one line is not supported.
- `install` performs SSH probes, backup-host preflight (CPU ≥4, RAM ≥8 GB, root disk ≥64 GB hard limits; repo data volume ≥1 TB warn-only), passphrase resolution, apt bootstrap, per-group install, SMTP install, PrometheusRule application, and cron deployment.
- `install` is idempotent; `--force` overrides state markers; `--skip-preflight` skips hardware checks on known-good hosts.
- Per-group install can be scoped with `--component <name>` to avoid side effects (e.g., `etcd_install` restarts `rke2-server`; scoping to `rancher` avoids that).
- PostgreSQL backups use pgBackRest; cron passes `PGBR_TYPE=full` on Sundays and `diff` on other days.
- Rancher backups are driven by an in-cluster `Schedule` CR, not the backup-host cron; `run --component rancher` creates an ad-hoc `Backup` CR.
- `run` attempts all enabled groups regardless of individual group failures; per-group results surface in the status file.
- `run --component nfs` re-asserts NFS exports and ufw rules before mounting to prevent `mount.nfs: Connection timed out` after storage rebuilds.
- `verify` performs cheap integrity checks (no restore); etcd verify auto-pulls from compute if the backup host has no snapshots, and falls back to RKE2-bundled etcdutl if the distro client cannot read the snapshot format.
- `verify --component rancher` resolves the static NFS path and checks for a non-zero latest tarball; encrypted tarballs skip `gzip -t`.
- `wal-health` runs every 5 minutes via cron, independent of pg backup runs, and checks `pg_wal` size and `pg_stat_archiver`.
- `daily-report` emails a `.status.json` summary; failure mails are sent automatically on run/drill failure without invoking `daily-report`.
- Wrapper binaries installed on the backup host: `openg2p-backup-run`, `openg2p-backup-drill`, `openg2p-backup-status`, `openg2p-backup-wal-health`, `openg2p-backup-daily-report`.
- `objectstore` group (rclone + restic for MinIO/S3) defaults to off; absent key also disables it to avoid surprising existing installs.
- State markers: laptop side under `automation/backups/.state/`; remote side under `/var/lib/openg2p/deploy-state/`.
- The rancher-backup chart default is `110.0.1+up11.0.2` (Rancher 2.15.1 / RKE2 v1.35.8+rke2r1); older `107.x` pins may cause `BackoffLimitExceeded` on the `patch-sa` post-upgrade Job — install handles this by deleting stuck Jobs and retrying with `--no-hooks`.
- Log locations: laptop orchestrator logs at `automation/backups/logs/openg2p-backup-<timestamp>.log`; backup-host logs at `/var/log/openg2p-backup.log` and `/var/log/openg2p-backup-wal.log`; Prometheus textfile gauges at `/var/lib/openg2p-backup/metrics/*.prom`; status JSON at `/var/lib/openg2p-backup/.status.json`.

## Terminology introduced

- **openg2p-backup.sh** — the primary backup orchestrator script under `automation/backups/`.
- **backup group** — one of `pg`, `etcd`, `rancher`, `nfs`, `configs`, `objectstore`; toggled in `backup-config.yaml`.
- **drill** — weekly subcommand that runs verify + canary restore + teardown for each group and writes results to `.status.json`.
- **wal-health** — independent subcommand (and cron wrapper) that probes PostgreSQL WAL archiver health separately from backup runs.
- **daily-report** — subcommand (and cron wrapper) that emails operators a `.status.json` summary.
- **stanza-create** — pgBackRest operation run during `pg` group install to initialise the backup repository.
- **pvc-mapping.yaml** — sidecar file on the backup host mapping restic snapshot UUIDs to Kubernetes PVC names for NFS backups.
- **openg2p-resource-set** — custom Rancher ResourceSet CR re-applied on each ad-hoc rancher backup run, as it may be wiped during `rancher-backup-crd` upgrades.

## Cross-references

- pgBackRest (PostgreSQL backup tool)
- restic (used for NFS, configs, and objectstore groups)
- rclone (used alongside restic for the objectstore group)
- RKE2 etcd snapshot mechanism
- rancher-backup operator and its Helm chart
- Prometheus / PrometheusRule CRD in `cattle-monitoring-system`
- MinIO / S3-compatible object storage
- Drills page (`drills.md` in the same GitBook section)
- Alerting page (`alerting.md` in the same GitBook section)
- Restoration page (`restore` subcommand, separate GitBook page)
- `automation/production/aws/openg2p-aws-provision.sh` (for adding the backup node post-deployment)

## Notes for synthesis

- The source documents a single-component flag limitation (`--component` takes one value only) that operators may overlook — worth surfacing in an entity or playbook page as a gotcha.
- The rancher group's deviation from cron-driven execution (in-cluster `Schedule` CR instead) is a non-obvious design distinction that could confuse operators expecting uniform behaviour across groups.
- The `objectstore` group's default-off behaviour when the key is absent is an implicit contract worth calling out in any configuration guide.
- Version pin `110.0.1+up11.0.2` for rancher-backup chart is load-bearing; a synthesis pass building an entity page for the backup system should flag this as a version dependency with known failure modes on older pins.
