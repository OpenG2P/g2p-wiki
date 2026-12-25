---
title: Backup Architecture — Tool Choices and Topology
type: source
slug: source-gitbook-operations-deployment-backups-architecture
sources:
  - gitbook/operations/deployment/backups/architecture.md
related: []
tags:
  - backup
  - postgresql
  - pgbackrest
  - restic
  - rancher-backup
  - rke2
  - etcd
  - nfs
  - disaster-recovery
  - operations
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: e612a7b4690881f2de7f5e98ff0ca6ea7bb2702c36a260d258646adb710a7822
source_urls:
  - https://docs.openg2p.org/operations/deployment/infrastructure-setup/backups/architecture
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/architecture.md`, part of the OpenG2P operations / deployment / backups section.

## Summary

The OpenG2P backup stack is a pull-based hybrid of well-established tools glued by a thin orchestrator script. A dedicated fourth "backup node" SSHes outward to three production nodes (reverse proxy, RKE2 compute, NFS+Postgres storage) — production nodes can never reach back to erase their own backups. Four data domains are covered by four specialised tools: pgBackRest for PostgreSQL WAL archiving and PITR, RKE2's built-in `etcd-snapshot` for etcd, rancher-backup operator for Kubernetes API objects, and restic for NFS volume data and config files. An optional fifth group (rclone + restic) backs up MinIO/S3 object-store contents when enabled. All custom code is confined to orchestration, config parsing, SSH wiring, and a drill harness; nothing that touches actual data bytes is hand-rolled.

## Key claims

- The architecture is explicitly **pull-based**: the backup node initiates all SSH connections outward; a compromised production node cannot reach back and tamper with backups.
- **pgBackRest** is used (not `pg_dump` or Barman) because it provides WAL streaming for ~1-minute RPO, parallel full/differential backups, AES-256 repo encryption, and point-in-time recovery via `--type=time --target=...`.
- **RKE2's built-in `etcd-snapshot`** is used (not external `etcdctl` jobs) to avoid duplicating the mechanism that RKE2 already owns, including cluster-reset-from-snapshot.
- **rancher-backup operator** is used (not Velero) because Velero requires an always-on S3 store as its primary workflow; rancher-backup covers the actual gap (Kubernetes API objects) with a curated `ResourceSet`, encrypted tarball output, and a schedule, without that dependency.
- rancher-backup writes to a **static NFS PV** (`openg2p-rancher-backup-store`) bound to `/srv/nfs/<cluster>/rancher-backup` — not dynamic per-helm-revision PVCs, which rotate empty on every `helm upgrade`.
- **restic** is used for NFS data (not borg/duplicity) because it is a single Go binary (air-gap friendly), encrypted by default, content-addressed, and supports backup from stdin (used for SSH-tar streams of remote config dirs).
- The NFS export is mounted **read-only** on the backup host so a compromised backup process cannot write into the live NFS volume.
- A **sidecar PVC manifest** (`<repo>/nfs/.pvc-mapping.yaml`) is written each run, joining `kubectl get pv` output against the live NFS file listing, so restore knows which opaque NFS directory maps to which `(namespace, pvc, app)` triple.
- **Key material** (restic passphrase, pgBackRest cipher passphrase, etcd encryption key, optional SMTP and rclone config) is stored in an operator p12 keystore and pushed to the backup host as mode-0600 files under `/etc/openg2p-backup/`; losing the restic or pgBackRest passphrase renders those backups unrecoverable.
- Remote commands run under `sudo bash -lc` with `TERM=dumb` to prevent login-shell profile hooks from polluting captured stdout over non-interactive SSH.
- All custom code lives in `automation/backups/` in the deployment repo: one orchestrator (`openg2p-backup.sh`), a lib layer per group (`pgbackrest`, `etcd`, `rancher`, `nfs`, `configs`, `objectstore`, `restic`, `drills`), and supporting libs for metrics, notify, and WAL health.

## Terminology introduced

- **pgBackRest** — PostgreSQL WAL archiving and PITR backup tool used as the primary Postgres backup mechanism.
- **rancher-backup operator** — Kubernetes operator (from the `backup-restore-operator` project) that produces encrypted tarballs of curated Kubernetes API objects; used here for non-Rancher GVKs too.
- **ResourceSet** — rancher-backup concept defining which GVK groups are included in a backup.
- **restic** — content-addressed, encrypted backup tool used for NFS data and config files.
- **rclone** — sync tool used to mount a MinIO/S3 remote read-only so restic can snapshot object-store contents.
- **sidecar PVC manifest** (`.pvc-mapping.yaml`) — per-run YAML file written alongside restic NFS snapshots mapping opaque NFS directory names to `(namespace, pvc, app)` triples for restore orientation.
- **openg2p-rancher-backup-store** — the static NFS PV name provisioned for the rancher-backup operator.
- **`etcd-snapshot-schedule-cron`** — RKE2 config key controlling the built-in etcd snapshot schedule.
- **operator p12 keystore** — the custody artefact holding all backup passphrases and keys for a deployment.
- **`wal-health`** — independent WAL probe subcommand/cron that monitors pgBackRest WAL archiving health.
- **`objectstore` group** — opt-in backup group (toggled by `groups.objectstore: true`) that adds rclone + restic coverage of MinIO/S3 content.

## Cross-references

- OpenG2P deployment repository (`automation/backups/` directory) — where the orchestrator and per-group lib scripts live.
- pgBackRest (external tool) — PostgreSQL WAL backup and PITR.
- RKE2 — Kubernetes distribution whose built-in etcd snapshot mechanism is used.
- rancher-backup operator (`backup-restore-operator` GitHub project) — Kubernetes API object backup.
- restic (external tool) — NFS and config file backup.
- rclone (external tool) — object-store mount for optional object-store backup group.
- NFS storage node — the production storage node whose NFS export is mounted read-only on the backup host.
- Prometheus / Pushgateway — optional metrics sink wired via `metrics.sh` and a deployed `prometheusrule-backup.yaml.template`.
- MinIO / S3 — optional object-store target for the `objectstore` group.
- Prerequisites page (`prerequisites.md`) — defines the p12 keystore and secret custody model.
- Alerting page (`alerting.md`) — describes SMTP notify integration.

## Notes for synthesis

- The document is operations-level and self-contained; it explicitly lists tools considered and rejected with rationale, making it unusually strong source material for any entity page covering the backup subsystem.
- The static NFS PV pattern for rancher-backup (to avoid per-helm-revision PV rotation) is a non-obvious operational decision worth surfacing in any entity page for the backup component.
- The sidecar `.pvc-mapping.yaml` mechanism is custom to this deployment and not part of restic itself — a meaningful distinction for anyone trying to restore NFS data.
- The document references `prerequisites.md` for key custody detail and `alerting.md` for SMTP — those pages should be ingested and cross-linked.
- No mention of offsite / cloud replication in this page; the rclone+restic object-store group backs up *to* the backup host volume, not offsite. This is a gap worth flagging if DR offsite replication is expected.
