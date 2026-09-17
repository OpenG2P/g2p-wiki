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
  - operations
  - deployment
  - restic
  - pgbackrest
  - etcd
  - rancher
  - nfs
  - objectstore
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: c98c887abff33bcfbe2a66ea8d51f613b7a6159de9480a1c441329cb2d1555db
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/backups/configuration'
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/configuration.md` — the reference guide for every key in `backup-config.yaml`, the operator-facing preferences file consumed by the OpenG2P backup orchestrator.

## Summary

The backup orchestrator reads two YAML files: `backup-config.yaml` (operator preferences) and a cluster `prod-config.yaml` (SSH details for the three production nodes). The configuration controls six independently-toggleable backup groups — PostgreSQL (`pg`), etcd, Rancher cluster state, NFS exports, arbitrary config files, and object store (MinIO/S3 via rclone + restic) — where all groups default on except `objectstore`, which is opt-in. Encryption passphrases for restic, pgbackrest, and etcd-at-rest are held in operator-managed files under `~/.openg2p/keystore/`; if a file is absent at install time, the orchestrator auto-generates and writes it back, then prints a reminder to move it into a p12 keystore. Retention, cron schedules, tool versions, Prometheus monitoring, and SMTP alerting are all declared in the same file and rendered by the orchestrator into cron entries, PrometheusRule CRs, and env files on the backup host at `install` time.

## Key claims

- The canonical schema is `automation/backups/backup-config.example.yaml`; `prod-config.yaml` is a separate file referenced by path and supplies SSH host details for the three production nodes.
- `backup_repo_root` defaults to `/var/lib/openg2p-backup`, matching the cloud-init mount point of the dedicated EBS data volume; change only for non-AWS block storage paths.
- `objectstore` group defaults **false** (unlike all other groups which default on); it requires rclone credentials and a separate restic password file before enabling.
- Disabling a group skips install steps, comments out its cron entries, and causes `run`/`verify`/`drill` to report it as `disabled` — re-running `install` after editing the config regenerates the cron file.
- Default retention gives approximately six months of granular history; `keep_monthly` should be increased for government data-retention policies.
- Schedule defaults stagger deliberately: PG at 02:00, etcd every 6 h offset by 15 min, Rancher + NFS at 03:00–03:30 (Rancher tarball must land before NFS job runs), objectstore at 04:00, drill on Sundays at 05:00, daily email at 07:00, WAL probe every 5 min.
- `schedules.rancher` is **informational only** — the actual nightly Rancher backup cadence is driven by the in-cluster `Schedule` CR (`manifests/rancher-backup-schedule.yaml`), not by a cron entry on the backup host.
- `pg.canary_table`: if set, the weekly drill runs a `SELECT count(*)` against the temporarily-restored Postgres to confirm application-readability, not just byte-readability.
- `pg.archive_timeout_seconds` bounds RPO; 60 s is the recommended default; below 30 s wastes WAL storage.
- The live Rancher `ResourceSet` CR is in `automation/backups/manifests/rancher-backup-resourceset.yaml`; edit that manifest (not `backup-config.yaml`) to change what is captured. The `resource_set:` block in the example file documents intent but is not rendered into the CR at install time.
- Rancher backup storage uses a **static NFS PV** named `openg2p-rancher-backup-store` to avoid Helm upgrade creating a fresh empty volume and stranding prior backups.
- `etcd_encryption.enabled: false` by default; enabling requires passing `--enable-secret-encryption` on the CLI during a maintenance window — flipping the key alone does not trigger encryption.
- `rancher_backup_chart: "110.0.1+up11.0.2"` targets Rancher 2.15 / RKE2 1.35; older 107.x ships a kuberlr-kubectl v5 whose post-upgrade patch-sa Job frequently fails with `BackoffLimitExceeded`.
- When `monitoring.enabled: true`, each `run` writes Prometheus textfile metrics under `$backup_repo_root/metrics/`; the PrometheusRule is applied into `cattle-monitoring-system` at install time but install continues with a warning if the CRD or namespace is absent.
- Alerting uses Python `smtplib` on the backup host; the in-cluster OpenG2P mail chart (ClusterIP:25) typically requires a NodePort and `RELAY_NETWORKS` adjustment to relay from the backup host VPC address.
- NFS path configuration has a parser limitation: nested YAML arrays under `nfs.paths` are not supported; use flat keys `nfs.path1`, `nfs.path2` for multiple paths.

## Terminology introduced

- **backup-config.yaml** — operator preferences file; the primary input to the backup orchestrator.
- **prod-config.yaml** — separate cluster file supplying SSH details for the three production nodes; referenced via `prod_config:` key.
- **backup group** — one of six independently-toggleable backup targets: `pg`, `etcd`, `rancher`, `nfs`, `configs`, `objectstore`.
- **objectstore group** — opt-in backup of MinIO/S3 via rclone mount + restic snapshot; disabled by default.
- **canary_table** — optional Postgres table used during the weekly drill to verify application-level readability of a restored backup.
- **archive_timeout_seconds** — Postgres WAL switch forcing interval; directly bounds the RPO.
- **ResourceSet CR** — Rancher custom resource defining which Kubernetes API groups and kinds are captured in a Rancher backup.
- **static NFS PV** — a manually-created `PersistentVolume` (`openg2p-rancher-backup-store`) that prevents Helm upgrades from provisioning a fresh empty volume and losing prior Rancher backup tarballs.
- **daily-report** — scheduled SMTP summary of backup status; cadence controlled by `schedules.daily_report`.
- **drill** — weekly subcommand that restores a sample and optionally runs the canary query; does not touch retention.

## Cross-references

- Alerting page (`alerting.md`) — referenced for Prometheus scrape setup, email relay with in-cluster OpenG2P mail chart.
- `automation/backups/backup-config.example.yaml` — canonical schema source of truth.
- `automation/backups/manifests/rancher-backup-schedule.yaml` — Schedule CR driving nightly Rancher backup cadence.
- `automation/backups/manifests/rancher-backup-resourceset.yaml` — live ResourceSet CR defining captured Kubernetes resources.
- `manifests/prometheusrule-backup.yaml.template` — PrometheusRule template applied at install time.
- `automation/backups/roles/backup-host/smtp.env.example` — SMTP configuration template.
- `automation/backups/roles/backup-host/rclone.conf.example` — rclone configuration template.
- Rancher backup-restore-operator (BRO) — underlying operator for Rancher cluster state backups.
- pgbackrest — Postgres backup tool managed by the orchestrator.
- restic — used for NFS, configs, and objectstore group backups.
- rclone — used to mount MinIO/S3 read-only for the objectstore group.
- MinIO / S3 — object store target for the objectstore group.
- etcd — key-value store backed up via snapshot pull; optional encryption-at-rest.
- Rancher Monitoring (`cattle-monitoring-system`) — namespace where PrometheusRule is applied.
- `aws-provision` — provisioning tool that auto-writes `backup_ssh_host` and related keys into `provision-output.yaml`.

## Notes for synthesis

- The distinction between `schedules.rancher` (informational) and the Schedule CR (authoritative) is a potential operator confusion point worth surfacing in any entity or playbook page covering Rancher backup.
- The NFS YAML parser limitation (no nested arrays; use flat `path1`/`path2` keys) is a non-obvious quirk that should be called out in any operational guidance.
- The static NFS PV pattern for Rancher storage is a deliberate workaround for a Helm lifecycle problem; this rationale should be captured in any entity page describing the backup architecture.
- `etcd_encryption` key `true` does not enable encryption without the CLI flag — this asymmetry between config key and CLI flag is a likely operator error surface.
- The `rancher_backup_chart` version comment embeds a known failure mode (107.x patch-sa job) that is worth preserving in synthesis for upgrade guidance.
