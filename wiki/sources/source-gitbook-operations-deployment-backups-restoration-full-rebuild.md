---
title: Full Rebuild — Disaster Recovery Runbook
type: source
slug: source-gitbook-operations-deployment-backups-restoration-full-rebuild
sources:
  - gitbook/operations/deployment/backups/restoration/full-rebuild.md
related: []
tags:
  - disaster-recovery
  - backup
  - restore
  - operations
  - deployment
  - aws
  - kubernetes
  - postgresql
  - nfs
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 21e7c754e587f11fa1e92cfb438bba1ba1e5e0cb40b9b2f1701d447e06f4d9ef
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/backups/restoration/full-rebuild
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/restoration/full-rebuild.md` — the disaster recovery runbook for a full cluster rebuild from backups.

## Summary

This runbook covers the end-to-end procedure for rebuilding an OpenG2P production deployment after a total node loss or region-down event. It assumes the backup host and its restic/pgbackrest repositories have survived. The process has nine steps: provision fresh AWS nodes, run the production install script to get a clean platform, re-install backup tooling pointing at the new nodes, then sequentially restore PostgreSQL data, Kubernetes/Rancher resources (via a `Restore` CR), NFS PVC data, and optionally platform-level identity configs (Wireguard keys, local CA). The runbook closes with workload bouncing, sanity verification, and re-establishing the backup schedule. Empirical end-to-end time on standard AWS sizing is 45–90 minutes.

## Key claims

- Recovery is impossible if the backup host is also destroyed — backups are co-located on it; 3-2-1 off-site replication is flagged as Phase 2 work.
- Three keystore passphrases are required before starting: `restic.pass`, `pgbackrest.pass`, and `etcd-aescbc.key` (if encryption-at-rest was enabled).
- Wireguard admin client `.conf` files are intentionally excluded from backups and must be gathered separately.
- The production install script (`openg2p-prod.sh`) is run first to produce a clean platform with no customer data; backups are then layered on top.
- PostgreSQL is restored via `openg2p-backup.sh restore --component pg`; omitting `--point-in-time` restores the latest backup.
- Kubernetes state is restored via a rancher-backup `Restore` CR, which recreates Secrets (including Helm release secrets), CRs, PV/PVC objects with original `claimRef` bindings, cert-manager resources, Istio configs, and Keycloak realms.
- The rancher-backup Restore CR transitions through `Pending → Running → Done`; errors are diagnosed via `kubectl describe`.
- NFS data dirs are empty after a fresh install; each PVC must be individually restored and pushed to the new storage node's NFS export.
- New NFS UUIDs from the fresh install won't match backup UUIDs; preferred resolution is Plan A (restore data into the path the recreated PV expects).
- Restoring the `configs` group (Wireguard server keys, local CA, dnsmasq) is optional — most operators accept regenerating and re-distributing these.
- Data loss window: anything written to PostgreSQL or NFS (up to 24 h for NFS nightly backups) between last backup and the disaster is unrecoverable.
- Prometheus history is out of scope and not recovered.
- AWS provisioning takes ~5 min, production install 18–25 min, and the full procedure 45–90 min for a moderate-sized installation.
- The runbook references a quarterly DR rehearsal procedure (`drills.md#quarterly-full-dr-rehearsal`) to validate timing numbers against the operator's own environment.

## Terminology introduced

- `openg2p-aws-provision.sh` — script that provisions 3 or 4 AWS EC2 instances and outputs `provision-output.yaml` with new addresses.
- `openg2p-prod.sh` — production install script run with `--probe`, `--preflight`, and bare invocation phases.
- `openg2p-backup.sh` — backup management script; used with `install`, `restore`, `run`, and `status` subcommands.
- `backup-config.yaml` — configuration file for the backup tooling, referencing prod node IPs and the backup host.
- `restic.pass` / `pgbackrest.pass` / `etcd-aescbc.key` — the three keystore passphrases required for restoration.
- `Restore CR` — a `resources.cattle.io` custom resource used by rancher-backup operator to apply a backup tarball to the cluster.
- `.pvc-mapping.yaml` — inventory file at `/var/lib/openg2p-backup/nfs/.pvc-mapping.yaml` listing all PVCs with NFS backup data.
- Plan A / Plan B — two options for handling UUID mismatches between new NFS paths and recreated PV references; Plan A (restore into the expected path) is the default.

## Cross-references

- OpenG2P production AWS provisioning automation (`automation/production/aws/`)
- Backup architecture page (`../architecture.md`) — calls out 3-2-1 as Phase 2 work
- PostgreSQL PITR runbook (`postgres-pitr.md`) — Step 4 cutover procedure reused here
- Single-PVC restore runbook (`single-pvc.md`) — Step 4 NFS push procedure reused here
- Drills runbook (`../drills.md#quarterly-full-dr-rehearsal`) — quarterly DR rehearsal procedure
- Rancher backup operator
- RKE2 (Kubernetes distribution in use)
- pgbackrest (PostgreSQL backup tool)
- restic (general-purpose backup tool for NFS)
- Wireguard (VPN for admin access)
- cert-manager, Istio, Keycloak, MinIO, Prometheus (platform components referenced in verification steps)

## Notes for synthesis

- The runbook explicitly flags 3-2-1 off-site backup replication as not yet implemented ("Phase 2 work"), meaning the current architecture has a single point of failure on the backup host. This is a material gap worth surfacing in any entity or concept page covering backup architecture.
- The NFS UUID mismatch problem (Step 6) implies that PV specs must be patched or data must be precisely placed after a full rebuild — this is a non-obvious operational constraint not surfaced in the normal backup/restore flow.
- The restoration order (PG → Rancher CR → NFS) is load-bearing: restoring Rancher CRs before NFS ensures PV/PVC objects exist before data is pushed, but if done out of order, workloads may crash-loop looking for data. The runbook doesn't explicitly state this dependency; it is implicit in the step ordering.
- Wireguard client `.conf` files being explicitly excluded from backups is a security decision worth noting in any deployment or security concept page.
