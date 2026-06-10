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
  - postgres
  - etcd
  - restic
  - pgbackrest
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: c1e9b9087adef5ff082fe7e5d4f3fb20fc6e53b8a1880a3cf22e8c05805cda7e
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/backups/configuration'
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/configuration.md` — the reference documentation for `backup-config.yaml`, the operator-facing configuration file for the OpenG2P backup orchestrator.

## Summary

The backup orchestrator reads two YAML files: `backup-config.yaml` (operator preferences) and `prod-config.yaml` (cluster SSH details for the three production nodes). The configuration governs backup host connection details, encryption passphrase file locations, per-group enablement toggles (pg, etcd, rancher, nfs, configs), retention counts for each backup type, cron schedules, PostgreSQL pgbackrest tuning, NFS export paths and exclusions, Kubernetes ResourceSet scope for Rancher backup, etcd encryption-at-rest enablement, and pinned tool versions. Defaults are designed for a roughly six-month rolling history. The canonical schema lives in `automation/backups/backup-config.example.yaml`.

## Key claims

- The orchestrator reads `backup-config.yaml` for preferences and `prod-config.yaml` (path set via `prod_config:`) for SSH details of the three production nodes.
- Backup host connection is configured via `backup_private_ip`, `backup_ssh_host`, `backup_ssh_user`, `backup_ssh_key`; if `backup_ssh_host` is blank, the orchestrator falls back to `backup_private_ip`.
- When `aws-provision` runs with `backup_node.enabled: true`, the backup host keys are written automatically into `provision-output.yaml`.
- Default `backup_repo_root` is `/var/lib/openg2p-backup`, matching the cloud-init mount point of the dedicated EBS data volume.
- Encryption passphrase files for restic, pgbackrest, and etcd default to paths under `~/.openg2p/keystore/`; if a file is absent or empty at install time, the orchestrator generates a random passphrase and writes it back, then prints a reminder to move it into the operator's p12 keystore.
- Five backup groups (pg, etcd, rancher, nfs, configs) are independently togglable; disabling a group skips its install steps, comments out its cron entries, and causes `run`/`verify`/`drill` to skip it.
- Re-running `install` after editing `backup-config.yaml` regenerates the cron file on the backup host.
- Default retention gives approximately six months of granular history; government data-retention policies may require increasing `keep_monthly`.
- Schedules are rendered into `/etc/cron.d/openg2p-backup` at install time; defaults deliberately stagger to avoid overlap (PG at 02:00, etcd every 6h offset by 15 min, rancher and NFS at 03:00–03:30, drill on Sunday at 05:00).
- `schedules.rancher` is informational only: nightly Rancher backups are driven by an in-cluster `Schedule` CR (`manifests/rancher-backup-schedule.yaml`), not by the backup host cron; wiring the config value into the CR's `.spec.schedule` is noted as a Phase 2 item.
- The `pg.canary_table` key, if set, causes the weekly drill to run a `SELECT count(*)` against the temporarily-restored Postgres to confirm application-readability beyond byte-readability.
- `archive_timeout_seconds` (default 60) bounds the PostgreSQL RPO; values below 30s are noted as wasteful of WAL space.
- The NFS `paths` key acts as an explicit allowlist; the orchestrator's bash YAML parser does not natively handle nested arrays, so multiple paths must use flat `path1`/`path2` keys.
- System logs are excluded from NFS backups by default because OpenSearch already retains them.
- The ResourceSet CR used for Rancher backup lives at `manifests/rancher-backup-resourceset.yaml`; at install time the orchestrator validates each entry against the live cluster and warns on unknown GVKs.
- Etcd encryption-at-rest (`etcd_encryption.enabled`) defaults to false and requires the explicit CLI flag `--enable-secret-encryption` during a maintenance window (restarts the apiserver); flipping the config key to `true` alone does not enable encryption.
- Tool versions (`pgbackrest`, `restic 0.17.3`, `rancher_backup_chart 7.0.0`) are pinned; `rancher_backup_chart` must be compatible with the running Rancher version.

## Terminology introduced

- **backup-config.yaml** — the operator-facing preferences file consumed by the backup orchestrator.
- **prod-config.yaml** — cluster-level SSH configuration for the three production nodes; referenced by the `prod_config:` key.
- **backup_repo_root** — filesystem root on the backup host where all restic/pgbackrest repositories live; defaults to `/var/lib/openg2p-backup`.
- **groups** — independently togglable backup categories: `pg`, `etcd`, `rancher`, `nfs`, `configs`.
- **canary_table** — optional PostgreSQL table used by the drill to verify application-level readability of a restored backup.
- **archive_timeout_seconds** — PostgreSQL setting that bounds RPO by forcing a WAL switch after this many seconds.
- **ResourceSet** — Kubernetes CR defining which namespaces and resource kinds Rancher Backup captures; lives at `manifests/rancher-backup-resourceset.yaml`.
- **Schedule CR** — in-cluster Kubernetes custom resource (`manifests/rancher-backup-schedule.yaml`) that drives nightly Rancher backups independently of the backup host cron.
- **drill** — subcommand that runs a restore rehearsal; does not touch retention policy.
- **p12 keystore** — operator-held keystore where generated passphrases must be moved after orchestrator auto-generation.

## Cross-references

- OpenG2P backup orchestrator (`automation/backups/backup-config.example.yaml` as schema source of truth)
- pgbackrest (PostgreSQL backup and WAL archiving tool)
- restic (file-level backup tool used for NFS and configs)
- Rancher Backup operator and its `Schedule` and `ResourceSet` custom resources
- etcd (Kubernetes control-plane store; encryption-at-rest via AES-CBC key)
- OpenSearch (log retention system, justifying exclusion of logs from NFS backup)
- AWS EBS (default backing store for `backup_repo_root`)
- Rancher (cluster management; `rancher_backup_chart` version must match running Rancher version)

## Notes for synthesis

- The note that `schedules.rancher` is "informational only" and the Schedule CR is not yet wired to it is a known gap explicitly flagged as Phase 2; synthesis passes covering the backup entity should surface this as an incomplete integration.
- The bash YAML parser limitation (nested arrays not supported for `nfs.paths`) is an operational footgun worth flagging in any entity or playbook page covering NFS backup configuration.
- Flipping `etcd_encryption.enabled: true` without passing `--enable-secret-encryption` does nothing — this mismatch between config key and actual behaviour is a potential source of operator confusion and worth calling out in playbooks.
- The `pgbackrest` version entry accepts a blank value (meaning "use distro package"), while `restic` is pinned — asymmetric versioning policy worth noting if a future entity page covers tool-version management.
