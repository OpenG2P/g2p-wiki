---
title: Backups — OpenG2P Production Backup Automation (README)
type: source
slug: source-gitbook-operations-deployment-backups-readme
sources:
  - gitbook/operations/deployment/backups/README.md
related: []
tags:
  - backups
  - postgresql
  - pgbackrest
  - restic
  - etcd
  - rancher-backup
  - rke2
  - disaster-recovery
  - operations
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: d657211bdc25013ba632e5bd91e75cec16ed1b15232048c6af59256aea4c20fc
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/backups'
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/README.md` — the entry-point overview for the OpenG2P production backup automation (`automation/backups/openg2p-backup.sh` in the deployment repo).

## Summary

OpenG2P production deployments require a dedicated 4th "backup" node on the same VPC, provisioned before go-live, running cron-driven backup coverage across all major components: PostgreSQL via pgBackRest with WAL streaming (~1-minute RPO), etcd via RKE2's built-in snapshot mechanism (6-hour cadence), Kubernetes resources via the rancher-backup operator (nightly), NFS PVC data via restic with UUID-to-PVC mapping sidecars, filesystem state (Wireguard, Nginx, RKE2 TLS) via restic over SSH-tar, and optionally MinIO/S3 object data via rclone+restic. All repos are encrypted at rest. The orchestrator script (`openg2p-backup.sh`) handles install, run, verify, status, wal-health, and daily-report subcommands. It also wires Prometheus textfile metrics, a WAL-health probe (every 5 minutes), optional SMTP alerting, and a PrometheusRule into `cattle-monitoring-system`. Restores are staged into temp directories and require deliberate operator runbook steps — live data is never overwritten automatically.

## Key claims

- Backups are **required for production** and must be configured before go-live; a production deployment is not complete without them.
- The backup node is the **4th node** of the production topology, enabled via `backup_node.enabled: true` in `aws-config.yaml`.
- PostgreSQL RPO is approximately **1 minute** via pgBackRest WAL streaming; RTO is minutes for PITR, tens of minutes for full restore.
- etcd snapshots run every **6 hours**, with 5–10 minute RTO via cluster-reset restore.
- Kubernetes resources (Secrets, CRs, PV/PVCs) are backed up **nightly** via rancher-backup operator, with 5–15 minute RTO.
- NFS data and filesystem state are backed up **daily** via restic.
- Object store backup (`groups.objectstore`) is **opt-in** and off by default.
- All backup repos are **encrypted at rest**; passphrases are held in a p12 keystore model.
- Weekly drills perform per-component verify + dry-run-restore; full cluster-wide disaster-recovery rehearsals are a separate, manual operator activity.
- The setup does **not** implement multi-site or offsite replication by default — a second offsite target must be planned separately via `restic copy` or pgBackRest's secondary repo.
- Default retention is a **6-month window**, sized for a 1 TB backup volume.
- Restoration always targets the same production cluster topology; cross-version or cross-architecture restore is out of scope.

## Terminology introduced

- **pgBackRest** — PostgreSQL backup and WAL archiving tool used for continuous WAL streaming and PITR.
- **restic** — encrypted, deduplicated backup tool used for NFS data, filesystem state, and optionally object store data.
- **rancher-backup operator** — Kubernetes-native backup/restore operator for cluster resources (Secrets, CRs, PV/PVCs).
- **rclone** — cloud storage sync tool used as a read-only mount for MinIO/S3 before restic ingestion.
- **WAL-health probe** — independent 5-minute cron check verifying PostgreSQL WAL archiving is healthy.
- **backup-config.yaml** — the single configuration file governing all backup groups, schedules, retention, passphrase paths, and alerting.
- **groups.objectstore** — opt-in backup group toggle for MinIO/S3 object data (off by default).
- **dead-man's switch** — Prometheus alerting pattern used to detect when backup jobs stop reporting metrics.
- **PITR** — Point-in-Time Recovery; the PostgreSQL restore mode enabled by continuous WAL archiving.

## Cross-references

- Production Automation (`openg2p-aws-provision.sh`, `aws-config.yaml`) — backup node provisioning is an extension of the production infrastructure setup.
- RKE2 — Kubernetes distribution whose built-in etcd snapshot mechanism is used for etcd backups.
- Rancher / Rancher Backup Operator — used for Kubernetes resource backups.
- Prometheus / `cattle-monitoring-system` — target namespace for PrometheusRule and textfile metrics scraping.
- MinIO / S3 — optional object store whose data can be included in backups via rclone+restic.
- Wireguard, Nginx — filesystem-state components whose TLS/config state is captured by restic over SSH-tar.

## Notes for synthesis

- The page describes the backup system at a high level only; detailed configuration, architecture, per-component coverage, restore procedures, and alerting are in sub-pages (`architecture.md`, `what-gets-backed-up.md`, `prerequisites.md`, `configuration.md`, `operations.md`, `drills.md`, `restoration/`, `alerting.md`) — those should be ingested to complete the picture.
- The 3-2-1 rule gap (no offsite copy by default) is explicitly acknowledged by the source; entity pages for the deployment topology should note this as a known limitation requiring operator action.
- The source is self-consistent and unambiguous. Confidence is high for the claims above; RPO/RTO figures are presented as defaults, not guarantees, and depend on `backup-config.yaml` schedule overrides.
