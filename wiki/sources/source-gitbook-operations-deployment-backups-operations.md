---
title: Backup Operations — Day-to-day Usage
type: source
slug: source-gitbook-operations-deployment-backups-operations
sources:
  - gitbook/operations/deployment/backups/operations.md
related: []
tags:
  - backups
  - operations
  - deployment
  - postgresql
  - etcd
  - rancher
  - nfs
  - restic
  - pgbackrest
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: bc2b03033dd30ec20bd5780e4feca68f503e9b4e611967a3edcb5a95333490cc
source_urls:
  - >-
    https://docs.openg2p.org/operations/deployment/infrastructure-setup/backups/operations
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/operations.md` — part of the OpenG2P deployment operations documentation covering day-to-day backup operations.

## Summary

This page documents the [`openg2p-backup.sh`](https://github.com/OpenG2P/openg2p-deployment/blob/main/automation/backups/openg2p-backup.sh) orchestrator script located at [`automation/backups/openg2p-backup.sh`](https://github.com/OpenG2P/openg2p-deployment/blob/main/automation/backups/openg2p-backup.sh) in the `openg2p-deployment` repository. It covers all subcommands (`install`, `run`, `verify`, `drill`, `list`, `status`, `wal-health`, `daily-report`) along with the `--config` and `--component` flags. Backup groups (`pg`, `etcd`, `rancher`, `nfs`, `configs`, `objectstore`) can be individually targeted or toggled. The install subcommand is idempotent and bootstraps per-group tooling, cron schedules, Prometheus metrics, and optional SMTP alerting. Failures across groups are independent — one group's failure does not abort others, and results accumulate in `/var/lib/openg2p-backup/.status.json`.

## Key claims

- The orchestrator script is [`automation/backups/openg2p-backup.sh`](https://github.com/OpenG2P/openg2p-deployment/blob/main/automation/backups/openg2p-backup.sh); every subcommand takes `--config backup-config.yaml` and most accept `--component <name>`.
- Valid component names are: `all`, `pg`, `etcd`, `rancher`, `nfs`, `configs`, `objectstore`.
- `install` is idempotent; it bootstraps SSH keys, apt packages, wrapper scripts under `/usr/local/bin/`, cron at `/etc/cron.d/openg2p-backup`, and optional PrometheusRule in `cattle-monitoring-system`.
- Backup-host preflight checks enforce hard limits: CPU ≥4, RAM ≥8 GB, root disk ≥64 GB; repo data volume ≥1 TB is warn-only. Skip with `--skip-preflight`.
- `run --component rancher` creates an ad-hoc Kubernetes `Backup` CR rather than relying on the in-cluster `Schedule` CR that drives the routine nightly rancher backup.
- `verify` performs no restore; each group has a distinct verify command (pgbackrest verify, etcdctl/etcdutl snapshot status, restic check with subset reads, NFS tarball presence check).
- Rancher verify skips `gzip -t` on encrypted tarballs (`.tar.gz.enc`) because they are ciphertext.
- `wal-health` is independent of `pg` group runs; cron invokes it every 5 minutes via `openg2p-backup-wal-health`.
- `daily-report` auto-runs at 07:00 daily via cron after `install`; the laptop command is for smoke-testing only.
- State markers live under `automation/backups/.state/` (laptop) and `/var/lib/openg2p/deploy-state/` (remote); `--force` bypasses them.
- `objectstore` group is opt-in and defaults to `false`; it uses rclone + restic for MinIO/S3.
- PG cron passes `PGBR_TYPE=full` on Sundays and `PGBR_TYPE=diff` on other days.
- Prometheus textfile metrics are written to `$backup_repo_root/metrics/*.prom` on the backup host.
- NFS `.pvc-mapping.yaml` sidecar file maps restic snapshot UUIDs back to PVC names.
- The recommended Rancher backup chart version is `110.0.1+up11.0.2` (matches Rancher 2.15.1 / RKE2 v1.35.8+rke2r1); older `107.x` pins often cause `BackoffLimitExceeded` on the `patch-sa` post-upgrade Job.
- Re-running `install` after pulling new orchestrator code is required to refresh `/opt/openg2p-backup/lib` and wrapper scripts.

## Terminology introduced

- **openg2p-backup.sh** — the central orchestrator shell script for all backup operations.
- **backup group** — a named category of resources to back up (`pg`, `etcd`, `rancher`, `nfs`, `configs`, `objectstore`), each with its own install, run, and verify logic.
- **drill** — weekly verify + canary restore + teardown cycle, distinct from the nightly `run`.
- **wal-health** — independent probe for PostgreSQL WAL size and `pg_stat_archiver` health, separate from full PG backup runs.
- **daily-report** — cron-driven email summary of `.status.json` sent to operators each morning.
- **stanza** — pgBackRest term for a named PostgreSQL cluster configuration; `stanza-create` is part of `pg` group install.
- **openg2p-resource-set** — custom Rancher ResourceSet CR re-applied on each ad-hoc rancher backup run to guard against wipes during `rancher-backup-crd` upgrades.
- **pvc-mapping.yaml** — sidecar file written by the NFS backup that maps restic snapshot UUIDs to PVC names.

## Cross-references

- Drills page (`drills.md`) — referenced for detailed drill behaviour.
- Restoration page — referenced for `restore` subcommand details.
- Alerting page (`alerting.md`) — referenced for failure email and Prometheus alerting configuration.
- `backup-config.yaml` — central configuration file consumed by all subcommands.
- `manifests/prometheusrule-backup.yaml.template` — PrometheusRule manifest applied during install.
- `automation/production/aws/openg2p-aws-provision.sh` — used to add the backup node to an existing AWS deployment.
- pgBackRest — PostgreSQL backup tool used for the `pg` group.
- restic — backup tool used for `nfs`, `configs`, and `objectstore` groups.
- rclone — used alongside restic for the `objectstore` group.
- rancher-backup operator (Helm chart) — used for the `rancher` group.
- Prometheus / cattle-monitoring-system — monitoring integration for backup metrics and alerting rules.

## Notes for synthesis

- The `restore` subcommand is documented separately on a Restoration page not included in this source; entity pages covering backup should reference that page.
- The `drill` subcommand details are deferred to `drills.md`; this source only describes its invocation signature and that it writes to `.status.json`.
- The etcd verify logic has a notable complexity: it auto-pulls from compute if the backup host has no snapshots, and falls back to RKE2-bundled etcd tools if the distro `etcd-client` cannot read RKE2 snapshot format — this is a potential operational gotcha worth flagging in entity or playbook pages.
- The rancher group being driven by an in-cluster `Schedule` CR rather than the backup-host cron is a non-obvious distinction that is easy to misunderstand when reading the status output.
