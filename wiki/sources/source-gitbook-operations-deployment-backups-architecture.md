---
title: Backup Architecture — Tool Choices and Topology
type: source
slug: source-gitbook-operations-deployment-backups-architecture
sources:
  - gitbook/operations/deployment/backups/architecture.md
related: []
tags:
  - backups
  - deployment
  - infrastructure
  - pgbackrest
  - restic
  - rke2
  - kubernetes
  - operations
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 2599f04f91bfac36015233f68d495023beb44c1406728d2803d1523487bca4f4
source_urls:
  - >-
    https://docs.openg2p.org/operations/deployment/infrastructure-setup/backups/architecture
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/architecture.md`, part of the OpenG2P operations/deployment/backups section.

## Summary

This document describes the hybrid backup stack used in OpenG2P deployments, explaining tool choices and what was deliberately rejected. The architecture is pull-based: a dedicated fourth backup node SSHes outward to the three production nodes (reverse proxy, compute/RKE2, and storage/NFS+Postgres) so a compromised production node cannot reach back to erase its own backups. Data-layer complexity is fully delegated to purpose-built tools — pgBackRest for PostgreSQL WAL archiving and PITR, RKE2's built-in etcd-snapshot for etcd, rancher-backup operator for Kubernetes API resources, and restic for NFS data volumes — while a thin orchestrator shell script handles config parsing, SSH orchestration, cron rendering, and drill execution. Key management uses a p12 keystore on the backup host; losing restic or pgBackRest passphrases renders the corresponding backups unrecoverable.

## Key claims

- The backup topology has four node roles: reverse proxy (RP), compute (RKE2), storage (NFS + Postgres), and backup (4th node); the backup node pulls from the other three.
- Pull-based SSH design ensures a compromised production node cannot reach back and delete its own backups.
- pgBackRest is chosen over `pg_dump` because dumps are point-in-time only; WAL archiving provides ~1-minute RPO with PITR via `--type=time --target=`.
- pgBackRest is chosen over Barman because its config is simpler for a single-stanza, one-repo-host setup and parallel WAL push is built in.
- RKE2's built-in `etcd-snapshot` is used rather than etcdctl-based jobs to avoid duplicating the existing snapshot/schedule/cluster-reset mechanism.
- rancher-backup operator is preferred over Velero because Velero requires an always-on S3-compatible store; volume bytes are handled separately by restic on the NFS export.
- rancher-backup backs up arbitrary Kubernetes GVKs (Secrets, ConfigMaps, PV/PVCs, cert-manager, monitoring, Istio, Keycloak, Logging) even though it carries the "rancher-" name prefix.
- rancher-backup writes to a static NFS PV (`openg2p-rancher-backup-store`) rather than dynamic per-helm-revision PVCs, which would rotate empty on every `helm upgrade`.
- restic is chosen over borg/duplicati for NFS and config backups because it ships as a single Go binary (air-gap friendly), is encrypted by default, is content-addressed, and supports backup from stdin for SSH-tar streams.
- The NFS export is mounted read-only on the backup host, preventing an accidental write-back into the live volume.
- Object-store backup (MinIO/S3) is opt-in via `groups.objectstore: true` and uses rclone (read-only mount) feeding into a restic snapshot; it is not Velero and not an offsite replica by itself.
- A sidecar PVC manifest (`<repo>/nfs/.pvc-mapping.yaml`) is written each run to map opaque NFS directory names (UUID-based CSI subdirs) to `(namespace, pvc, app)` triples for restore.
- Custom code in `automation/backups/` is limited to the orchestrator (`openg2p-backup.sh`), utility libraries, per-group lifecycle scripts, metrics/notify/WAL health helpers, a PrometheusRule template, and storage/backup-host role scripts.
- Passphrases for restic repos and pgBackRest are stored as mode-0600 files under `/etc/openg2p-backup/` on the backup host; the orchestrator never commits them to the repo.
- Five secrets are managed in the operator's p12 keystore: `restic.pass`, `pgbackrest.pass`, `etcd-aescbc.key` (optional), `smtp.env` (optional), and `rclone.conf`+`objectstore-restic.pass` (optional, objectstore group only).

## Terminology introduced

- **pgBackRest** — PostgreSQL backup tool providing WAL archiving, parallel full/differential backups, AES-256 encryption, and PITR; chosen as the Postgres backup engine.
- **PITR (Point-in-Time Recovery)** — restore a Postgres database to an arbitrary past timestamp using `--type=time --target=`.
- **rancher-backup operator** — Kubernetes operator that creates encrypted tarballs of curated GVKs on a schedule; not limited to Rancher-managed resources.
- **restic** — content-addressed, encrypted-by-default backup tool used for NFS data and config file backups.
- **rclone** — sync/mount tool used to mount a MinIO/S3 remote read-only before feeding its contents to restic.
- **pull-based backup** — architecture where the backup node initiates SSH sessions outward; production nodes have no credentials to reach the backup host.
- **ResourceSet** — rancher-backup CRD that defines which Kubernetes GVKs to include in a backup.
- **openg2p-backup.sh** — the thin orchestrator shell script; dispatches subcommands (install, restore, wal-health, daily-report) and delegates all data-byte operations to external tools.
- **sidecar PVC manifest** — a `.pvc-mapping.yaml` file written alongside each NFS restic snapshot to map UUID-based directory names to namespace/PVC/app triples.
- **p12 keystore** — file format used to hold all operator secrets (restic, pgBackRest, etcd, SMTP, objectstore credentials) on the backup host.
- **WAL archiving** — continuous shipping of Postgres Write-Ahead Log segments to the pgBackRest repository, enabling sub-minute RPO.
- **etcd-snapshot-schedule-cron** — RKE2 configuration parameter controlling the built-in etcd snapshot schedule.

## Cross-references

- pgBackRest user guide and command reference (external: pgbackrest.org)
- RKE2 backup and restore documentation (external: docs.rke2.io)
- rancher/backup-restore-operator GitHub repository
- Rancher Manager backup/restore docs (external: ranchermanager.docs.rancher.com)
- restic documentation (external: restic.readthedocs.io)
- rclone documentation (external: rclone.org)
- `prerequisites.md` — describes the p12 keystore secret custody model
- `alerting.md` — describes SMTP alerting referenced under optional `smtp.env` secret
- NFS storage node and its export paths
- `cattle-monitoring-system` namespace (Prometheus/monitoring stack)
- Istio, cert-manager, Keycloak, Logging — CRD groups included in rancher-backup ResourceSet
- `roles/storage/configure-pg.sh` — configures pgBackRest client and WAL archiving on the storage node
- `roles/backup-host/install.sh` — bootstraps the fourth backup node

## Notes for synthesis

- The document is self-consistent and detailed; confidence is high.
- The "four-node" topology (RP, RKE2, storage, backup) is the canonical deployment shape described here; entity or playbook pages covering OpenG2P deployment infrastructure should reference this topology.
- The rejected-tools table (Velero, Barman, etcdctl, hand-rolled kubectl, K10) explicitly notes these are out of scope for the OpenG2P open-source baseline — useful context for comparison pages.
- Object-store backup is explicitly opt-in and scoped to environments that run MinIO/S3; this variation should be surfaced in any deployment-topology or backup-configuration entity page.
- The sidecar PVC manifest pattern (UUID-to-app mapping) is a non-obvious operational detail that entity/playbook pages covering restore procedures should call out.
- No contradictions with other known sources detected; this is a standalone architecture document.
