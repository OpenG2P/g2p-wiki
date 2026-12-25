---
title: Full Rebuild — Disaster Recovery Runbook
type: source
slug: source-gitbook-operations-deployment-backups-restoration-full-rebuild
sources:
  - gitbook/operations/deployment/backups/restoration/full-rebuild.md
related: []
tags:
  - operations
  - disaster-recovery
  - backups
  - restoration
  - kubernetes
  - postgres
  - nfs
  - rancher
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 7aed4b810a6f6fb8efe49215a1cf961311db6b514913f2aafdb6c2e42edf32bd
source_urls:
  - https://docs.openg2p.org/operations/deployment/infrastructure-setup/backups/restoration/full-rebuild
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/restoration/full-rebuild.md` — the full-rebuild disaster recovery runbook covering the scenario where all nodes are destroyed or unreachable.

## Summary

This runbook covers the complete disaster recovery path when all production nodes are lost (hardware failure, region-down event). It proceeds in ten steps: provision fresh AWS nodes, run the full production install, re-install backup tooling against the new nodes, restore PostgreSQL via pgBackRest, restore Kubernetes resources via a rancher-backup Restore CR, restore NFS PVC data from restic, optionally restore the object store and platform-level config (Wireguard, nginx, local CA), bounce and verify workloads, and finally re-establish backup automation. A key operational hazard throughout is that new nodes carry new private IPs, so PV NFS server references and app database connection strings (Keycloak, Superset) must be patched to the new storage IP before workloads will function. End-to-end recovery time on standard AWS sizing is empirically 45–90 minutes.

## Key claims

- The disaster scenario assumes nodes are gone; if the backup host is also destroyed, recovery is impossible — backups are gone with it.
- Pre-flight requires: `aws-config.yaml`, `prod-config.yaml`, `backup-config.yaml`, all keystore passphrases (`restic.pass`, `pgbackrest.pass`, `etcd-aescbc.key`, `objectstore-restic.pass` / `rclone.conf`), Wireguard admin client `.conf` files (explicitly not in backups by design), and any customer-supplied TLS cert/key files.
- Wireguard admin client `.conf` files are deliberately excluded from backups; they must be gathered separately before starting.
- Step 1 provisions 3–4 fresh instances; `provision-output.yaml` is regenerated with new IP addresses.
- If the backup host survived, do not provision a new backup node — keep using the existing one and manually update `backup-config.yaml`.
- After a fresh platform install (Step 2), the new Postgres has a system-id that does not match the surviving pgBackRest stanza; `openg2p-backup.sh install` may log pgBackRest error `[028]` and intentionally skip the first full backup — the old repo files must not be deleted.
- An NFS mount I/O error on `/mnt/openg2p-nfs-ro` can occur if the backup host retains a stale systemd automount to the old storage IP; `install --force` rewrites `/etc/fstab` without `x-systemd.automount` and falls back to `/mnt/openg2p-nfs-ro-dr` if the canonical path stays poisoned.
- Rancher restore (Step 5c) must use `--point-in-time <cutoff>` set to before the disaster; without it, the orchestrator may pick a useless post-rebuild nightly backup from the new empty NFS.
- All rancher Restore CRs in a full-rebuild scenario should use `ignoreErrors: true` because the tarball contains PV/PVC definitions with the old NFS server IP, which conflict with the fresh install's immutable NFS PV fields.
- `nfs-csi` PVs cannot be patched (spec is immutable); data is pushed by the orchestrator into the Bound `subDir` path on new storage.
- After restore, Keycloak and Superset will CrashLoop until their ConfigMaps/Secrets are updated to reference the new storage private IP for Postgres.
- Step 10 (re-establish backup automation) produces the first new backup tied to the rebuilt cluster identity; older backups remain recoverable but are tied to the old cluster identity.
- Data loss window: anything written to PG or NFS between the last backup and the disaster; Prometheus history is not in scope.
- Empirical recovery timings on AWS t3a.xlarge: provisioning ~5 min, production install 18–25 min, backup install ~5 min, PG restore 5–15 min, Rancher Restore CR 5–10 min, NFS per-PVC 1–10 min; total 45–90 minutes.
- DR timings should be validated quarterly via the Drills — Quarterly DR Rehearsal procedure.

## Terminology introduced

- **pgBackRest error `[028]`** — "backup and archive info files exist but do not match the database" — expected when install runs against a new Postgres system-id while an old stanza exists; the tooling intentionally skips the first full backup.
- **`--point-in-time <cutoff>`** — in the rancher restore context, a datetime cutoff (not a restic snapshot id) selecting the newest tarball whose filename timestamp is strictly before the cutoff.
- **`ignoreErrors: true`** — a field on the rancher-backup `Restore` CR that allows the operator to proceed past immutable-field conflicts from stale PV definitions in the tarball.
- **Bound `subDir`** — the `nfs-csi` volume attribute identifying the directory path on NFS that a Bound PV maps to; the orchestrator pushes restored data into this path on the new storage node.
- **`*.precrash`** — suffix the orchestrator appends to prior config files on the RP node when restoring platform-level configs (Wireguard, nginx, local CA).
- **`provision-output.yaml`** — regenerated by the AWS provisioning script; authoritative source for new node private IPs after a rebuild.
- **`openg2p-rancher-backup-store`** — the static Kubernetes PV created by `install` for the rancher-backup operator's NFS storage; must always reference the new (current) storage private IP.

## Cross-references

- OpenG2P backup automation (`openg2p-backup.sh`) and its components: `pg`, `rancher`, `nfs`, `objectstore`, `configs`, `etcd`
- pgBackRest (Postgres backup/restore tool)
- Restic (backup tool used for NFS and rancher tarball storage)
- Rancher Backup operator and its `Restore` CR (`resources.cattle.io`)
- RKE2 (Kubernetes distribution)
- Keycloak (IAM/SSO — DB connection must be updated post-rebuild)
- Superset (analytics — SQLAlchemy URI must be updated post-rebuild)
- MinIO / S3 (object store, opt-in component)
- Wireguard (VPN — admin client `.conf` files must be gathered pre-rebuild; server keys are regenerated)
- NFS CSI driver (`nfs-csi` StorageClass)
- Drills — Quarterly DR Rehearsal procedure
- Postgres PITR runbook (Step 4 cutover delegates to `postgres-pitr.md#step-4-cutover`)
- Single-PVC restore runbook (`single-pvc.md`)
- Backups README (`backups/README.md` — "what this does not do" section for offsite/3-2-1 guidance)

## Notes for synthesis

- The runbook reveals that Wireguard client configs are a **deliberately unbackable** artefact — operators must store them out-of-band. This is a meaningful operational constraint worth surfacing in any entity or concept page about the backup system.
- The pgBackRest error `[028]` handling is non-obvious: the automation intentionally skips the first backup rather than re-initialising the stanza, which would destroy the backup data needed for Step 4. This is a subtle safety design decision.
- The NFS stale automount issue (and the `/mnt/openg2p-nfs-ro-dr` fallback path with the `.nfs-mount-point` marker file) represents an operational quirk that evolved over time ("on older installs"); the marker file mechanism is implementation detail worth noting for operator support contexts.
- The `--point-in-time` parameter behaves differently for rancher vs other components (it's a cutoff datetime, not a snapshot id); this asymmetry could confuse operators and may be worth flagging in any concept page on restore selection.
- The Keycloak/Superset IP update requirement (Step 9) is framed as a common failure mode, suggesting it has been encountered in real recoveries — worth highlighting in any operational runbook or entity page for those services.
