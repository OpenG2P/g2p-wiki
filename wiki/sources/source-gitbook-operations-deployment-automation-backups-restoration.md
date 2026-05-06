---
title: 'Restoration: Index of Restore Scenarios'
type: source
slug: source-gitbook-operations-deployment-automation-backups-restoration
sources:
  - gitbook/operations/deployment/automation/backups/restoration.md
related: []
tags:
  - deployment
  - backup
  - restoration
  - disaster-recovery
  - operations
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 59682d7cfc989e9b7a01a7573c9d62c24fe31b262a7c7fe199973b30cabbfef4
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/automation/backups/restoration
---
## Origin

GitBook page at `gitbook/operations/deployment/automation/backups/restoration.md` — the index page for OpenG2P backup restoration scenarios.

## Summary

This source is an index and orientation guide for the four restore scenarios supported by the OpenG2P backup/restore tooling: Postgres PITR, single PVC restore, etcd in-place control-plane recovery, and full cluster rebuild. It establishes the general principles that all restores share — staging before cutover, mandatory `--dry-run`, passphrase dependency, and serialised (non-parallel) execution. The page also prescribes the correct restore ordering for partial-loss and full-rebuild cases and explicitly lists what the automated tooling does not restore: WireGuard client configs, customer-supplied TLS certificates, and off-cluster integrations.

## Key claims

- There are exactly four standard restore scenarios: Postgres PITR (bad migration or accidental DDL), single PVC (one app's data corrupt/wiped), etcd in-place (control plane broken but compute reusable), and full rebuild (hardware destroyed).
- All restores land in a staging directory (`/var/lib/openg2p-backup-restore/` on storage/backup host, or `/tmp/openg2p-*-restore/`) and require an explicit operator cutover — the orchestrator never overwrites live data automatically.
- Every restore subcommand supports `--dry-run`, which prints planned actions without executing them.
- Restores depend on the same passphrases used at backup time; losing the passphrase means losing access to the backup.
- Two restores must never run in parallel, especially across components, because PG, NFS data, and PV/PVC bindings are interdependent.
- The prescribed full-rebuild restore order is: provision nodes → run `openg2p-prod.sh install` → restore Postgres (PITR with `--type=immediate`) → restore Kubernetes resources via rancher-backup `Restore` CR → restore NFS data and reconcile PVC mappings → restart and verify workloads.
- WireGuard peer client-side `.conf` files (containing admin private keys) are not restored automatically — they reside on admin laptops and must be redistributed manually.
- Customer-supplied TLS certificates (`tls.method: provided`) are backed up as installed copies under `/etc/openg2p/certs/`, but originals must be kept separately by the operator.
- Off-cluster integrations (DNS records, external Postgres replicas, customer-side firewalls) require separate restore planning outside this tooling.

## Terminology introduced

- **Postgres PITR** — Point-In-Time Recovery for the OpenG2P Postgres database; used to roll back to a specific moment after a bad migration or accidental data loss.
- **Single PVC restore** — restore of one application's Persistent Volume Claim without touching the rest of the cluster.
- **Etcd in-place** — recovery of a broken Kubernetes control plane by restoring an etcd snapshot and restarting RKE2 with `--cluster-reset`, reusing the existing node and disk.
- **Full rebuild** — disaster-recovery path where nodes are provisioned fresh and all data layers are restored from backup in sequence.
- **`openg2p-prod.sh install`** — the platform installation script used as the first step in a full rebuild to re-establish the base platform before restoring data.
- **Rancher-backup `Restore` CR** — the Kubernetes custom resource used to restore Kubernetes-level resources (deployments, secrets, config maps) during a full rebuild.
- **Sidecar manifest** — used to reconcile NFS data and PV/PVC mappings as part of the full-rebuild sequence.

## Cross-references

- Rancher backup/restore (Kubernetes resource restore via `Restore` CR)
- RKE2 (Kubernetes distribution; `--cluster-reset` flag referenced for etcd recovery)
- Keycloak (named as a common single-PVC restore candidate — realm exports)
- MinIO (named as a common single-PVC restore candidate — bucket data)
- WireGuard (VPN; client configs noted as outside automated restore scope)
- NFS (network file storage; data restored and PVC mappings reconciled as part of full rebuild)
- OpenG2P backup orchestrator (`openg2p-prod.sh`)

## Notes for synthesis

- This page is an index only; the actual procedural detail lives in four child pages (`postgres-pitr.md`, `single-pvc.md`, `etcd-in-place.md`, `full-rebuild.md`) that are referenced but not included in this source. The entity/concept synthesis pass should treat those as separate sources when ingested.
- The staging-directory paths (`/var/lib/openg2p-backup-restore/` and `/tmp/openg2p-*-restore/`) are stated without further explanation of how the cutover is performed — downstream pages likely contain the detail.
- The passphrase dependency is noted as a hard constraint but the key management strategy is not described in this source.
