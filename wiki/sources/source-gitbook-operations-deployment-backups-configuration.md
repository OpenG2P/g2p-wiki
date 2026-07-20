---
title: Backup Configuration Reference (backup-config.yaml)
type: source
slug: source-gitbook-operations-deployment-backups-configuration
sources:
  - gitbook/operations/deployment/backups/configuration.md
related: []
tags:
  - backup
  - operations
  - deployment
  - configuration
  - restic
  - pgbackrest
  - etcd
  - rancher
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: affd20dfeba084790a6ee945b9edb752c35a8098da0657aea6842a485b185bda
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/backups/configuration'
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/configuration.md` — a reference for every key in `backup-config.yaml`, the operator-supplied configuration file read by the OpenG2P backup orchestrator.

## Summary

The backup orchestrator reads two YAML files: `backup-config.yaml` (operator preferences) and the cluster's `prod-config.yaml` (SSH details for the three production nodes). The configuration is organised into top-level sections covering host connectivity, encryption passphrase file paths, per-group enable/disable toggles (pg, etcd, rancher, nfs, configs, objectstore), retention counts, cron schedules, PostgreSQL-specific tuning, NFS path selection, Rancher backup operator storage, etcd encryption-at-rest, tool version pins, Prometheus monitoring, SMTP alerting, and optional MinIO/S3 object-store backup via rclone + restic. The example file `automation/backups/backup-config.example.yaml` is the schema source of truth. Most groups default to enabled; `objectstore` is explicitly opt-in and defaults to `false`.

## Key claims

- The orchestrator resolves `prod_config:` relative to `automation/backups/`; default is `../production/prod-config.yaml`.
- Encryption passphrase files default to `~/.openg2p/keystore/`; if a file is empty or missing at install time the orchestrator generates a random passphrase and prints a reminder to move it into a p12 keystore.
- Six backup groups exist: `pg`, `etcd`, `rancher`, `nfs`, `configs`, `objectstore`; disabling a group skips its install steps, comments out its cron entries, and causes `run`/`verify`/`drill` to skip it.
- `objectstore` defaults to `false` when the key is absent, unlike all other groups which default to on.
- Default retention gives roughly 6 months of granular history; government data-retention policies may require increasing `keep_monthly`.
- Cron schedules are staggered: PG full/diff at 02:00, etcd every 6h offset by 15 min, rancher and NFS at 03:00–03:30 (order matters — rancher writes a tarball that NFS then captures), objectstore at 04:00, drill on Sunday 05:00, daily email at 07:00, WAL health probe every 5 minutes.
- `schedules.rancher` is informational only; actual nightly rancher backups are driven by the in-cluster `Schedule` CR (`manifests/rancher-backup-schedule.yaml`), not a cron entry on the backup host.
- The `pg.canary_table` option lets the weekly drill run a `SELECT count(*)` against the temporarily-restored Postgres to confirm application-readable recovery, not just byte-level integrity.
- `pg.archive_timeout_seconds` (default 60) bounds the RPO; below 30s wastes WAL space.
- The NFS section's bash YAML parser does not natively handle nested arrays — multiple paths require flat keys `nfs.path1`, `nfs.path2`, etc.
- The live `ResourceSet` CR is `automation/backups/manifests/rancher-backup-resourceset.yaml`; the `resource_set:` block in `backup-config.example.yaml` documents intended policy but is **not** rendered into the CR at install time.
- The rancher-backup operator v8.x CRD uses strict decoding: no top-level `namespaceRegexp` or boolean `controllerReferences` field; namespace scoping is per `resourceSelector` entry using Go RE2 only.
- The chart install uses a static NFS PersistentVolume (`openg2p-rancher-backup-store`) to avoid stranded volumes from dynamic provisioning on `helm upgrade`.
- Etcd encryption-at-rest is disabled by default; enabling requires passing `--enable-secret-encryption` CLI flag during a maintenance window — flipping `etcd_encryption.enabled: true` in config alone does **not** activate it.
- `rancher_backup_chart` pins the Helm chart version (not the operator app version); `107.1.5+up8.1.5` targets Rancher 2.12.x / Kubernetes 1.31–1.33.
- When `monitoring.enabled: true`, each `run` writes Prometheus textfile metrics under `$backup_repo_root/metrics/`; if the PrometheusRule CRD or namespace is missing, install warns and continues.
- SMTP alerting uses Python `smtplib` on the backup host; the in-cluster OpenG2P `mail` chart is ClusterIP:25 and typically requires a NodePort plus `RELAY_NETWORKS` covering the VPC subnet.

## Terminology introduced

- **backup-config.yaml** — operator-supplied preferences file read by the orchestrator.
- **prod-config.yaml** — cluster-level file providing SSH details for the three production nodes.
- **backup group** — independently toggleable backup target (pg, etcd, rancher, nfs, configs, objectstore).
- **canary_table** — optional Postgres table queried during the weekly drill to confirm application-readable restore.
- **archive_timeout_seconds** — Postgres WAL switch timeout; controls RPO granularity.
- **ResourceSet CR** — Rancher backup-restore-operator custom resource defining what cluster objects to capture.
- **openg2p-rancher-backup-store** — name of the static NFS PersistentVolume created at install to avoid dynamic-provisioning churn.
- **stanza_name** — pgBackRest stanza identifier (default `openg2p`).
- **objectstore group** — opt-in backup of MinIO/S3 via rclone mount + restic snapshot.
- **pushgateway_url** — optional Prometheus Pushgateway endpoint for environments where node_exporter cannot scrape the backup host directly.

## Cross-references

- OpenG2P backup orchestrator (`openg2p-backup.sh`)
- pgBackRest (PostgreSQL backup tool)
- restic (content-addressed backup tool used for NFS, configs, and object store groups)
- rclone (used for object store remote mount)
- Rancher backup-restore-operator (v8.x)
- Rancher Monitoring / Prometheus (`cattle-monitoring-system` namespace)
- RKE2 / etcd (Kubernetes control-plane backup)
- MinIO / S3 (object store targets)
- OpenG2P `mail` chart (`openg2p/smtp`)
- NFS CSI StorageClass (`nfs-csi`)
- Alerting reference page (`alerting.md`)

## Notes for synthesis

- The distinction between `schedules.rancher` (informational) and the in-cluster `Schedule` CR (actual driver) is a potential source of operator confusion and worth surfacing in any entity page covering Rancher backup.
- The flat-key workaround for NFS multi-path (`nfs.path1`, `nfs.path2`) is a parser limitation, not a design choice — worth flagging as a known rough edge.
- Etcd encryption-at-rest requires a CLI flag, not just a config change; this asymmetry between config keys and actual behavior should be noted in any operational runbook.
- The `resource_set:` block in the example config being non-functional (not rendered into the CR) is a documentation ambiguity that could mislead operators who edit that block expecting it to take effect.
