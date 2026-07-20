---
title: Backup Drills — Weekly Automated Drill Orchestration
type: source
slug: source-gitbook-operations-deployment-backups-drills
sources:
  - gitbook/operations/deployment/backups/drills.md
related: []
tags:
  - backup
  - disaster-recovery
  - operations
  - drills
  - pgbackrest
  - restic
  - etcd
  - rancher
  - nfs
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: d04299d9292c6837b2904108d84bf0d526388d6602818b029abb2d3a949615ef
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/backups/drills'
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/drills.md`, part of the OpenG2P operations > deployment > backups section.

## Summary

The drills document describes the `drill` subcommand of `openg2p-backup.sh`, which runs a weekly automated verify-and-dry-run-restore cycle across every enabled backup group (pg, etcd, rancher, nfs, configs, objectstore). Drills are scheduled by default for Sunday 05:00 — after the nightly backup runs complete — and restore into temporary directories on the storage node without touching production data. Results are aggregated into a JSON status file at `/var/lib/openg2p-backup/.status.json`, surfaced via `status` subcommand, daily-report email, and Prometheus gauges. The document also distinguishes what drills do not cover — network DR, cross-version restores, full cluster rebuilds, and encryption key rotation — and recommends a separate quarterly full-DR rehearsal into a sandbox VPC.

## Key claims

- Drills run `pgbackrest verify` for pg, then restore the latest full backup into a timestamped temp directory; if `pg.canary_table` is configured, a temporary Postgres instance is started on port 55432 and a `SELECT count(*)` is run against the canary table before teardown.
- etcd drill uses `etcdctl`/`etcdutl snapshot status` with a fallback to RKE2-bundled tools when the backup host's `etcd-client` is too old to handle the snapshot format.
- Rancher drill resolves the NFS path via the `openg2p-rancher-backup-store` static PV, then SSH-checks the latest `*.tar.gz` or `*.tar.gz.enc` on the storage node for presence, non-zero size, and (when unencrypted) `gzip -t` integrity; encrypted tarballs cannot be verified with `tar -tzf`.
- NFS and configs drills both use `restic check --read-data-subset=5%` (re-reading 5% of actual blob bytes for bit-rot confidence) followed by a `restic restore` of a canary file into a tempdir.
- The NFS canary file is `.pvc-mapping.yaml`; the configs canary is the smallest snapshot tagged `openg2p`.
- The status file schema has per-component fields: `last_run`, `last_run_result`, `last_run_details`, `last_drill`, `last_drill_result`, `last_drill_details`.
- Drill result codes are `ok`, `fail`, `disabled`, and `-` (never run).
- A failed drill does not roll back the broken backup; the last-good backup remains whatever previously passed `verify`.
- Drill cadence is configurable via `schedules.drill` in `backup-config.yaml`; re-running `install` updates the cron file.
- Drills explicitly do not cover: network partition DR, cross-version restores, full cluster rebuild, and encryption key rotation.
- Quarterly full-DR rehearsal procedure: provision a fresh sandbox VPC with `openg2p-aws-provision.sh` + `openg2p-prod.sh`, then follow the Full rebuild runbook to layer backups onto it.

## Terminology introduced

- **drill subcommand** — the `openg2p-backup.sh drill` command that runs weekly verify + dry-run-restore across all enabled backup groups.
- **canary table** (`pg.canary_table`) — an optional Postgres table name; when set, the pg drill starts a temporary Postgres and queries it to confirm data-level restorability.
- **canary file** — a known small file used as a probe for NFS (``.pvc-mapping.yaml``) and configs (smallest `openg2p`-tagged snapshot) restore verification.
- **read-data-subset=5%** — a restic check flag that re-reads 5% of actual blob bytes to detect bit-rot without reading the full repository.
- **status file** — `/var/lib/openg2p-backup/.status.json` on the backup host; the canonical record of last-run and last-drill outcomes per component.
- **openg2p-rancher-backup-store** — the static PV name used to resolve the NFS path for rancher backup files.
- **schedules.drill** — the cron expression field in `backup-config.yaml` that controls drill frequency.

## Cross-references

- Alerting integration (Prometheus gauges, Alertmanager, email daily-report) — referenced as `alerting.md` sibling page.
- Postgres PITR restoration runbook — referenced for cross-version restore guidance.
- Full rebuild runbook — referenced for quarterly DR rehearsal procedure.
- `openg2p-aws-provision.sh` and `openg2p-prod.sh` — provisioning scripts used in the quarterly rehearsal.
- pgBackRest — the tool used for pg backup verify and restore.
- restic — the tool used for NFS, configs, and objectstore backup verify and restore.
- etcdctl / etcdutl — tools used for etcd snapshot status checks.
- RKE2 — Kubernetes distribution whose bundled etcd tools serve as a fallback when the host's etcd-client is incompatible.
- rancher-backup operator — produces the `*.tar.gz` / `*.tar.gz.enc` files checked by the rancher drill.

## Notes for synthesis

- The objectstore drill is described as "(When enabled)" with no further configuration detail in this page — the trigger condition and configuration key are not specified here; synthesis should flag this as potentially incomplete.
- The distinction between encrypted and unencrypted rancher tarballs (encrypted ones skip `gzip -t`) is a non-obvious operational constraint worth surfacing in any entity page covering rancher backup.
- The temporary Postgres port (55432) is a hardcoded implementation detail that could conflict with other services; worth flagging if a deployment entity page covers port allocation.
- Cross-version restore is explicitly out of scope for drills but no tooling or automation is described for it — synthesis should note this gap when building a DR concept or comparison page.
