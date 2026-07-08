---
title: Backup Stack Architecture
type: source
slug: source-gitbook-operations-deployment-backups-architecture
sources:
  - gitbook/operations/deployment/backups/architecture.md
related:
  - entity-openg2p-deployment
tags:
  - backup
  - postgresql
  - kubernetes
  - rke2
  - pgbackrest
  - restic
  - operations
  - deployment
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 5e89160612425a08f739aa67184fcdfa183c1fba088b2fa431c5bd0f59016e45
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/backups/architecture'
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/architecture.md`, part of the OpenG2P operations / deployment / backups section.

## Summary

The OpenG2P backup stack uses a four-node topology (Reverse Proxy, Compute/RKE2, Storage/NFS+PG, dedicated Backup node) with a pull-based design: the backup node SSHes outward to production nodes so a compromised production host cannot erase its own backups. Four tools are delegated the heavy lifting — pgBackRest for PostgreSQL WAL archiving and PITR, RKE2's built-in `etcd-snapshot` for etcd, `rancher-backup` operator for curated Kubernetes resource tarballs, and `restic` for NFS data and config files. All tool choices are explicitly justified against rejected alternatives. The total custom bash orchestration is under 2 000 lines and lives in `automation/backups/` of the deployment repo.

## Key claims

- Pull-based model: the backup node initiates SSH outward; production nodes never reach back into the backup node.
- pgBackRest is chosen over `pg_dump` because dumps are point-in-time only; WAL archiving is required for ~1-minute RPO. pgBackRest provides WAL streaming, parallel full/diff backups, AES-256 repo encryption, and PITR via `--type=time --target=...`.
- pgBackRest is chosen over Barman due to simpler config for the single-stanza/single-repo-host shape and built-in parallel WAL push.
- RKE2's built-in `etcd-snapshot-schedule-cron` is used rather than external etcdctl jobs to avoid duplicating the mechanism that already includes cluster-reset-from-snapshot.
- rancher-backup operator is chosen over Velero because Velero requires an S3-compatible object store (MinIO adds unwanted moving parts) and Velero's strength is volume snapshots, which are handled separately via restic on the NFS export.
- rancher-backup backs up Secrets, ConfigMaps, PV/PVCs, and curated CRD groups (cert-manager, monitoring, Istio, Keycloak, Logging) — not only Rancher-specific state.
- restic is chosen over borg/duplicati for its single Go binary (air-gap friendly), encrypted-by-default, content-addressed dedup, and stdin backup support.
- The NFS export is mounted **read-only** on the backup host to prevent a compromised backup process from writing into the live volume.
- A sidecar PVC manifest (`.pvc-mapping.yaml`) is written alongside each restic backup, joining `kubectl get pv -o json` output against the live NFS file listing so that UUID-named export directories can be mapped back to `(namespace, pvc, app)` triples at restore time.
- Three secrets must be in operator custody: `restic.pass` (one passphrase for both NFS and configs restic repos), `pgbackrest.pass`, and `etcd-aescbc.key` (if etcd encryption-at-rest is enabled). Loss of any of these renders the corresponding backups unrecoverable.
- All three key files are stored mode-0600 under `/etc/openg2p-backup/` on the backup host and are never committed to the repo.

## Terminology introduced

- **pgBackRest** — PostgreSQL backup tool providing WAL archiving, parallel incremental backups, AES-256 encryption, and PITR; the chosen alternative to `pg_dump` and Barman.
- **rancher-backup operator** — Kubernetes operator that produces encrypted tarballs of curated GVK resource sets on a schedule; the chosen alternative to Velero.
- **restic** — content-addressed, encrypted backup tool used for NFS data and remote config directories; chosen for its single-binary air-gap friendliness.
- **Sidecar PVC manifest** — a YAML file written alongside each NFS backup that maps PV UUIDs to `(namespace, pvc, app)` triples; stored as `.pvc-mapping.yaml` inside the restic repo.
- **p12 keystore** — operator-held keystore (referenced in `prerequisites.md`) that holds all three backup passphrases/keys.
- **PITR** — Point-In-Time Recovery; achieved via pgBackRest's `--type=time --target=...` restore flag.
- **Pull-based backup** — architecture pattern where the backup node initiates outbound SSH connections to production nodes, preventing production nodes from accessing or deleting backup data.

## Cross-references

- OpenG2P deployment repo (`automation/backups/` directory) — contains the orchestrator script `openg2p-backup.sh`, per-group lifecycle libs, and the `roles/` scripts.
- RKE2 — the Kubernetes distribution whose built-in etcd snapshot mechanism is used.
- Rancher / rancher-backup-restore-operator — upstream of the rancher-backup component.
- pgBackRest upstream documentation (`pgbackrest.org`).
- restic upstream documentation (`restic.readthedocs.io`).
- `prerequisites.md` (same gitbook section) — defines the p12 keystore and secret custody model.

## Notes for synthesis

- The source explicitly enumerates rejected tools with reasons; this decision table is valuable for entity and concept pages covering the backup/DR domain.
- The `automation/backups/` path is relative to an unnamed "deployment repo" — the synthesis pass should resolve which OpenG2P repository this refers to (likely `openg2p-deployment` or similar) and cross-reference accordingly.
- The ~1-minute RPO claim for PostgreSQL is stated as a design target, not a measured SLA; flag as `medium` confidence if used in a derived entity page.
- The read-only NFS mount on the backup host is an important security invariant worth capturing in any entity or concept page about the backup system.
