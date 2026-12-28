---
title: Backups — OpenG2P Production Backup Automation (README)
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
  - kubernetes
  - disaster-recovery
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 1c98bff10fa5495c2f0c35c7b28cdef257dfc415c8da02edd8edb106020310aa
source_urls:
  - 'https://docs.openg2p.org/operations/deployment/infrastructure-setup/backups'
---
## Origin

GitBook page at `operations/deployment/backups/README.md` in the OpenG2P documentation repo; entry point for the backup automation documentation cluster.

## Summary

This page introduces the OpenG2P production backup automation centred on [`automation/backups/openg2p-backup.sh`](https://github.com/OpenG2P/openg2p-deployment/blob/main/automation/backups/openg2p-backup.sh) in the deployment repo. It describes a dedicated 4th "backup" node in the same VPC that runs cron-driven backups covering PostgreSQL (pgBackRest with WAL streaming, ~1-min RPO), etcd (RKE2 snapshots every 6 hours), Kubernetes resources (rancher-backup operator, nightly), NFS data (restic, nightly), and optionally MinIO/S3 object data (rclone + restic). All backup repositories are encrypted at rest. The page documents recovery objectives per component, quick-start installation steps, and the scope of what this automation deliberately does not cover (offsite replication, cross-cluster restore, full DR rehearsal).

## Key claims

- Backup automation lives at [`automation/backups/openg2p-backup.sh`](https://github.com/OpenG2P/openg2p-deployment/blob/main/automation/backups/openg2p-backup.sh) in `openg2p-deployment` repo and is a companion to the production provisioning automation.
- The backup node is the 4th node of the production topology; a production deployment is not complete without it (`backup_node.enabled: true` in `aws-config.yaml`).
- PostgreSQL is backed up via pgBackRest with WAL streaming achieving ~1-minute RPO; full restore RTO is "minutes (PITR), 10s of minutes (full restore)".
- Kubernetes resources are backed up nightly via the rancher-backup operator (Secrets, CRs, PV/PVCs); RTO is 5–15 minutes.
- NFS data and filesystem state (Wireguard, Nginx, RKE2 TLS) are backed up nightly via restic over SSH-tar.
- etcd snapshots use RKE2's built-in mechanism on a 6-hour schedule; RTO is 5–10 minutes.
- Object store (MinIO/S3) backup is opt-in via `groups.objectstore` in `backup-config.yaml` using rclone read-only mount + restic.
- The `install` command wires Prometheus textfile metrics and a PrometheusRule into `cattle-monitoring-system`; Prometheus must separately scrape the backup host.
- Weekly drills run per-component verify and dry-run-restore; full cluster-wide DR rehearsals into a sandbox VPC are manual, separately-scheduled activities.
- Default retention is 6-month window on a 1 TB backup volume.
- The setup does not provide multi-site or offsite replication by default; a 3-2-1 compliant setup requires additional configuration via `restic copy` or a pgBackRest secondary repo.
- Optional encryption-at-rest for Kubernetes Secrets in etcd is available via `--enable-secret-encryption` flag; apiserver restarts (~30–60 s).

## Terminology introduced

- **pgBackRest** — PostgreSQL backup tool used for WAL streaming and PITR in this stack.
- **restic** — backup tool used for NFS data, filesystem state, and optionally object store data; repos are encrypted at rest.
- **rancher-backup operator** — Kubernetes operator used for backing up cluster resources (Secrets, CRs, PV/PVCs).
- **rclone** — sync/copy tool used to mount MinIO/S3 read-only as source for restic object-store backups.
- **backup-config.yaml** — the single configuration file for the backup automation (passphrases, group toggles, retention schedules, alerting).
- **groups.objectstore** — opt-in toggle in `backup-config.yaml` to enable MinIO/S3 object data backup.
- **backup_node.enabled** — toggle in `aws-config.yaml` that provisions the 4th backup node and EBS volume.
- **WAL-health probe** — independent probe run every 5 minutes to verify WAL streaming health; exposes Prometheus metrics.
- **daily-report** — optional morning email summary sent when SMTP is enabled.
- **NFS UUID directory mapping** — a restic sidecar manifest maps NFS UUID directories back to their PVC/namespace/app identity.

## Cross-references

- Production Automation (`automation/production/aws/openg2p-aws-provision.sh`)
- Production infrastructure overview (`infrastructure-setup/`)
- Sub-pages: Architecture, What gets backed up, Prerequisites, Configuration, Operations, Drills, Restoration (Postgres PITR, Single PVC, Etcd in-place, Full rebuild), Alerting
- RKE2 (Kubernetes distribution whose built-in etcd snapshot mechanism is used)
- Rancher / `cattle-monitoring-system` (Prometheus monitoring namespace)
- Prometheus and PrometheusRule CRD
- pgBackRest, restic, rclone (external tools)

## Notes for synthesis

- The page references sub-pages (architecture.md, what-gets-backed-up.md, prerequisites.md, configuration.md, operations.md, drills.md, restoration/\*, alerting.md) that likely exist as sibling GitBook pages; those should be ingested separately to fully populate the backup entity.
- RPO/RTO table values are specific and citable; they should be surfaced on any entity page covering OpenG2P operational characteristics.
- The 3-2-1 rule gap (no offsite by default) is explicitly called out by the source as a known limitation — worth flagging as an open operational concern in any deployment guide.
- The page was auto-truncated in the GitBook description field (`Op` at the end of the description frontmatter suggests truncation); no content appears missing from the body itself.
