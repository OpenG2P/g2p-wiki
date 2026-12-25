---
title: Backups — Operations Deployment README
type: source
slug: source-gitbook-operations-deployment-backups-readme
sources:
  - gitbook/operations/deployment/backups/README.md
related: []
tags:
  - backups
  - operations
  - deployment
  - postgresql
  - etcd
  - kubernetes
  - disaster-recovery
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: dece17a9e15dee3c27e7859270ce040d135c0ab63a621d824eba989f09637964
source_urls:
  - 'https://docs.openg2p.org/operations/deployment/infrastructure-setup/backups'
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/README.md`; the entry-point overview for the OpenG2P backup automation subsystem, referencing [`automation/backups/openg2p-backup.sh`](https://github.com/OpenG2P/openg2p-deployment/blob/main/automation/backups/openg2p-backup.sh) in the `openg2p-deployment` GitHub repository.

## Summary

This page describes the backup-and-restore automation that protects an OpenG2P production cluster. A dedicated 4th "backup" node on the same VPC runs cron-driven backups of every major subsystem: PostgreSQL via pgBackRest with WAL streaming (≈1-minute RPO), etcd snapshots via RKE2's built-in mechanism (every 6 hours), Kubernetes resources via the rancher-backup operator (nightly), NFS data and filesystem state via restic, and optionally MinIO/S3 object data via rclone + restic. All backup repositories are encrypted at rest. The page serves as the top-level index for a set of sub-pages covering architecture, prerequisites, configuration (`backup-config.yaml`), operations commands, weekly drills, restoration scenarios, and alerting. It includes a TL;DR quick-start command sequence and an explicit recovery-objectives table.

## Key claims

- Backups are **required for production** and must be in place before go-live; the backup node is the 4th node of the production topology.
- The platform install and the backup setup are **separate steps**: bring the cluster up first, then provision the backup node (`backup_node.enabled: true`) and run `openg2p-backup.sh install`.
- PostgreSQL is backed up via pgBackRest with WAL streaming, targeting an RPO of approximately 1 minute and an RTO of minutes (PITR) to tens of minutes (full restore).
- etcd snapshots are taken via RKE2's built-in mechanism at 6-hour intervals, with an RTO of 5–10 minutes.
- Kubernetes resources (Secrets, CRs, PV/PVCs) are backed up nightly via the rancher-backup operator, with an RTO of 5–15 minutes.
- NFS data and RP/compute filesystem state (Wireguard, Nginx, RKE2 TLS) are backed up daily via restic, with per-PVC RTO of minutes.
- MinIO/S3 object store backup is opt-in via `groups.objectstore` in `backup-config.yaml`.
- All backup repos are encrypted at rest; passphrases are stored in a p12 keystore model.
- `openg2p-backup.sh install` wires Prometheus textfile metrics, a WAL-health probe, optional SMTP daily/failure mail, and a PrometheusRule into `cattle-monitoring-system`.
- Weekly drills run per-component verify + dry-run-restore; cluster-wide disaster-recovery rehearsals into a sandbox VPC are a separate manual activity.
- Default retention is a 6-month window, assuming a 1 TB backup volume.
- The setup does **not** provide multi-site or offsite replication by default; a secondary offsite target requires manual configuration via `restic copy` or pgBackRest's secondary repo.
- Restores are staged into temp dirs; they never overwrite live data without an explicit operator runbook step.

## Terminology introduced

- **pgBackRest** — PostgreSQL backup and restore tool used for WAL streaming and PITR.
- **WAL streaming** — Write-Ahead Log streaming used to achieve ≈1-minute RPO for PostgreSQL.
- **rancher-backup operator** — Kubernetes operator used to back up and restore Kubernetes resources including Secrets and CRs.
- **restic** — backup program used for NFS data, filesystem state, and (optionally) object store data.
- **rclone** — sync tool used as a read-only mount for MinIO/S3 before restic backup.
- **backup-config.yaml** — the single configuration file governing all backup group toggles, retention settings, schedules, passphrase paths, and monitoring/alerting options.
- **groups.objectstore** — opt-in toggle in `backup-config.yaml` for MinIO/S3 object store backups.
- **p12 keystore model** — secret custody model for backup encryption passphrases.
- **RPO (Recovery Point Objective)** — maximum acceptable data loss window.
- **RTO (Recovery Time Objective)** — maximum acceptable time to restore service.
- **WAL-health probe** — independent probe that checks WAL streaming health, running every 5 minutes.
- **daily-report** — optional morning email report delivered via SMTP when configured.
- **drills** — weekly automated per-component verify + dry-run-restore harness with `.status.json` output.
- **backup node** — the dedicated 4th node in the OpenG2P production topology running backup cron jobs.

## Cross-references

- Production Automation (infrastructure-setup/production-automation) — the platform setup counterpart to the backup automation.
- Production infrastructure overview (infrastructure-setup) — staged rollout context.
- Architecture sub-page — tools selection rationale and what is deliberately not used.
- What-gets-backed-up sub-page — per-component table and rationale.
- Prerequisites sub-page — backup node sizing, network, and secret custody.
- Configuration sub-page — `backup-config.yaml` reference.
- Operations sub-page — `install`, `run`, `verify`, `list`, `status`, `wal-health`, `daily-report`, group toggles.
- Drills sub-page — weekly verify + dry-run-restore harness.
- Restoration sub-pages — Postgres PITR, Single PVC, Etcd in-place, Full rebuild.
- Alerting sub-page — Prometheus dead-man's switch, WAL probes, operator email.
- RKE2 — Kubernetes distribution providing built-in etcd snapshot mechanism.
- Rancher Backup Operator — third-party operator for Kubernetes resource backups.
- Prometheus / `cattle-monitoring-system` — monitoring stack into which backup metrics and rules are wired.

## Notes for synthesis

- This is an index/overview page; the substance is in the sub-pages (architecture, configuration, operations, drills, restoration, alerting). A thorough entity page for the backup subsystem should pull from those sub-pages as well.
- The page explicitly scopes out multi-site/offsite replication and cross-topology restore; these are known gaps for production hardening that may surface in a research queue.
- The recovery objectives table contains specific numeric RPO/RTO claims (e.g., ≈1 min for PostgreSQL) that could conflict with sub-page detail pages if those pages give different figures.
- The opt-in nature of object store backup (`groups.objectstore`) is worth flagging in any entity page — operators may inadvertently leave it disabled.
