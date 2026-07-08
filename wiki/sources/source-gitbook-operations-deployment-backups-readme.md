---
title: Backups — OpenG2P Production Backup Automation (README)
type: source
slug: source-gitbook-operations-deployment-backups-readme
sources:
  - gitbook/operations/deployment/backups/README.md
related:
  - entity-openg2p-deployment
tags:
  - backups
  - postgresql
  - etcd
  - kubernetes
  - restic
  - pgbackrest
  - disaster-recovery
  - operations
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: dfd7ea45398057cfefb58f568680a403a5ca9b065258a28870e89c2139d9df7b
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/backups'
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/README.md` — the entry-point overview for OpenG2P's production backup automation.

## Summary

OpenG2P's production backup system runs on a dedicated 4th node within the same VPC as the cluster, driven by `automation/backups/openg2p-backup.sh`. It covers four distinct components: PostgreSQL via pgBackRest with WAL streaming (~1-minute RPO), etcd via RKE2's built-in snapshot mechanism (6-hour RPO), Kubernetes resources via the rancher-backup operator (24-hour RPO), and NFS data plus critical filesystem state via restic (24-hour RPO). All backup repositories are encrypted at rest. The backup system is a mandatory prerequisite for go-live — it is provisioned as the 4th node of the production topology and installed separately from the platform itself. Weekly drills run per-component verify and dry-run-restore; cluster-wide rehearsals are manual operator activities.

## Key claims

- Backups are required for production and must be in place before go-live; the backup node is the 4th node of the production topology.
- The platform install and backup setup are separate steps: bring the cluster up first, then provision the backup node (`backup_node.enabled: true`) and run `openg2p-backup.sh install`.
- PostgreSQL is backed up via pgBackRest with WAL streaming, achieving approximately 1-minute RPO.
- etcd is backed up via RKE2's built-in snapshot mechanism, achieving 6-hour RPO.
- Kubernetes resources (Secrets, CRs, PV/PVCs) are backed up via the rancher-backup operator on a nightly schedule (24-hour RPO).
- NFS data is backed up via restic with a sidecar manifest that maps NFS UUID directories back to their PVC/namespace/app context.
- Critical filesystem state (Wireguard config, Nginx config, RKE2 TLS material) is backed up via restic over SSH-tar.
- All backup repositories are encrypted at rest.
- Drills run weekly: per-component verify plus dry-run-restore.
- Restores are staged into temporary directories; live data is never overwritten without an explicit operator runbook step.
- v1 keeps one copy on one volume on the backup node — it does not satisfy the 3-2-1 rule; offsite replication is deferred.
- Mass alerting (Prometheus/email/Slack) is deferred to Phase 2; status is exposed as a `.status.json` file on the backup host.
- Default retention is a 6-month window sized for a 1 TB backup volume.
- The orchestrator script supports subcommands: `install`, `run`, `verify`, `list`, `status`, and component group toggles.

## Terminology introduced

- **pgBackRest** — PostgreSQL backup and WAL archiving tool used for PITR and full restores.
- **restic** — content-addressed encrypted backup tool used for NFS data and filesystem state.
- **rancher-backup operator** — Kubernetes operator used to back up and restore cluster resources.
- **backup node** — the dedicated 4th production node that runs and stores all backups.
- **WAL streaming** — PostgreSQL Write-Ahead Logging replication mechanism enabling ~1-minute RPO.
- **RPO (Recovery Point Objective)** — maximum acceptable data loss window per component.
- **RTO (Recovery Time Objective)** — maximum acceptable time to restore per component.
- **backup-config.yaml** — the single configuration file controlling passphrase paths, group toggles, retention, and schedules.
- **p12 keystore model** — the secret custody approach for backup encryption passphrases.
- **drills** — weekly automated verify + dry-run-restore runs; distinct from full cluster-wide rehearsals.

## Cross-references

- Production Automation (`automation/production/`) — the companion script that provisions the cluster; backup automation complements it.
- AWS provisioning (`automation/production/aws/openg2p-aws-provision.sh`) — used to add the 4th backup node and EBS volume.
- rancher-backup operator (external: Rancher documentation).
- restic (external: restic.net documentation).
- RKE2 backup and restore (external: RKE2 documentation).
- pgBackRest (external: pgbackrest.org).
- Sub-pages: Architecture, What gets backed up, Prerequisites, Configuration, Operations, Drills, Restoration (Postgres PITR, Single PVC, Etcd in-place, Full rebuild), Alerting (Phase 2).

## Notes for synthesis

- The RPO/RTO table is authoritative and should be surfaced in any entity page covering production operations or disaster recovery.
- The explicit "1/1/0" acknowledgement (single copy, no offsite) is a known gap the authors flag themselves — worth capturing in the research queue or a comparison page on backup maturity.
- Alerting is deferred to Phase 2; any entity page on observability should note this gap.
- The restore philosophy (staged into temp dirs, never overwrite live) is a cross-cutting design principle worth noting in playbook pages covering disaster recovery.
