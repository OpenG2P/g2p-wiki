---
title: Full Rebuild — Disaster Recovery Runbook
type: source
slug: >-
  source-gitbook-operations-deployment-automation-backups-restoration-full-rebuild
sources:
  - gitbook/operations/deployment/automation/backups/restoration/full-rebuild.md
related: []
tags:
  - disaster-recovery
  - backup
  - restore
  - kubernetes
  - postgresql
  - nfs
  - aws
  - deployment
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 21e7c754e587f11fa1e92cfb438bba1ba1e5e0cb40b9b2f1701d447e06f4d9ef
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/automation/backups/restoration/full-rebuild
---
## Origin

GitBook page at `gitbook/operations/deployment/automation/backups/restoration/full-rebuild.md` — the full-rebuild disaster recovery runbook for OpenG2P production deployments.

## Summary

This runbook covers the nine-step procedure to rebuild an OpenG2P deployment from scratch after catastrophic node loss (destroyed instances, hardware failure, or region-down event). It requires the original configuration files (`aws-config.yaml`, `prod-config.yaml`, `backup-config.yaml`), all keystore passphrases, and a surviving backup repository. The steps proceed sequentially: provision fresh nodes, run the production installer, reinstall backup tooling, then restore PostgreSQL via pgbackrest, Kubernetes resources via a rancher-backup `Restore` CR, NFS PVC data via restic, and optionally platform-level identity configs (Wireguard keys, local CA). The document quantifies expected data loss (up to 24 h for NFS, from last PG backup for Postgres) and empirical time-to-recovery (45–90 minutes on AWS with standard sizing). Recovery is impossible if the backup host itself is destroyed, a gap the document explicitly flags as a Phase 2 improvement via 3-2-1 backup architecture.

## Key claims

- Recovery requires the original `aws-config.yaml`, `prod-config.yaml`, `backup-config.yaml`, all three keystore passphrases (`restic.pass`, `pgbackrest.pass`, `etcd-aescbc.key`), Wireguard admin client `.conf` files, and customer-supplied TLS files if applicable.
- Wireguard admin `.conf` files are intentionally excluded from backups — they must be gathered manually before recovery starts.
- If the backup host is also destroyed, recovery is not possible; this single-point-of-failure is acknowledged and deferred to a Phase 2 3-2-1 architecture.
- PostgreSQL is restored with `./openg2p-backup.sh restore --component pg`; the restored data directory is staged at `/var/lib/openg2p-backup-restore/pg-<ts>/` before a separate cutover step.
- Rancher-backup `Restore` CR restores Secrets (including Helm release secrets), CRs (Rancher state, cert-manager, Istio, Keycloak realms if operator-managed, monitoring rules), and PV/PVC objects with original `claimRef` bindings.
- NFS-backed PVC data is restored per-namespace/PVC using restic; the sidecar manifest at `/var/lib/openg2p-backup/nfs/.pvc-mapping.yaml` serves as the PVC inventory.
- The preferred NFS UUID mismatch resolution (Option A) is to restore restic data into the path the recreated PV expects, rather than patching the PV spec.
- A fresh install regenerates the local CA, Wireguard server keys, and RKE2 cluster CA; restoring originals is optional and requires an explicit `restore --component configs` step.
- After full rebuild, the first new backup run produces backups tied to the new cluster identity; old backups remain recoverable but reference the prior identity.
- Empirical end-to-end recovery time on AWS t3a.xlarge is 45–90 minutes; the document recommends quarterly DR drills to validate this figure.
- Data loss windows: anything written to PG since the last backup, up to 24 h of NFS writes (nightly cadence), and all in-flight requests at disaster time.

## Terminology introduced

- **`openg2p-aws-provision.sh`** — script that provisions AWS EC2 instances and regenerates `provision-output.yaml` with new IPs.
- **`openg2p-prod.sh`** — production installer script; accepts `--probe`, `--preflight`, and bare run modes.
- **`openg2p-backup.sh`** — backup/restore CLI; subcommands include `install`, `restore`, `run`, `status`.
- **`Restore` CR** — a `resources.cattle.io/Restore` custom resource applied by the rancher-backup operator to replay a backup tarball onto the cluster.
- **`backup-config.yaml`** — configuration file for the backup automation layer, separate from the production and AWS config files.
- **`.pvc-mapping.yaml`** — sidecar manifest at `/var/lib/openg2p-backup/nfs/` that inventories all PVCs managed by the NFS backup component.
- **3-2-1 backup architecture** — referenced as a Phase 2 improvement to address single-backup-host failure risk.

## Cross-references

- OpenG2P production deployment automation (`openg2p-prod.sh`, `aws-config.yaml`, `prod-config.yaml`)
- OpenG2P backup automation (`openg2p-backup.sh`, `backup-config.yaml`)
- Postgres PITR restoration runbook (referenced as `postgres-pitr.md`, Step 4 cutover procedure)
- Single-PVC NFS restore runbook (referenced as `single-pvc.md`, Step 4 push-to-NFS-export procedure)
- Backup architecture overview (referenced as `architecture.md`)
- Quarterly DR drills procedure (referenced as `drills.md#quarterly-full-dr-rehearsal`)
- Rancher backup operator
- RKE2 (Kubernetes distribution used in production)
- pgbackrest (PostgreSQL backup tool)
- restic (backup tool used for NFS/config snapshots)
- Wireguard (VPN used for admin access)
- cert-manager, Istio, Keycloak, MinIO, Prometheus (platform components restored via the runbook)

## Notes for synthesis

- The document explicitly acknowledges a single point of failure: if the backup host is destroyed alongside production nodes, all backups are lost. This is a known gap deferred to a Phase 2 3-2-1 implementation — synthesis of a concept or entity page on backup architecture should surface this limitation prominently.
- The runbook references three sibling documents (`postgres-pitr.md`, `single-pvc.md`, `drills.md`) that should each have their own source pages; cross-links between them should be established once those pages exist.
- NFS UUID mismatch handling (Options A vs B) implies that the NFS PVC provisioner assigns UUIDs at install time that are not preserved across cluster rebuilds — this is an architectural detail worth capturing in any entity page for the storage/NFS layer.
- The time estimates (45–90 min) are empirical from AWS t3a.xlarge; the document explicitly recommends not trusting them without environment-specific validation.
