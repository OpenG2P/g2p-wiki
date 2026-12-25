---
title: Backup Configuration Reference (backup-config.yaml)
type: source
slug: source-gitbook-operations-deployment-backups-configuration
sources:
  - gitbook/operations/deployment/backups/configuration.md
related: []
tags:
  - backup
  - configuration
  - deployment
  - operations
  - restic
  - pgbackrest
  - rancher
  - etcd
  - nfs
  - objectstore
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: 2115a12587b38d9fe4e19c15510591171398024798d04a591bbb892f4cd756ab
source_urls:
  - >-
    https://docs.openg2p.org/operations/deployment/infrastructure-setup/backups/configuration
---
## Origin

GitBook documentation page at `gitbook/operations/deployment/backups/configuration.md`, serving as a reference for `backup-config.yaml` — the operator preferences file read by the OpenG2P backup orchestrator (`openg2p-backup.sh`). The example schema lives at [`automation/backups/backup-config.example.yaml`](https://github.com/OpenG2P/openg2p-deployment/blob/main/automation/backups/backup-config.example.yaml) in the `openg2p-deployment` repository.

## Summary

The OpenG2P backup orchestrator reads two YAML files: `backup-config.yaml` (operator preferences) and a cluster `prod-config.yaml` (SSH details for the three production nodes). The configuration controls six independently toggleable backup groups (pg, etcd, rancher, nfs, configs, objectstore), passphrase/key file locations for encryption at rest, retention counts for each tool, cron schedules written to `/etc/cron.d/openg2p-backup` on the backup host, tool version pins, Prometheus monitoring integration, SMTP alerting, and an optional MinIO/S3 object-store backup path via rclone + restic. Defaults are designed for roughly six months of granular history, staggered schedules to avoid I/O contention, and opt-in behaviour for the objectstore group and etcd encryption-at-rest.

## Key claims

- The orchestrator writes all restic repos into `backup_repo_root` (default `/var/lib/openg2p-backup`), which matches the cloud-init mount point of a dedicated EBS data volume on AWS.
- Passphrase files are auto-generated and written back if missing at install time; operators must then move them into a p12 keystore — the automation prints a reminder.
- The `objectstore` group defaults to `false` (unlike other groups which default to on); enabling it requires rclone credentials and a restic password file to be in place first.
- Retention defaults: 4 pg full backups (~4 weeks), 7 pg differentials, 30-day WAL archive (PITR window), 28 etcd snapshots (~7 days at 6-hourly), 14 rancher tarballs, restic 7 daily / 4 weekly / 6 monthly.
- The `schedules.rancher` cron value is **informational only** — nightly Rancher backups are driven by an in-cluster `Schedule` CR (`manifests/rancher-backup-schedule.yaml`), not the cron entry on the backup host.
- Rancher backup tarballs are stored on a **static NFS PV** (`openg2p-rancher-backup-store`) to avoid Helm upgrade provisioning fresh empty volumes and stranding prior backups.
- The rancher-backup operator stores to a PVC at `/var/lib/backups`; `storageLocation` on `Backup`/`Restore` CRs must not be set for PVC storage (only S3 supports explicit `storageLocation`).
- Etcd encryption-at-rest is disabled by default; enabling it requires passing `--enable-secret-encryption` at the CLI during a maintenance window — flipping the config key alone does **not** activate it.
- The `rancher_backup_chart` version is a Helm chart version (e.g. `110.0.1+up11.0.2`), not the operator app version; `110.x` matches Rancher 2.15 / RKE2 1.35.
- Monitoring writes Prometheus textfile metrics to `$backup_repo_root/metrics/` after each run; the `PrometheusRule` template is applied into `cattle-monitoring-system` namespace and install continues with a warning if the CRD or namespace is missing.
- An optional `canary_table` for PostgreSQL causes the weekly drill to run a `SELECT count(*)` against the temporarily-restored database to confirm application-readability beyond byte-level integrity.
- The bash YAML parser used by the orchestrator does not natively handle nested arrays; NFS multiple paths must use flat keys (`nfs.path1`, `nfs.path2`, etc.).
- After a Rancher or BRO chart upgrade, `install --component rancher --force` must be re-run to refresh CRDs, re-apply the ResourceSet and Schedule, and tolerate a failed `rancher-backup-patch-sa` hook.
- The `ResourceSet` manifest ([`manifests/rancher-backup-resourceset.yaml`](https://github.com/OpenG2P/openg2p-deployment/blob/main/automation/backups/manifests/rancher-backup-resourceset.yaml)) must be edited directly to change what Rancher captures; `install` validates each `apiVersion` entry against `kubectl api-resources` and warns on unknown API groups without failing.
- System logs are excluded from NFS backups by default because OpenSearch already retains them.

## Terminology introduced

- **backup-config.yaml** — operator preferences file read by `openg2p-backup.sh`; distinct from `prod-config.yaml` (SSH/cluster topology).
- **backup_repo_root** — filesystem root on the backup host where all restic and pgbackrest repos live; default `/var/lib/openg2p-backup`.
- **groups** — independently toggleable backup targets: `pg`, `etcd`, `rancher`, `nfs`, `configs`, `objectstore`.
- **stanza_name** — pgbackrest term for a named PostgreSQL backup configuration set; default `openg2p`.
- **canary_table** — optional PostgreSQL table name used in drill runs to validate application-readable restores beyond byte integrity.
- **archive_timeout_seconds** — PostgreSQL WAL switch force interval; bounds the RPO (Recovery Point Objective).
- **ResourceSet CR** — Rancher Backup Operator custom resource defining which Kubernetes resources to include in a cluster backup.
- **Schedule CR** — Rancher Backup Operator custom resource defining the backup schedule; drives nightly Rancher backups independently of the host cron.
- **static NFS PV** — a manually created `PersistentVolume` with a fixed NFS path, used to prevent Helm upgrades from provisioning fresh empty volumes for rancher-backup storage.
- **openg2p-rancher-backup-store** — the name of the static PV created by the install step for Rancher backup storage.
- **rclone remote** — the `[section]` name in `rclone.conf` identifying the MinIO or S3 target for objectstore backups.
- **pushgateway_url** — optional Prometheus Pushgateway endpoint for backup hosts that cannot be scraped directly by node_exporter.
- **smtp_env_file** — path to a shell-env file containing SMTP credentials used by the daily report and failure notifications.
- **drill** — backup orchestrator subcommand that performs a test restore and optionally runs a canary query; runs weekly by default and does not modify retention.

## Cross-references

- `openg2p-deployment` repository (GitHub `OpenG2P/openg2p-deployment`), specifically `automation/backups/`
- [`backup-config.example.yaml`](https://github.com/OpenG2P/openg2p-deployment/blob/main/automation/backups/backup-config.example.yaml) — schema source of truth
- [`manifests/rancher-backup-resourceset.yaml`](https://github.com/OpenG2P/openg2p-deployment/blob/main/automation/backups/manifests/rancher-backup-resourceset.yaml) — ResourceSet CR defining Rancher backup scope
- `manifests/rancher-backup-schedule.yaml` — Schedule CR driving nightly Rancher backups
- [`roles/backup-host/smtp.env.example`](https://github.com/OpenG2P/openg2p-deployment/blob/main/automation/backups/roles/backup-host/smtp.env.example) — SMTP credentials template
- `roles/backup-host/rclone.conf.example` — rclone credentials template
- Rancher Backup Operator (BRO) / `rancher-backup-crd`
- RKE2 (production default v1.35.8+rke2r1)
- Rancher 2.15.1 (production default)
- pgbackrest (PostgreSQL backup tool)
- restic (snapshot backup tool used for NFS, configs, and objectstore groups)
- rclone (used for mounting MinIO/S3 for objectstore backups)
- Prometheus / PrometheusRule CRD / Rancher Monitoring (`cattle-monitoring-system`)
- Pushgateway (optional Prometheus metrics ingestion for backup host)
- MinIO / S3 (supported objectstore targets)
- OpenSearch (referenced as the reason system logs are excluded from NFS backups)
- Alerting page (`alerting.md`) — referenced for Prometheus scraping setup and in-cluster mail relay details
- OpenG2P `mail` chart (`openg2p/smtp`) — in-cluster SMTP relay

## Notes for synthesis

- The distinction between `schedules.rancher` being informational-only (Schedule CR drives actual runs) is a non-obvious operational gotcha that entity or playbook pages covering backup operations should call out explicitly.
- The etcd encryption-at-rest config key vs. CLI flag distinction is a deliberate safety mechanism; synthesis passes covering etcd or security hardening should note this two-step activation requirement.
- The static NFS PV pattern for Rancher backup storage is a workaround for a Helm upgrade behaviour (dynamic PVC naming); this is a design decision worth capturing in a comparison or entity page on the backup system.
- The bash YAML parser limitation for nested arrays in NFS paths is a known constraint that operators may hit; worth flagging in any playbook covering NFS backup configuration.
- Tool version pins (`restic: "0.17.3"`, `rancher_backup_chart: "110.0.1+up11.0.2"`) are production-tested values tied to specific Rancher/RKE2 versions — synthesis should not treat these as universally current.
- The `107.x` chart version warning (kuberlr-kubectl v5 `patch-sa` Job failure) is a known upgrade hazard worth preserving in operational notes.
