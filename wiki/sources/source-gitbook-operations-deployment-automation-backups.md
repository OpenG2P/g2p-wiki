---
title: 'Backups: OpenG2P Deployment Backup Automation Overview'
type: source
slug: source-gitbook-operations-deployment-automation-backups
sources:
  - gitbook/operations/deployment/automation/backups.md
related: []
tags:
  - backup
  - postgresql
  - etcd
  - kubernetes
  - restic
  - pgbackrest
  - rancher-backup
  - disaster-recovery
  - deployment
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 770833338fddf00770232c8b54b60119dea526b3e00246e2ccad270aaffda0d7
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/automation/backups'
---
## Origin

GitBook page at `gitbook/operations/deployment/automation/backups.md`, the entry-point overview for OpenG2P backup automation (`automation/backups/openg2p-backup.sh`) in the deployment repo.

## Summary

This page introduces the OpenG2P backup automation system for 3-node production installs, centred on a 4th dedicated "backup" node within the same VPC. The system covers four backup domains: PostgreSQL via pgBackRest with WAL streaming (~1-minute RPO), etcd snapshots via RKE2's built-in mechanism, Kubernetes resources via the rancher-backup operator, and NFS data plus filesystem state (Wireguard, Nginx, RKE2 TLS material) via restic. All repositories are encrypted at rest. The stack is opt-in and can be added to an existing 3-node deployment by re-running the AWS provisioner with `backup_node.enabled: true`. Drills run weekly; restores are deliberately staged and require operator intervention — live data is never overwritten automatically.

## Key claims

- A 4th backup node on the same VPC runs all cron-driven backup workloads; it is provisioned separately from the main 3-node platform.
- PostgreSQL is backed up via pgBackRest with WAL streaming, targeting an RPO of approximately 1 minute and RTO of minutes (PITR) to tens of minutes (full restore).
- etcd is snapshotted every 6 hours using RKE2's built-in mechanism, with an RTO of 5–10 minutes via cluster-reset restore.
- Kubernetes resources (Secrets, CRs, PV/PVCs) are backed up nightly (24h RPO) using the rancher-backup operator, with an RTO of 5–15 minutes via a `Restore` CR.
- NFS data and critical filesystem state are backed up daily (24h RPO) via restic; a sidecar manifest maps NFS UUID directories back to their PVC/namespace/app.
- The whole backup stack is opt-in: the 3-node platform runs without backups and backups are added by enabling `backup_node.enabled: true` and running `openg2p-backup.sh install`.
- All backup repos are encrypted at rest using a p12 keystore model for passphrase custody.
- Default retention is a 6-month window assuming a 1 TB backup volume; smaller volumes shorten retention.
- v1 is 1/1/0 against the 3-2-1 rule (one copy, one volume, no offsite); multi-site replication is deferred to a future phase via `restic copy` or pgBackRest secondary repo support.
- Alerting is deferred to Phase 2; v1 exposes status as `/var/lib/openg2p-backup/.status.json` on the backup host.
- Weekly drills perform per-component verify and dry-run-restore; full cluster-wide rehearsals into a sandbox VPC are a manual, separately-scheduled operator activity.
- Restore assumes the same 3-node topology; cross-version or cross-architecture restore is out of scope.

## Terminology introduced

- **pgBackRest** — PostgreSQL backup and restore tool used for WAL streaming and PITR in this stack.
- **WAL streaming** — Write-Ahead Log streaming used with pgBackRest to achieve ~1-minute RPO for PostgreSQL.
- **restic** — backup tool used for NFS data and filesystem state; repos are encrypted at rest.
- **rancher-backup operator** — Kubernetes operator used for backing up and restoring Kubernetes resources (Secrets, CRs, PV/PVCs).
- **backup-config.yaml** — primary configuration file for the backup automation, controlling passphrases, group toggles, retention, and schedules.
- **openg2p-backup.sh** — the orchestrator shell script; supports `install`, `run`, `verify`, `list`, `status` commands.
- **p12 keystore model** — secret custody model for storing backup encryption passphrases.
- **.status.json** — machine-readable status file at `/var/lib/openg2p-backup/.status.json` exposing drill and backup results.
- **backup node** — the dedicated 4th node (same VPC as the 3-node cluster) that runs all backup cron jobs.

## Cross-references

- Three-Node Automation (`three-node-automation.md`) — the 3-node cluster provisioning script that the backup automation complements.
- AWS provisioner (`openg2p-aws-provision.sh`) — used to add the backup node and EBS volume via `backup_node.enabled: true`.
- Sub-pages covering architecture, what gets backed up, prerequisites, configuration, operations, drills, restoration scenarios (Postgres PITR, single PVC, etcd in-place, full rebuild), and alerting (Phase 2).
- RKE2 — Kubernetes distribution whose built-in mechanism provides etcd snapshots.
- Rancher Backup Operator — external integration for Kubernetes resource backup/restore.

## Notes for synthesis

- The page is an index/overview; detailed technical content lives in sub-pages (architecture, configuration, restoration scenarios). Synthesis of those sub-pages is needed for a complete entity or concept page on this backup system.
- The 1/1/0 posture against the 3-2-1 rule is an acknowledged gap; offsite replication support exists in both tools (restic copy, pgBackRest secondary repo) but is not configured in v1 — worth flagging in any disaster-recovery concept or entity page.
- Alerting is explicitly deferred (Phase 2); the status file mechanism is the only current observability hook.
- The restore assumption of same-topology rebuild limits cross-version and cross-architecture scenarios — a gap for any disaster-recovery playbook.
