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
  - deployment
  - automation
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 2c260de3489e0164838a07f8ca20944f4babd4585e8cbb5ab70f2e5aefa7005d
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/backups/operations'
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/operations.md`, part of the Operations → Deployment → Backups section of the OpenG2P documentation.

## Summary

This page documents the CLI interface and behaviour of `automation/backups/openg2p-backup.sh`, the orchestrator script for all OpenG2P backup operations. It describes eight subcommands (`install`, `run`, `verify`, `drill`, `list`, `restore`, `status`, `help`), each accepting `--config backup-config.yaml` and an optional `--component <name>` flag. The `install` subcommand is idempotent and bootstraps the backup host, per-group tooling, SSH trust, and a rendered cron file; it is re-run after any config toggle change. Backup groups (`pg`, `etcd`, `rancher`, `nfs`, `configs`) can be individually enabled or disabled in `backup-config.yaml`, and failures in one group do not abort others. The Rancher backup group is special: its routine cadence is driven by an in-cluster `Schedule` CR, not the cron file.

## Key claims

- The orchestrator script is `automation/backups/openg2p-backup.sh`; every subcommand takes `--config backup-config.yaml`.
- `install` is idempotent; state markers live under `automation/backups/.state/` (laptop) and `/var/lib/openg2p/deploy-state/` (remote). Pass `--force` to re-run all steps.
- `install` performs SSH probes, backup-host preflight checks (CPU ≥4 hard, RAM ≥8 GB hard, root disk ≥64 GB hard, repo data volume ≥1 TB warn-only), passphrase resolution, host bootstrap, and per-group install.
- Encryption-at-rest is optional and only activated via `--enable-secret-encryption`; it restarts `kube-apiserver`.
- `run` is used by cron via wrapper scripts; PG cron passes `PGBR_TYPE=full` on Sundays and `diff` on other days.
- Rancher's nightly backup is driven by an in-cluster `Schedule` CR; `run --component rancher` creates an ad-hoc `Backup` CR for pre-upgrade use only.
- `verify` performs cheap, non-restoring integrity checks per group: `pgbackrest verify` for pg, `etcdutl snapshot status` for etcd, an ephemeral pod `tar -tzf` for rancher, and `restic check --read-data-subset=5%` for nfs and configs.
- `drill` runs weekly: verify + canary restore + teardown per group, results written to `/var/lib/openg2p-backup/.status.json`.
- `status` reads `/var/lib/openg2p-backup/.status.json` and renders a tabular per-group last-run and last-drill state; the Phase 2 alerting layer reads the same file.
- For NFS, a sidecar `.pvc-mapping.yaml` maps restic snapshot UUIDs to PVC names; it is read directly from the backup host.
- Laptop-side logs are at `automation/backups/logs/openg2p-backup-<timestamp>.log`; backup-host cron logs at `/var/log/openg2p-backup.log`.

## Terminology introduced

- **openg2p-backup.sh** — the main orchestrator script for all backup subcommands.
- **backup group** — a named category of backup targets (`pg`, `etcd`, `rancher`, `nfs`, `configs`), individually toggled in `backup-config.yaml`.
- **drill** — a weekly operation combining verify and canary restore to confirm recoverability without a full production restore.
- **stanza** — pgBackRest concept: a named configuration unit for a PostgreSQL cluster backup.
- **ResourceSet / Schedule / Backup CRs** — Rancher Backup Operator custom resources managing what is backed up and when.
- **PGBR_TYPE** — environment variable controlling whether a pgBackRest backup is `full` or `diff`.
- **.pvc-mapping.yaml** — sidecar file in the NFS backup repo mapping restic snapshot UUIDs to Kubernetes PVC names.

## Cross-references

- Restoration page (sibling page under the same Backups section)
- Drills page (`drills.md`)
- Alerting page (`alerting.md`)
- pgBackRest (external tool used for PostgreSQL backups)
- RKE2 (Kubernetes distribution; etcd snapshot schedule managed through it)
- Rancher Backup Operator (in-cluster operator managing Rancher resource backups)
- restic (tool used for NFS and configs backups)
- OpenG2P AWS provisioning automation (`automation/production/aws/openg2p-aws-provision.sh`)

## Notes for synthesis

- The status JSON file (`/var/lib/openg2p-backup/.status.json`) is a shared contract between the CLI `status` subcommand and the Phase 2 alerting layer; any entity page covering the alerting subsystem should reference this coupling.
- The Rancher backup exceptionalism (cron vs. in-cluster Schedule CR) is a non-obvious operational distinction worth surfacing in any entity page covering the backup system.
- The source mentions a "Phase 2 alerting layer" without defining it — synthesis should flag this as a forward reference to a component not yet fully documented.
