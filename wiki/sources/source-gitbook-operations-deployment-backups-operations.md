---
title: 'Operations: Day-to-day Backup Operations'
type: source
slug: source-gitbook-operations-deployment-backups-operations
sources:
  - gitbook/operations/deployment/backups/operations.md
related:
  - entity-openg2p-deployment
tags:
  - backup
  - operations
  - deployment
  - automation
  - postgresql
  - etcd
  - rancher
  - nfs
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 87681ca9a5b3f694c841a9f71ff6f93379f8964ce0a60ef958f826709d044490
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/backups/operations'
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/operations.md`, part of the OpenG2P deployment operations documentation covering day-to-day backup management.

## Summary

This source documents the operational interface to the OpenG2P backup orchestrator script (`automation/backups/openg2p-backup.sh`). It describes eight subcommands — install, run, verify, drill, list, status, restore, and help — all driven by a `--config backup-config.yaml` file and optionally scoped to a single backup group via `--component`. The script manages five backup groups (pg, etcd, rancher, nfs, configs), each with distinct tooling (pgBackRest, RKE2 snapshots, rancher-backup operator, restic). The `install` subcommand is idempotent and bootstraps SSH trust, installs tooling on target nodes, and deploys cron jobs; subsequent operations read state from a JSON status file on the backup host. Group enablement is toggled in config and applied by re-running `install`.

## Key claims

- The orchestrator script is `automation/backups/openg2p-backup.sh`; all subcommands require `--config backup-config.yaml`.
- `install` is idempotent — state markers under `automation/backups/.state/` (laptop) and `/var/lib/openg2p/deploy-state/` (remote) prevent re-running completed steps; `--force` overrides.
- `install` enforces hard preflight checks on the backup host: CPU ≥4, RAM ≥8 GB, root disk ≥64 GB; the 1 TB repo data volume check is warn-only.
- The `run` subcommand is invoked by cron via wrapper scripts on the backup host; PG backups pass `PGBR_TYPE=full` on Sundays and `diff` on other days.
- Rancher backups are driven by an in-cluster `Schedule` CR, not by the cron file; `run --component rancher` creates an ad-hoc `Backup` CR for on-demand use only.
- `verify` performs non-destructive integrity checks per group (pgbackrest verify, etcdutl snapshot status, ephemeral pod tar check, restic check with 5% data subset).
- `drill` runs weekly and writes results to `/var/lib/openg2p-backup/.status.json` on the backup host; the alerting layer reads the same JSON file.
- `list` for NFS relies on a sidecar `.pvc-mapping.yaml` file to map restic snapshot UUIDs to PVC names.
- Group failures in `run` are isolated — other groups continue and per-group results are captured in the status file.
- The backup node must be provisioned before go-live; it can be added retroactively by enabling `backup_node.enabled: true` in `aws-config.yaml` and re-running `openg2p-aws-provision.sh`.
- Logs: laptop-side at `automation/backups/logs/openg2p-backup-<timestamp>.log`; cron log at `/var/log/openg2p-backup.log` on the backup host.

## Terminology introduced

- **backup groups** — the five named backup domains: `pg`, `etcd`, `rancher`, `nfs`, `configs`; each has its own toolchain and toggle in config.
- **drill** — a weekly combined verify + canary restore + tear-down operation, distinct from a plain `verify`.
- **stanza-create** — pgBackRest term for initialising a backup repository for a PostgreSQL cluster; invoked during `install` for the `pg` group.
- **ResourceSet** — a rancher-backup operator CR that defines which Kubernetes resources to include in a Rancher backup.
- **`PGBR_TYPE`** — environment variable passed by cron to control whether the PostgreSQL backup is `full` or `diff`.
- **`.pvc-mapping.yaml`** — NFS-group sidecar file mapping restic snapshot UUIDs to source PVC names.
- **state markers** — files under `.state/` (laptop) and `/var/lib/openg2p/deploy-state/` (remote) that make `install` idempotent.

## Cross-references

- Drills documentation (`drills.md`) — referenced for the weekly drill process detail.
- Alerting documentation (`alerting.md`) — reads `/var/lib/openg2p-backup/.status.json` from the backup host.
- Restoration documentation — `restore` subcommand is explicitly deferred to a separate Restoration page.
- AWS provisioning script (`automation/production/aws/openg2p-aws-provision.sh`) — used to add the backup node.
- `backup-config.yaml` — central config file driving all subcommand behaviour and group toggles.

## Notes for synthesis

- The `rancher` group's operational model differs fundamentally from the others: routine cadence is cluster-driven (Schedule CR), not orchestrator-driven. This is a non-obvious distinction worth surfacing in any entity or playbook covering backup operations.
- Optional encryption-at-rest (`--enable-secret-encryption`) restarts kube-apiserver — a high-impact side effect that synthesis passes covering security or cluster stability should note.
- The recommended production order (backups before go-live) is stated explicitly but the retroactive add-backup-node workflow is also documented, implying this order is often not followed in practice.
