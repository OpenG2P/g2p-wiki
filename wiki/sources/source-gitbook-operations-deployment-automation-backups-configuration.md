---
title: Backup Automation Configuration Reference (backup-config.yaml)
type: source
slug: source-gitbook-operations-deployment-automation-backups-configuration
sources:
  - gitbook/operations/deployment/automation/backups/configuration.md
related: []
tags:
  - backup
  - configuration
  - deployment
  - automation
  - disaster-recovery
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 19630fcfec3598245bfe5fbc3dccf5711b4394b397f7f2fe8ce87f15e5559606
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/automation/backups/configuration
---
## Origin

GitBook page at `gitbook/operations/deployment/automation/backups/configuration.md`, part of the OpenG2P operations/deployment/automation/backups section.

## Summary

This document is the complete reference for `backup-config.yaml`, the operator-facing configuration file consumed by the OpenG2P backup orchestrator. It describes every top-level key, its default value, and the effect of changing it. The orchestrator also reads a cluster-level `prod-config.yaml` (pointed to by `prod_config:`) for SSH details of the three production nodes. Configuration groups allow independent toggling of PostgreSQL, etcd, Rancher, NFS, and Kubernetes config backups. Encryption passphrases are managed via keystore files, and if absent at install time the orchestrator auto-generates and writes them back, prompting the operator to move them into a p12 keystore. Retention, schedule, PostgreSQL, NFS path, ResourceSet, etcd encryption-at-rest, and tool-version settings are all expressed as structured YAML blocks with documented defaults.

## Key claims

- The orchestrator reads two YAML files: `backup-config.yaml` (operator preferences) and `prod-config.yaml` (cluster SSH details for the 3 production nodes).
- The canonical schema example is `automation/backups/backup-config.example.yaml`.
- `backup_repo_root` defaults to `/var/lib/openg2p-backup`, matching the cloud-init mount point of the dedicated EBS data volume.
- Encryption passphrase files (`restic.pass`, `pgbackrest.pass`, `etcd-aescbc.key`) default to `~/.openg2p/keystore/`; if missing, the orchestrator auto-generates them and reminds the operator to store them in a p12 keystore.
- Five backup groups (`pg`, `etcd`, `rancher`, `nfs`, `configs`) are independently toggleable; disabling a group skips install, comments out its cron entries, and reports it as `disabled` in status output.
- Retention defaults give approximately 6 months of granular history; government data-retention policies may require increasing `keep_monthly`.
- Default schedules stagger loads: PG full/diff at 02:00, etcd every 6 hours offset by 15 minutes, Rancher and NFS at 03:00–03:30 (order matters — Rancher tarball precedes NFS capture), and a weekly drill on Sunday at 05:00.
- The `canary_table` setting enables the weekly drill to run a live SQL count query against the temporarily-restored Postgres to confirm application-level readability, not just byte-level integrity.
- `archive_timeout_seconds` (default 60s) bounds the PostgreSQL RPO; values below 30s waste WAL space without proportional benefit.
- NFS `paths` is an allowlist; the orchestrator's bash YAML parser does not handle nested arrays and requires flat `path1`, `path2` keys for multiple paths.
- The ResourceSet configuration is validated against the live cluster via `kubectl api-resources` at install time; unknown GVKs generate warnings.
- etcd encryption-at-rest is disabled by default and requires an explicit CLI flag (`--enable-secret-encryption`) during a maintenance window because it restarts the apiserver; flipping the config key to `true` alone does not enable it.
- Tool versions are pinned (`restic: 0.17.3`, `rancher_backup_chart: 7.0.0`); `rancher_backup_chart` must be checked against the Rancher chart compatibility matrix before bumping.
- System logs are excluded from NFS backups by default because OpenSearch already retains them.

## Terminology introduced

- **backup-config.yaml** — operator-facing YAML file consumed by the OpenG2P backup orchestrator; contains all preferences, group toggles, retention, schedule, and tool-version settings.
- **prod-config.yaml** — cluster-level YAML providing SSH connection details for the three production nodes; referenced by the `prod_config:` key.
- **backup_repo_root** — filesystem path on the backup host where all restic/pgBackRest repositories are stored; defaults to `/var/lib/openg2p-backup`.
- **Groups** — independently togglable backup targets: `pg`, `etcd`, `rancher`, `nfs`, `configs`.
- **canary_table** — optional PostgreSQL table name used by the drill subcommand to verify application-level readability of a restored backup.
- **drill** — the backup orchestrator subcommand that performs a weekly restore verification; does not touch retention.
- **ResourceSet** — Kubernetes CR (`manifests/rancher-backup-resourceset.yaml`) listing which namespaces, resource kinds, and CRD groups are captured by Rancher backup.
- **archive_timeout_seconds** — PostgreSQL WAL switch interval bounding the recovery point objective (RPO).
- **etcd encryption-at-rest** — optional AES-CBC encryption of etcd data, enabled only via explicit CLI flag during a maintenance window.
- **p12 keystore** — the secure store where generated encryption passphrases must be moved after auto-generation.

## Cross-references

- OpenG2P backup orchestrator (`openg2p-backup.sh`) — the shell script that consumes `backup-config.yaml`
- pgBackRest — PostgreSQL backup tool configured via the `pg:` block
- Restic — general-purpose backup tool used for NFS and config snapshots; version pinned under `versions:`
- Rancher Backup operator — Kubernetes operator configured via the `resource_set:` block and `rancher_backup_chart` version
- etcd — Kubernetes control-plane key-value store backed up via the `etcd:` group
- EBS (AWS Elastic Block Store) — implied backing storage for `backup_repo_root` in AWS deployments
- OpenSearch — mentioned as the reason system logs are excluded from NFS backups
- `aws-provision` — provisioning script that auto-populates `backup_ssh_host` and related keys into `provision-output.yaml` when `backup_node.enabled: true`

## Notes for synthesis

- The note that "the orchestrator's bash YAML parser doesn't natively handle nested arrays" is a significant implementation constraint — NFS multi-path configuration requires a non-standard flat-key workaround (`path1`, `path2`) that diverges from the YAML schema shown elsewhere in the block.
- The etcd encryption-at-rest flag/config split (config key `true` does not enable it; CLI flag is required) is a deliberate safety gate but is easy to misunderstand; synthesis pages covering backup security should call this out explicitly.
- The document does not specify the full list of supported Rancher versions compatible with `rancher_backup_chart: 7.0.0` — the compatibility matrix is external and may drift.
- No mention of alert/notification configuration for backup failures; monitoring integration (if any) is not covered here.
