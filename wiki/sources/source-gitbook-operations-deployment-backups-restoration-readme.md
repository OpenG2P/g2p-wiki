---
title: 'Restoration: Scenario Index'
type: source
slug: source-gitbook-operations-deployment-backups-restoration-readme
sources:
  - gitbook/operations/deployment/backups/restoration/README.md
related:
  - entity-openg2p-deployment
tags:
  - operations
  - deployment
  - backup
  - restore
  - disaster-recovery
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 5ad76978cb600a169523eee39da6dab591020a53c4caa2ec01b29d472f67373e
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/backups/restoration'
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/restoration/README.md` — the index page for the OpenG2P restoration runbook, covering four restore scenarios and general restore principles.

## Summary

This page is an operator-facing index for choosing the correct restore procedure based on what failed. It documents four scenarios: Postgres PITR (bad migration or accidental data loss), single PVC restore (one app's data is corrupt), etcd in-place (control-plane failure with reusable disk), and full rebuild (hardware destroyed). The page establishes general principles that apply across all scenarios: restores always land in a staging directory before cutover, every subcommand supports `--dry-run`, a passphrase keystore is required, and restores must not run in parallel across components. It also prescribes an ordered restore sequence for both partial loss and full rebuild, and explicitly calls out three categories of things not automatically restored (WireGuard client configs, customer-supplied TLS certs, off-cluster integrations).

## Key claims

- There are exactly four documented restore scenarios: Postgres PITR, Single PVC, Etcd in-place, and Full rebuild.
- Restores always stage to `/var/lib/openg2p-backup-restore/` (storage/backup host) or `/tmp/openg2p-*-restore/` before operator-driven cutover; live data is never overwritten automatically.
- Every restore subcommand supports `--dry-run`, which prints what would happen without executing it.
- Passphrases used at backup time are required for restore; losing them means losing the backup.
- Parallel restores across components are explicitly prohibited due to dependency ordering between PG, NFS data, and PV/PVC bindings.
- For a full rebuild, the prescribed order is: provision nodes + install platform → restore Postgres → restore Kubernetes resources via rancher-backup Restore CR → restore NFS data + reconcile PVC mappings → restart workloads.
- For control-plane recovery without rebuilding, the etcd in-place path restores a snapshot and restarts RKE2 with `--cluster-reset`.
- WireGuard peer client configs (admin private keys) live on admin laptops and are not restored automatically; operators must re-distribute them.
- Customer-supplied TLS certs (when `tls.method: provided`) are captured in backups under `/etc/openg2p/certs/` but originals should also be kept separately by operators.
- Off-cluster integrations (DNS records, external Postgres replicas, customer-side firewalls) require separate restore planning outside this runbook.

## Terminology introduced

- **Postgres PITR** — Point-in-time recovery for the Postgres database, used when rolling back from bad migrations or accidental data loss.
- **Single PVC restore** — Restore of one application's Persistent Volume Claim without affecting the rest of the cluster.
- **Etcd in-place** — Restore of the Kubernetes control-plane etcd snapshot onto the same compute node when the node and disk are still reusable.
- **Full rebuild** — Disaster recovery path starting from fresh node provisioning, then layering backups.
- **rancher-backup Restore CR** — A Kubernetes custom resource used to restore Kubernetes resource state via the Rancher backup operator.
- **openg2p-prod.sh install** — The platform installation script used to bring a fresh cluster to a working state before data restore.
- **Keystore / passphrase** — The set of passphrases required to decrypt encrypted backups, must match those used at backup time.

## Cross-references

- Postgres PITR restore subcommand (detailed runbook at `postgres-pitr.md`)
- Single PVC restore runbook (`single-pvc.md`)
- Etcd in-place restore runbook (`etcd-in-place.md`)
- Full rebuild restore runbook (`full-rebuild.md`)
- Rancher backup operator (external dependency for Kubernetes resource restore)
- WireGuard (network peer config management, partially out of scope for backup/restore)
- MinIO (mentioned as a common single-PVC restore case for bucket data)
- Keycloak (mentioned as a common single-PVC restore case for realm exports)
- NFS data and PV/PVC reconciliation (restore step after Postgres in full rebuild)

## Notes for synthesis

- The page references four sub-pages (`postgres-pitr.md`, `single-pvc.md`, `etcd-in-place.md`, `full-rebuild.md`) that should each be ingested as separate sources if available; this index page alone does not cover the procedural detail of any single scenario.
- The `tls.method: provided` config key implies a configurable TLS provisioning mode in prod-config — worth linking to the deployment configuration entity if one exists.
- The restore order for full rebuild is authoritative and should be captured in any entity or playbook covering disaster recovery.
