---
title: Backup Drills — Weekly Automated Verify and Restore
type: source
slug: source-gitbook-operations-deployment-backups-drills
sources:
  - gitbook/operations/deployment/backups/drills.md
related: []
tags:
  - backups
  - operations
  - deployment
  - drills
  - disaster-recovery
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: a2bd33b217417695ce0bb92625d45887be6fe1cd25a172f60aab3976d409976d
source_urls:
  - https://docs.openg2p.org/operations/deployment/infrastructure-setup/backups/drills
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/drills.md`, part of the Operations → Deployment → Backups section of the OpenG2P documentation.

## Summary

The OpenG2P backup orchestrator exposes a `drill` subcommand that runs a weekly automated verify-and-dry-run-restore cycle across every enabled backup group (pg, etcd, rancher, nfs, configs, objectstore). Drills are cron-scheduled for Sunday 05:00 by default, after the night's regular backup runs complete. Each group has a distinct drill procedure: pgBackRest verify plus canary table query for pg, snapshot status checks for etcd, gzip integrity check for rancher, and restic check with 5% data-subset re-read plus canary-file restore for nfs and configs. Results are written to a JSON status file on the backup host (`/var/lib/openg2p-backup/.status.json`) and surfaced via the `status` subcommand, daily email reports, and Prometheus metrics. Drills explicitly do not cover network DR, cross-version restores, full cluster rebuilds, or encryption key rotation; those require separate manual exercises.

## Key claims

- The `drill` subcommand runs a weekly verify + dry-run-restore for every enabled backup group, cron-scheduled Sunday 05:00 by default.
- pg drills: `pgbackrest verify` → restore latest full into a timestamped tempdir → optional canary table query on port 55432 → tear down.
- etcd drills: snapshot status check using `etcdctl`/`etcdutl`, with compute fallback via RKE2-bundled tools when the backup-host `etcd-client` is too old; auto-pulls from compute if the local copy is empty.
- rancher drills: SSH to storage node, resolve NFS path via the `openg2p-rancher-backup-store` static PV, confirm latest `*.tar.gz` or `*.tar.gz.enc` is present, non-zero, and passes `gzip -t` (encrypted tarballs cannot be listed with `tar -tzf`).
- nfs drills: `restic check --read-data-subset=5%` plus restore of the `.pvc-mapping.yaml` canary file into a tempdir.
- configs drills: `restic check --read-data-subset=5%` plus restore of the smallest `openg2p`-tagged snapshot into a tempdir.
- objectstore drills (when enabled): restic restore of the latest objectstore-tagged snapshot into a tempdir, confirmed non-empty, then torn down.
- `--read-data-subset=5%` re-reads 5% of actual blob bytes to detect bit-rot while keeping drill runtime modest.
- Drill results are aggregated into `/var/lib/openg2p-backup/.status.json`; possible values are `ok`, `fail`, `disabled`, and `-` (never run).
- A failed drill does NOT roll back the broken backup; the most recent passing `verify` remains the last-known-good.
- Restore drills operate in temp directories on the storage node and never modify production data.
- Drill cadence is configurable via `schedules.drill` in `backup-config.yaml`; the default cron is `0 5 * * 0` (weekly Sunday).
- Quarterly full DR rehearsals — provisioning a fresh sandbox VPC and running the full rebuild runbook — are recommended separately from weekly drills.

## Terminology introduced

- **drill subcommand** — the orchestrator command that runs automated verify-and-dry-run-restore across all enabled backup groups.
- **canary table** — a Postgres table named in `pg.canary_table` config; the drill starts a temporary Postgres instance and queries it to confirm the restored data is queryable.
- **canary file** — `.pvc-mapping.yaml`, the specific file restored during nfs drills to validate the restic repo is readable.
- **status file** — `/var/lib/openg2p-backup/.status.json`, the JSON file tracking last-run and last-drill timestamps and results per group.
- **`--read-data-subset=5%`** — restic flag that re-reads 5% of blob bytes (not just metadata) to detect bit-rot.
- **compute fallback** — the mechanism by which etcd drills use RKE2-bundled `etcdutl` when the backup host's distro `etcd-client` is too old to parse the snapshot format.
- **full DR rehearsal** — a quarterly manual exercise that provisions a fresh sandbox VPC and runs the full rebuild runbook end-to-end; distinct from weekly drills.

## Cross-references

- Alerting integration (email and Prometheus gauges) — referenced as `alerting.md` in the same backups section.
- Postgres PITR restore — referenced as `restoration/postgres-pitr.md` for cross-version restore guidance.
- Full rebuild runbook — referenced as `restoration/full-rebuild.md` for the quarterly DR rehearsal procedure.
- Backup configuration — `backup-config.yaml` governs group enablement, canary settings, and drill cadence.
- Backup orchestrator script — `openg2p-backup.sh` is the CLI entry point for drills, verify, status, and install subcommands.
- RKE2 — the Kubernetes distribution whose bundled tools provide the etcd compute fallback.
- rancher-backup — the Kubernetes operator whose NFS output the rancher drill validates.

## Notes for synthesis

- The etcd drill's compute-fallback logic (using RKE2-bundled `etcdutl` when the backup-host distro client is incompatible) is a noteworthy operational workaround worth surfacing in any entity page covering etcd backups.
- The canary table feature for pg is optional (gated on `pg.canary_table` being set); an entity or playbook page should note this is a best-practice opt-in, not a default.
- The explicit list of what drills do NOT cover (network DR, cross-version restore, full cluster rebuild, key rotation) is important scope-setting for any DR playbook.
- The `openg2p-rancher-backup-store` static PV naming convention is a concrete implementation detail worth noting in a rancher-backup entity page.
- Prometheus metrics location (`$backup_repo_root/metrics/`) is mentioned but the specific metric names are not documented here; the alerting page would need to be ingested to complete that picture.
