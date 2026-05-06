---
title: OpenG2P Backup Operations — Day-to-Day Reference
type: source
slug: source-gitbook-operations-deployment-automation-backups-operations
sources:
  - gitbook/operations/deployment/automation/backups/operations.md
related: []
tags:
  - backup
  - operations
  - automation
  - deployment
  - disaster-recovery
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 421036a0943db82585a4a65445d8cf5b8a45890f769b0ea627dad03feeea866f
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/automation/backups/operations
---
## Origin

GitBook page at `gitbook/operations/deployment/automation/backups/operations.md`, describing day-to-day operational use of the OpenG2P backup orchestrator.

## Summary

The backup orchestrator is `automation/backups/openg2p-backup.sh`, which accepts a `--config backup-config.yaml` flag on every subcommand and an optional `--component <name>` flag to target a single backup group. The script exposes eight subcommands covering the full lifecycle: `install` (one-time idempotent bootstrap), `run` (ad-hoc or cron-driven execution), `verify` (cheap integrity checks without restoring), `drill` (weekly verify plus canary restore), `list` (inventory of backup repos), `restore` (documented separately), `status` (tabular last-run and last-drill view), and `help`. Backup groups (`pg`, `etcd`, `rancher`, `nfs`, `configs`) are toggled via `backup-config.yaml` and applied by re-running `install`; disabled groups are skipped gracefully at runtime. State is persisted in `.status.json` on the backup host and in `.state/` markers on the operator's laptop, and `--force` bypasses state markers to re-run all install steps.

## Key claims

- The single orchestrator script is `automation/backups/openg2p-backup.sh`; every subcommand requires `--config backup-config.yaml`.
- `install` is idempotent — it uses state markers and skips completed steps; `--force` re-runs all steps regardless.
- The `install` subcommand runs hardware preflight checks: CPU ≥ 4 cores (hard), RAM ≥ 8 GB (hard), root disk ≥ 64 GB (hard), repo data volume ≥ 1 TB (warn-only).
- Passphrase files are read from a keystore at install time; missing passphrases are generated automatically with a banner prompting the operator to move them to the keystore.
- The cron file is rendered from `cron.template` and installed at `/etc/cron.d/openg2p-backup`; it passes `PGBR_TYPE=full` on Sundays and `PGBR_TYPE=diff` on other days for PostgreSQL.
- `run` continues across all enabled groups even if one group fails, surfacing per-group results in the status file.
- `verify` is non-destructive: it uses `pgbackrest verify` for pg, `etcdutl snapshot status` for etcd, an ephemeral pod with `tar -tzf` for Rancher, and `restic check --read-data-subset=5%` for NFS and configs.
- `status` reads `/var/lib/openg2p-backup/.status.json` and the Phase 2 alerting layer reads the same file directly.
- Group toggles are set in `backup-config.yaml` under `groups.<name>: true|false`; changes take effect after re-running `install`, which regenerates the cron file with disabled groups' lines commented out.
- The backup node can be added to an existing 3-node platform later by editing `aws-config.yaml` and re-running `openg2p-aws-provision.sh` (idempotent for existing nodes), then running backup `install`.
- Laptop-side logs are written to `automation/backups/logs/openg2p-backup-<timestamp>.log`; backup-host cron logs go to `/var/log/openg2p-backup.log`.
- NFS backup mappings (UUID → PVC) are stored in `/var/lib/openg2p-backup/nfs/.pvc-mapping.yaml` on the backup host.

## Terminology introduced

- **openg2p-backup.sh** — the main orchestrator shell script for all backup operations.
- **backup group** — a named category of backup target (`pg`, `etcd`, `rancher`, `nfs`, `configs`), individually toggleable.
- **drill** — weekly operation combining verify and a canary dry-run restore for each group.
- **stanza-create** — pgBackRest operation run during `pg` group install to initialise the backup repository.
- **state markers** — files under `automation/backups/.state/` (laptop) and `/var/lib/openg2p/deploy-state/` (remote) that record completed install steps; bypassed by `--force`.
- **PGBR_TYPE** — environment variable controlling pgBackRest backup type (`full` or `diff`), set by the cron file.

## Cross-references

- pgBackRest (PostgreSQL backup and restore tool)
- RKE2 snapshot schedule (etcd group)
- rancher-backup operator and ResourceSet/Schedule custom resources (Rancher group)
- restic (used for NFS and configs groups)
- Restoration page (separate GitBook page covering the `restore` subcommand)
- Drills page (`drills.md`) covering the `drill` subcommand in detail
- Alerting page (`alerting.md`) — Phase 2 alerting layer that reads `.status.json`
- `openg2p-aws-provision.sh` — AWS provisioning script referenced for adding a backup node post-install

## Notes for synthesis

- The `restore` subcommand is explicitly deferred to a separate "Restoration" page not included in this source; entity or playbook pages covering disaster recovery should incorporate that page as well.
- The `drill` subcommand body is also documented in a separate `drills.md` page; this source only summarises its purpose.
- The alerting integration (`alerting.md`) is mentioned as a "Phase 2" feature, suggesting it may not yet be fully implemented or documented at the time of this source.
- Hardware preflight thresholds (CPU, RAM, disk) are stated as hard requirements except the 1 TB repo volume which is warn-only — this distinction is worth surfacing in any deployment-sizing entity or playbook page.
