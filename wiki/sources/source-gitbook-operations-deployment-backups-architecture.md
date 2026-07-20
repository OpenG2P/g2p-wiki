---
title: Backup Architecture — Tool Choices and Topology
type: source
slug: source-gitbook-operations-deployment-backups-architecture
sources:
  - gitbook/operations/deployment/backups/architecture.md
related: []
tags:
  - backup
  - deployment
  - operations
  - postgresql
  - kubernetes
  - etcd
  - restic
  - pgbackrest
  - rancher-backup
  - nfs
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 5776bd2acb34b8bc512fe248fa97a81aea6c6d347249011301acb74dcfa33d75
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/backups/architecture'
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/architecture.md`, part of the OpenG2P operations/deployment/backups section.

## Summary

The OpenG2P backup stack is a pull-based hybrid of established specialist tools (pgBackRest, RKE2 built-in etcd snapshots, rancher-backup operator, restic, rclone) orchestrated by a thin custom shell script. The backup node SSHes outward to pull from production nodes; compromised production nodes cannot reach back and erase backups. Custom code is deliberately minimal — restricted to config parsing, SSH orchestration, cron rendering, and drill harness logic — while all data-touching operations are delegated to the specialist tools. Passphrases for all encrypted repos are kept in a p12 keystore on the backup host and are never committed to the repo; losing them renders the corresponding backups unrecoverable. The topology spans four node roles: Reverse Proxy, Compute (RKE2), Storage (NFS + PostgreSQL), and a dedicated 4th Backup node.

## Key claims

- The architecture is **pull-based**: the backup node initiates all transfers; production nodes never push to the backup host.
- Remote commands run under `sudo bash -lc` with `TERM=dumb` to prevent login-shell profile hooks from polluting SSH-captured stdout.
- **pgBackRest** is used for PostgreSQL, providing WAL archiving, parallel full/differential backups, AES-256 encryption, and PITR (`--type=time --target=...`). `pg_dump` was rejected because it cannot provide sub-minute RPO.
- **RKE2's built-in `etcd-snapshot`** mechanism is used for etcd; external etcdctl-based jobs were rejected to avoid duplicating and drifting from the built-in mechanism.
- **rancher-backup operator** is used for Kubernetes API objects (Secrets, ConfigMaps, PV/PVCs, and curated CRD groups including cert-manager, monitoring, Istio, Keycloak, Logging), backing up arbitrary GVKs via a curated `ResourceSet`. Velero was rejected because it requires an always-on S3 store and volume snapshots were already covered by restic on NFS.
- The rancher-backup operator writes to a **static NFS PV** (`openg2p-rancher-backup-store`) rather than dynamic per-helm-revision PVCs, because dynamic PVCs rotate empty on `helm upgrade`. Tarballs are AES-encrypted via an `encryptionConfigSecretName` Secret.
- **restic** is used for NFS data and config files. The NFS export is mounted **read-only** on the backup host so a compromised backup process cannot write into the live NFS volume.
- **rclone + restic** backs up object-store (MinIO/S3) content onto the backup host when `groups.objectstore: true`; this is opt-in, not enabled by default.
- A **sidecar PVC manifest** (`<repo>/nfs/.pvc-mapping.yaml`) is written each backup run, joining `kubectl get pv -o json` output against the NFS file listing to map UUID-named NFS directories to `(namespace, pvc, app)` triples. The jq filter handles both native NFS PVs and CSI PVs.
- Keys live in a p12 keystore: `restic.pass` (shared across NFS and configs repos), `pgbackrest.pass`, optionally `etcd-aescbc.key`, `smtp.env`, `rclone.conf`, and `objectstore-restic.pass`. Pushed to the backup host at install time as mode-0600 files under `/etc/openg2p-backup/`.
- Custom code lives in `automation/backups/` of the deployment repo: one orchestrator (`openg2p-backup.sh`), a lib layer with per-group lifecycle scripts, metrics/notify/wal-health helpers, a PrometheusRule template, and node-role bootstrap scripts.

## Terminology introduced

- **Pull-based backup** — backup node initiates all data transfers; production nodes never push.
- **stanza** — pgBackRest term for a named backup configuration unit (one stanza covers one PostgreSQL cluster).
- **WAL archiving** — PostgreSQL write-ahead log streaming used to achieve ~1-minute RPO between full/differential backups.
- **PITR** — Point-In-Time Recovery; supported via `pgbackrest restore --type=time --target=...`.
- **ResourceSet** — rancher-backup operator CRD defining which Kubernetes GVKs to include in a backup.
- **`openg2p-rancher-backup-store`** — the static NFS PV name used to persist rancher-backup tarballs across helm upgrades.
- **sidecar PVC manifest** — a YAML file written alongside each NFS restic snapshot mapping UUID-named NFS paths to `(namespace, pvc, app)` for restore-time identification.
- **groups** — the orchestrator's concept of togglable backup groups (e.g., `groups.objectstore`), controlling which backup subsystems are enabled.
- **p12 keystore** — the operator's secret-custody mechanism holding all backup passphrases, pushed to the backup host at install time.
- **wal-health** — an independent WAL probe sub-command/cron job monitoring PostgreSQL WAL archiving health separately from the main backup run.

## Cross-references

- pgBackRest (external tool, PostgreSQL backup)
- RKE2 (Rancher Kubernetes Engine 2, the cluster platform)
- rancher-backup operator / backup-restore-operator (Rancher-provided Kubernetes backup CRD)
- restic (external backup tool)
- rclone (external sync/mount tool)
- MinIO / S3 (object storage, opt-in backup target)
- NFS (Network File System, used as both primary storage and backup staging mount)
- Prometheus / Pushgateway (monitoring integration via PrometheusRule and textfile metrics)
- cert-manager, Istio, Keycloak, Logging (CRD groups included in rancher-backup ResourceSet)
- Velero, Barman, etcdctl, K10 (tools explicitly considered and rejected)
- Prerequisites page (referenced for p12 keystore / secret custody details)
- Alerting page (referenced for SMTP notify setup)

## Notes for synthesis

- The source references a `prerequisites.md` page for secret custody details and an `alerting.md` page for SMTP configuration; these should be ingested as separate sources if available.
- The `automation/backups/` path is stated to be in "the deployment repo" but does not name the specific repository; the entity synthesis pass should resolve which OpenG2P deployment repo this refers to (likely `openg2p-deployment`).
- The document states one restic passphrase covers both NFS and configs repos, which is a deliberate simplification — this is a security trade-off worth noting in the entity page (single passphrase compromise affects two repos).
- The rancher-backup `storageLocation` field is noted as "only supports explicit S3" — meaning the NFS PV path is not a `storageLocation` CRD field but rather a PVC mount; this is a subtle distinction that could confuse operators expecting S3-style backup location configuration.
