---
title: 'Full Rebuild: Disaster Recovery Runbook'
type: source
slug: source-gitbook-operations-deployment-backups-restoration-full-rebuild
sources:
  - gitbook/operations/deployment/backups/restoration/full-rebuild.md
related:
  - entity-openg2p-deployment
tags:
  - disaster-recovery
  - backup
  - restore
  - kubernetes
  - postgresql
  - nfs
  - rancher
  - aws
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 669760344c4157639fcb583052065386296a5fce0d2f8df4abe7028274585458
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/backups/restoration/full-rebuild
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/restoration/full-rebuild.md`, part of the OpenG2P operations deployment backups/restoration section.

## Summary

This runbook covers the complete disaster recovery procedure for the scenario where all production nodes are destroyed or unreachable. It walks through nine sequential steps: provisioning fresh cloud nodes, running the production installer to get a clean platform, reinstalling backup tooling, restoring PostgreSQL data via pgbackrest, restoring Kubernetes resources (Secrets, CRs, PVs/PVCs) via a rancher-backup `Restore` CR, restoring NFS-backed PVC data from restic, optionally restoring original Wireguard and CA identities, bouncing all workloads, and finally re-establishing backup automation. The guide acknowledges explicit data loss windows (PG since last backup, NFS up to 24h) and provides empirical end-to-end timing of 45–90 minutes for a moderate AWS installation.

## Key claims

- Recovery is impossible if the backup host is also destroyed — there is no off-site copy in the current Phase 1 setup; 3-2-1 backup strategy is described as Phase 2 work.
- Three keystore passphrases are required before starting: `restic.pass`, `pgbackrest.pass`, and (if encryption-at-rest was enabled) `etcd-aescbc.key`.
- Wireguard admin client `.conf` files are deliberately excluded from backups and must be gathered separately.
- The production installer (`openg2p-prod.sh`) produces a clean install with no customer data; customer data is layered on top via the restore steps.
- PostgreSQL restore stages data to `/var/lib/openg2p-backup-restore/pg-<ts>/` on the storage node; a separate cutover step (documented in `postgres-pitr.md`) swaps it into the live PG.
- The rancher-backup `Restore` CR recreates Secrets (including Helm release secrets), CRs (Rancher state, cert-manager, Istio, Keycloak realms if operator-managed, monitoring rules), and PV/PVC objects with original `claimRef` bindings.
- NFS restore presents a UUID mismatch problem: the fresh helmfile install creates new NFS UUIDs, while the Restore CR recreates PVs pointing at original UUIDs. The recommended resolution (Plan A) is to restore restic data into the path the recreated PV expects.
- Restoring the `configs` component (Wireguard keys, local CA) is optional — operators may accept regenerating identities and redistributing to admin laptops.
- Empirical AWS timing: provisioning ~5 min, production install 18–25 min, backup install ~5 min, PG restore 5–15 min, Rancher Restore CR 5–10 min, NFS per PVC 1–10 min; total 45–90 min.
- The guide recommends validating these timings quarterly via a DR rehearsal drill.

## Terminology introduced

- **Full rebuild** — disaster recovery procedure starting from zero nodes, as opposed to point-in-time restore on a live cluster.
- **`Restore` CR** — a `restore.resources.cattle.io` custom resource consumed by the rancher-backup operator to apply a backup tarball to a cluster.
- **`backup-config.yaml`** — the configuration file consumed by `openg2p-backup.sh`; distinct from `prod-config.yaml` and `aws-config.yaml`.
- **`provision-output.yaml`** — output artefact of the AWS provisioning script containing new node IPs/addresses.
- **`.pvc-mapping.yaml`** — sidecar inventory file at `/var/lib/openg2p-backup/nfs/` that maps PVCs to their NFS backup paths.
- **configs group** — backup component encompassing Wireguard server keys, local CA, and dnsmasq config on the RP node.

## Cross-references

- Postgres PITR cutover procedure (`postgres-pitr.md`, Step 4) — used during PG restore cutover
- Backup architecture page (`architecture.md`) — referenced for 3-2-1 strategy and Phase 2 scope
- Single-PVC restore guide (`single-pvc.md`, Step 4) — used for pushing NFS data to the live export
- Quarterly DR rehearsal drills (`drills.md`) — for validating full-rebuild timing in real environments
- `openg2p-aws-provision.sh` — AWS provisioning script
- `openg2p-prod.sh` — production platform installer
- `openg2p-backup.sh` — backup/restore CLI

## Notes for synthesis

- The explicit statement that recovery is impossible if the backup host is destroyed is a significant operational risk worth surfacing in any entity or concept page covering backup architecture.
- The NFS UUID mismatch (Step 6) is a non-obvious failure mode that is easily missed; it should be captured in any entity page covering storage or backup-restore flows.
- Timing figures are empirical on `t3a.xlarge` AWS instances; they are illustrative, not guaranteed, and the source explicitly recommends quarterly validation.
- The `etcd-aescbc.key` passphrase requirement implies encryption-at-rest for etcd is a supported but optional configuration — the source doesn't elaborate on this further.
