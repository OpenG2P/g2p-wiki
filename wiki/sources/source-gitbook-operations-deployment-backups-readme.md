---
title: Backups — OpenG2P Production Backup Automation Overview
type: source
slug: source-gitbook-operations-deployment-backups-readme
sources:
  - gitbook/operations/deployment/backups/README.md
related: []
tags:
  - backups
  - operations
  - postgresql
  - kubernetes
  - restic
  - pgbackrest
  - rke2
  - etcd
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 4882c16a46febd64a2785cafec009153aed2d5d62f7ac501c39c1f6b0b32bc29
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/backups'
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/README.md` — the entry-point overview for the OpenG2P backup automation in the deployment repo (`automation/backups/openg2p-backup.sh`).

## Summary

OpenG2P's production backup system runs on a dedicated 4th "backup" node added to the standard 3-node VPC. It uses four tools: pgBackRest (PostgreSQL with WAL streaming, ~1-minute RPO), RKE2's built-in etcd snapshot mechanism (6-hour cadence), the rancher-backup operator (Kubernetes resources, nightly), and restic (NFS data via sidecar manifest + filesystem state via SSH-tar). All repos are encrypted at rest. The backup node is opt-in — it can be added post-deployment via `aws-provision` with `backup_node.enabled: true`. Weekly drills run automated per-component verify and dry-run-restores; full cluster-wide rehearsals are a separate manual operator activity. The v1 system is explicitly single-copy/single-volume (not offsite) and does not include mass alerting — both are deferred to a Phase 2.

## Key claims

- The backup system is a 4th node on the same VPC, distinct from the 3-node compute cluster.
- PostgreSQL is backed up via pgBackRest with WAL streaming, achieving ~1-minute RPO and minutes-to-tens-of-minutes RTO (PITR vs full restore).
- etcd is snapshotted every 6 hours via RKE2's built-in mechanism; RTO is 5–10 minutes.
- Kubernetes resources (Secrets, CRs, PV/PVCs) are backed up nightly via the rancher-backup operator; RTO is 5–15 minutes.
- NFS data is backed up daily via restic with a sidecar manifest that maps NFS UUID directories to PVC/namespace/app; RTO is minutes per PVC, hours for full export.
- Small filesystem state (Wireguard config, Nginx config, RKE2 TLS material) is backed up daily via restic over SSH-tar.
- All backup repos are encrypted at rest.
- Restores are staged into temp dirs and never overwrite live data without an explicit runbook step.
- Weekly drills run per-component verify and dry-run-restore; results are written to `.status.json` on the backup host.
- The system is 1/1/0 against the 3-2-1 rule — one copy, one volume, no offsite — with offsite deferred to a later phase via `restic copy` or pgBackRest's secondary repo support.
- Mass alerting via Prometheus/email/Slack is deferred to Phase 2; v1 exposes status only as `/var/lib/openg2p-backup/.status.json`.
- Default retention is 6 months; assumes a 1 TB backup volume.
- Encryption-at-rest for Kubernetes Secrets in etcd is an optional install step that causes ~30–60s apiserver restart.
- Restore is designed for same-topology rebuild; cross-version or cross-architecture restore is out of scope.

## Terminology introduced

- **pgBackRest** — PostgreSQL backup tool used for WAL streaming and PITR.
- **restic** — general-purpose backup tool used for NFS data and filesystem state.
- **rancher-backup operator** — Kubernetes-native operator used to back up cluster resources.
- **openg2p-backup.sh** — the orchestrator script; subcommands are `install`, `run`, `verify`, `list`, `status`.
- **backup-config.yaml** — configuration file for the backup system (passphrases, group toggles, retention, schedules).
- **p12 keystore model** — the approach for managing backup encryption passphrase secrets.
- **RPO (Recovery Point Objective)** — maximum tolerable data loss window per component.
- **RTO (Recovery Time Objective)** — maximum tolerable downtime per component.
- **3-2-1 rule** — backup best practice: 3 copies, 2 media types, 1 offsite copy (v1 does not satisfy this).
- **PITR (Point-in-Time Recovery)** — PostgreSQL restore to an arbitrary point using WAL logs.
- **Drills** — weekly automated backup verification and dry-run-restore runs.
- **backup node** — the dedicated 4th node that runs the backup cron jobs.

## Cross-references

- Three-Node Automation (infrastructure setup) — the 3-node provisioning script that the backup automation complements.
- AWS provisioning (`openg2p-aws-provision.sh`) — used to add the backup node instance and EBS volume.
- RKE2 — the Kubernetes distribution whose built-in etcd snapshot mechanism is used.
- Rancher Backup Operator — external Rancher project integrated for Kubernetes resource backup.
- Sub-pages referenced: Architecture, What gets backed up, Prerequisites, Configuration, Operations, Drills, Restoration (Postgres PITR, Single PVC, Etcd in-place, Full rebuild), Alerting (Phase 2).

## Notes for synthesis

- This is an overview/index page; the substantive details live in the linked sub-pages (architecture, configuration, restoration scenarios). Entity or concept pages should pull from those sub-pages, not from this one alone.
- The explicit 3-2-1 gap (no offsite copy) is a known, documented limitation — not an oversight. Worth flagging in any deployment-readiness playbook.
- Alerting is explicitly deferred to Phase 2; any entity page covering observability should note this gap.
- The opt-in nature of the backup node (can be added post-deployment) is operationally significant — implementations may go live without backups configured.
