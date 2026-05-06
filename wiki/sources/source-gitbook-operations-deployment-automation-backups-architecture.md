---
title: 'Backup Automation: Architecture'
type: source
slug: source-gitbook-operations-deployment-automation-backups-architecture
sources:
  - gitbook/operations/deployment/automation/backups/architecture.md
related:
  - concept-openg2p-deployment
tags:
  - backup
  - pgbackrest
  - restic
  - rke2
  - etcd
  - rancher-backup
  - deployment
  - operations
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 5e89160612425a08f739aa67184fcdfa183c1fba088b2fa431c5bd0f59016e45
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/automation/backups/architecture
---
## Origin

GitBook page at `gitbook/operations/deployment/automation/backups/architecture.md`, documenting the tool choices and design rationale for the OpenG2P backup automation stack.

## Summary

The OpenG2P backup stack is a pull-based hybrid of four specialist tools — pgBackRest (PostgreSQL WAL archiving), RKE2's built-in etcd-snapshot, the rancher-backup operator (Kubernetes resources), and restic (NFS data and config files) — orchestrated by a thin custom bash script under 2000 lines. A dedicated fourth node (the backup host) SSHes outward to pull data from production nodes; production nodes have no inbound path to the backup host, so a compromised production node cannot erase its own backups. All backup repos are encrypted at rest, with passphrases stored as mode-0600 files under `/etc/openg2p-backup/` on the backup host, sourced from an operator-held p12 keystore. The sidecar PVC manifest mechanism addresses the problem of opaque UUID-named NFS export directories by writing a `kubectl get pv`-derived YAML mapping alongside each restic backup run.

## Key claims

- The backup topology is pull-based: the backup node initiates all transfers; production nodes never connect back to it.
- pgBackRest is used instead of `pg_dump` because it supports WAL streaming (~1-minute RPO) and PITR via `--type=time --target=...`; `pg_dump` only captures a point-in-time snapshot.
- RKE2's built-in `etcd-snapshot-schedule-cron` is used for etcd because duplicating it with `etcdctl` would risk drift; the backup node rsync-pulls the resulting snapshot files.
- rancher-backup operator is used instead of Velero because Velero requires an S3-compatible object store; the deployment has no S3 and adding MinIO was deemed excessive overhead. rancher-backup handles arbitrary GVKs (Secrets, ConfigMaps, PV/PVCs, cert-manager, monitoring, Istio, Keycloak, Logging, and Rancher state).
- restic is used for NFS and config files due to its single Go binary (air-gap friendly), encrypted-by-default repos, content-addressed deduplication, and stdin backup support.
- The NFS export is mounted read-only on the backup host to prevent accidental writes into the live volume.
- Each backup run writes a sidecar `<repo>/nfs/.pvc-mapping.yaml` joining `kubectl get pv -o json` against the NFS file listing, mapping UUID directory names to `(namespace, pvc, app)` triples.
- Three secrets are held in the operator's p12 keystore: `restic.pass` (shared across NFS and configs repos), `pgbackrest.pass`, and optionally `etcd-aescbc.key`; losing any renders the corresponding backups unrecoverable.
- Total custom orchestration code is under 2000 lines of bash across `openg2p-backup.sh`, `lib/utils.sh`, per-group lifecycle libs, and role-specific install scripts.

## Terminology introduced

- **pgBackRest** — PostgreSQL backup tool used for WAL archiving, parallel full/diff backups, AES-256 repo encryption, and PITR restore.
- **rancher-backup operator** — Kubernetes backup operator (also called backup-restore-operator) that captures a curated `ResourceSet` of GVKs as an encrypted tarball on a schedule.
- **restic** — Content-addressed, encrypted-by-default backup tool used for NFS data and remote config directory backups.
- **sidecar PVC manifest** — A YAML file (`<repo>/nfs/.pvc-mapping.yaml`) written alongside each NFS restic backup that maps UUID-named PV directories to `(namespace, pvc, app)` triples.
- **pull-based backup** — Topology where the backup host initiates all data transfers outward to production nodes; production nodes have no inbound backup-host access.
- **p12 keystore** — Operator-held keystore (referenced in the prerequisites doc) that is the custody source for all backup encryption passphrases.
- **WAL archiving** — PostgreSQL write-ahead log streaming used by pgBackRest to achieve near-continuous backup and PITR capability.
- **PITR** — Point-in-time recovery; pgBackRest supports this via `--type=time --target=...`.
- **RKE2 etcd-snapshot** — Built-in RKE2 mechanism for scheduling etcd snapshots, configured via `etcd-snapshot-schedule-cron`.

## Cross-references

- OpenG2P backup automation orchestrator script (`openg2p-backup.sh`)
- Deployment automation environment (4-node topology: reverse proxy, RKE2 compute, storage/NFS+PG, backup host)
- pgBackRest (external tool, PostgreSQL backup)
- RKE2 (Kubernetes distribution with built-in etcd-snapshot)
- rancher-backup / backup-restore-operator (Kubernetes resource backup)
- restic (NFS and config file backup)
- Prerequisites document (p12 keystore and secret custody)
- cert-manager, monitoring stack, Istio, Keycloak, Logging (backed up as curated GVK groups)

## Notes for synthesis

- The architecture doc explicitly references a `prerequisites.md` file (for p12 keystore details) that should be ingested to complete the key-custody picture.
- The `automation/backups/` directory structure described here (lib files, roles) should be cross-checked against the actual repo content if/when the `repos/` source is ingested.
- The decision table (Velero, Barman, etcdctl, hand-rolled kubectl, K10) is useful context for any entity page covering backup or disaster recovery — it records deliberate rejections, not just choices made.
- "Air-gap friendly" is stated as a restic advantage; this implies the deployment model supports air-gapped environments, which may be relevant to the deployment concepts entity pages.
