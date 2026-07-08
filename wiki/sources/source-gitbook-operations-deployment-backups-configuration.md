---
title: Backup Configuration Reference (backup-config.yaml)
type: source
slug: source-gitbook-operations-deployment-backups-configuration
sources:
  - gitbook/operations/deployment/backups/configuration.md
related:
  - entity-openg2p-deployment
tags:
  - backup
  - configuration
  - operations
  - deployment
  - postgres
  - etcd
  - restic
  - pgbackrest
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 6a66e3e6daf946bdfaab313db3a0e44ded210def1b4a0229b8990ffc434bfd2e
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/backups/configuration'
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/configuration.md` — a reference document for every key in `backup-config.yaml`, the orchestrator's configuration file for OpenG2P production backups.

## Summary

The backup orchestrator reads two YAML files: `backup-config.yaml` (operator preferences) and `prod-config.yaml` (SSH details for the three production nodes). The configuration controls host connectivity, encryption passphrase file locations, per-group toggles (pg, etcd, rancher, nfs, configs), retention policies, cron schedules, PostgreSQL stanza settings, NFS path filtering, Kubernetes ResourceSet scope, etcd encryption-at-rest, and tool version pins. Defaults are tuned for roughly six months of granular backup history on an AWS-provisioned backup node with a dedicated EBS data volume mounted at `/var/lib/openg2p-backup`. The canonical schema is `automation/backups/backup-config.example.yaml`.

## Key claims

- The orchestrator supports five independently toggleable backup groups: `pg`, `etcd`, `rancher`, `nfs`, and `configs`; disabling a group skips its install steps, comments out its cron entries, and causes `run`/`verify`/`drill` to skip it.
- Passphrase files for restic, pgbackrest, and etcd AES-CBC are stored under `~/.openg2p/keystore/`; if absent at install time, the orchestrator generates random passphrases and prints a reminder to move them into the operator's p12 keystore.
- Default retention gives ~4 weeks of PG fulls, 30 days of WAL (PITR window), 28 etcd snapshots (~7 days at 6-hourly), 14 rancher tarballs, and 6 monthly restic snapshots; government data-retention requirements may require increasing `keep_monthly`.
- Schedules are staggered deliberately: PG at 02:00, etcd every 6 h offset by 15 min, rancher at 03:00 and NFS at 03:30 (order matters — rancher writes a tarball that NFS then captures), drill on Sunday at 05:00.
- The `schedules.rancher` value is informational only — nightly rancher backups are driven by the in-cluster `Schedule` CR (`manifests/rancher-backup-schedule.yaml`), not by a cron entry; wiring it into the CR's `.spec.schedule` is deferred to Phase 2.
- The `pg.canary_table` key enables application-level restore verification during the weekly drill: a `SELECT count(*)` is run against the temporarily-restored Postgres instance.
- `pg.archive_timeout_seconds` (default 60 s) bounds the RPO; values below 30 s waste space.
- NFS `paths` acts as an allowlist; the bash YAML parser does not handle nested arrays, so multiple paths must use flat `path1`/`path2` keys.
- System logs are excluded from NFS backups by default because OpenSearch already retains them.
- Etcd encryption-at-rest (`etcd_encryption.enabled`) defaults to `false` and is activated only by passing `--enable-secret-encryption` during `install` in a maintenance window; flipping the config key alone does not enable encryption.
- Tool versions are pinned (`restic: 0.17.3`, `rancher_backup_chart: 7.0.0`); `rancher_backup_chart` must be compatible with the running Rancher version.

## Terminology introduced

- **backup-config.yaml** — the operator-facing configuration file read by the backup orchestrator.
- **prod-config.yaml** — cluster-level config providing SSH details for the three production nodes; referenced by the `prod_config:` key.
- **stanza** — pgbackrest term for a named backup configuration set; OpenG2P uses the stanza name `openg2p`.
- **canary table** — an optional Postgres table used during the weekly drill to confirm application-readable (not just byte-readable) restore.
- **drill** — the `./openg2p-backup.sh drill` subcommand that performs a weekly automated restore verification without affecting retention.
- **ResourceSet** — a Rancher Backup Operator CR that defines which Kubernetes resources are included in cluster backups; lives at `manifests/rancher-backup-resourceset.yaml`.
- **Schedule CR** — a Rancher Backup Operator CR (`manifests/rancher-backup-schedule.yaml`) that drives nightly rancher backups from within the cluster.
- **p12 keystore** — the operator's local secure store where generated passphrase files must be moved after install.

## Cross-references

- Restic (backup tool, version 0.17.3)
- pgbackrest (Postgres backup tool)
- etcd (cluster state store, with optional AES-CBC encryption-at-rest)
- Rancher Backup Operator (chart version 7.0.0)
- AWS EBS (data volume mounted at `/var/lib/openg2p-backup`)
- OpenSearch (referenced as the existing log-retention system, justifying NFS log exclusion)
- Kubernetes / kubectl (used to validate ResourceSet GVKs at install time)
- Keycloak, cert-manager, Istio, Prometheus Operator, Banzai Cloud logging (CRD groups included in the default ResourceSet)

## Notes for synthesis

- The split between `schedules.rancher` (informational) and the actual Schedule CR is a known Phase 2 gap — the config key and the live cron driver are not yet in sync. This is explicitly called out in the source.
- The bash YAML parser limitation for NFS nested arrays is a rough edge worth surfacing in any entity or playbook page that covers NFS backup configuration.
- The `--enable-secret-encryption` CLI flag overriding the config key (rather than the key controlling behaviour) is a non-obvious design decision that could confuse operators; worth noting in any operations playbook.
