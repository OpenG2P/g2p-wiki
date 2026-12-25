---
title: What Gets Backed Up — OpenG2P Production Backup Reference
type: source
slug: source-gitbook-operations-deployment-backups-what-gets-backed-up
sources:
  - gitbook/operations/deployment/backups/what-gets-backed-up.md
related: []
tags:
  - operations
  - backup
  - disaster-recovery
  - postgresql
  - kubernetes
  - rke2
  - restic
  - pgbackrest
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 63ba1a8053d3a875a2bca9a6ac3c630a9f9e43e252fae1761856152993451a9e
source_urls:
  - https://docs.openg2p.org/operations/deployment/infrastructure-setup/backups/what-gets-backed-up
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/what-gets-backed-up.md`, part of the OpenG2P operations / deployment / backups section.

## Summary

This document is the authoritative per-component backup reference for an OpenG2P production deployment. It provides a table of every backed-up layer — PostgreSQL, etcd, Kubernetes resources, NFS data, RKE2 TLS/credential/config material, RP-node configs, and optional object storage — with the tool, source path, schedule, and retention for each. It distinguishes what survives a fresh `openg2p-prod.sh` install (Helm-managed resources, operators, CRD schemas) from what is irreversibly lost without explicit backup (Secrets, runtime CRD instances, PV/PVC objects, operator-mutated ConfigMaps, and PV data). The page also documents two restore scenarios — same-cluster etcd recovery and full rebuild on fresh nodes — and explains the rationale for each backup path, including why a bare etcd snapshot is insufficient without the RKE2 TLS CA and encryption-config.

## Key claims

- PostgreSQL is backed up via pgBackRest with a full weekly, differential daily, and continuous WAL streaming schedule; retention is 4 full + 7 diff + 30 days WAL.
- etcd snapshots are taken every 6 hours by the RKE2 built-in mechanism plus rsync; 28 snapshots (~7 days) are retained.
- Kubernetes resources are captured by the `rancher-backup` operator as encrypted `*.tar.gz.enc` tarballs on a static NFS PV, nightly at 03:00, with 14-day operator retention supplemented by downstream restic retention.
- NFS data is snapshotted by restic (NFS export read-only mount) nightly at 03:30; retention is 7 daily + 4 weekly + 6 monthly.
- RP-node paths (`/etc/wireguard`, `/etc/nginx`, `/etc/openg2p`) and RKE2 server paths (`tls/`, `cred/`, `token`, `/etc/rancher/rke2`) are all captured nightly at 03:30 by restic over SSH-tar.
- Object store (MinIO/S3) backup is opt-in via rclone RO mount + restic, nightly at 04:00, and only activates when `groups.objectstore: true`.
- WAL health probes run every 5 minutes and emit alerting metrics only — they are not a backup.
- All Helm-managed Deployments, Services, base ConfigMaps, CRD schemas, and operators are recreated by re-running `openg2p-prod.sh`; they do not need backup.
- Kubernetes Secrets (TLS certs, DB passwords, JWT signing keys, Helm release Secrets) are captured by the `rancher-backup` ResourceSet across all namespaces except kube-system, kube-public, and kube-node-lease.
- Helm release Secrets (`sh.helm.release.v1.*`) must be backed up; without them Helm believes nothing is installed.
- PV and PVC objects are backed up by `rancher-backup` plus an NFS sidecar manifest (`.pvc-mapping.yaml`) generated nightly that maps `nfs_path → (namespace, pvc, size, storage_class, app_label)` for human-readable recovery.
- Restoring etcd without the matching RKE2 cluster CA (`/var/lib/rancher/rke2/server/tls/`) causes every kubelet, controller, and webhook to be rejected because their certs were signed by the original CA.
- If etcd encryption-at-rest is enabled, `encryption-config.json` must be restored or recovered Secrets decrypt to garbage.
- Pod-internal scratch state (`emptyDir`, excluded PVCs), system logs (already in OpenSearch), and Prometheus metrics are explicitly out of scope.
- Two restore paths exist: Scenario A (same-cluster etcd in-place restore) and Scenario B (full rebuild on fresh nodes with helmfile re-run + resource backup overlay).

## Terminology introduced

- **pgBackRest** — the PostgreSQL backup tool used for full/differential/WAL backups.
- **WAL streaming** — continuous PostgreSQL write-ahead log archiving; provides point-in-time recovery granularity beyond scheduled snapshots.
- **rancher-backup operator** — the in-cluster Kubernetes operator that captures resource-level backup (Secrets, CRD instances, PVCs, ConfigMaps) via a `Schedule` CR.
- **ResourceSet** — a `rancher-backup` custom resource that defines which resource types and namespaces to include in a backup.
- **restic** — the content-addressed backup tool used for NFS data, object store, and RP/RKE2 config backups.
- **rclone** — used to read-only mount object storage for feeding into restic.
- **NFS sidecar manifest (`.pvc-mapping.yaml`)** — a nightly-generated human-readable map of NFS directory UUIDs to their owning namespace/PVC/app, enabling operators to identify orphaned directories during restore.
- **openg2p-prod.sh** — the production automation script that installs the base OpenG2P platform via Helm/helmfile.
- **etcd encryption-config (`encryption-config.json`)** — the key file for etcd encryption-at-rest; must be restored alongside the etcd snapshot.
- **Scenario A / Scenario B restore** — the two canonical restore paths: same-cluster etcd recovery vs. full rebuild on fresh nodes.

## Cross-references

- RKE2 — the Kubernetes distribution whose built-in etcd snapshot mechanism and server-path layout are central to the backup design.
- Rancher — its bootstrap Secret, user CRs, GitOps repos, and SAML auth provider config are all listed as runtime CRD instances requiring backup.
- Keycloak — admin password Secret and (when using the operator pattern) realm/client CRs require backup; also noted that OpenG2P uses the host PostgreSQL rather than Keycloak's embedded DB.
- Istio — `VirtualService`, `Gateway`, `AuthorizationPolicy`, `PeerAuthentication` CRs are runtime instances that must be captured.
- cert-manager — `Certificate`, `Issuer`, `ClusterIssuer` CRs are runtime instances; losing them means TLS cert regeneration requires intact Issuer config.
- MinIO / S3 — optional object store covered by the opt-in rclone+restic path.
- OpenSearch — system logs are sent here; explicitly out of backup scope for this document.
- Prometheus — cluster metrics are stored by the monitoring stack; restore of metrics is out of scope.
- Etcd in-place restore — cross-referenced as `restoration/etcd-in-place.md`.
- Full rebuild restore — cross-referenced as `restoration/full-rebuild.md`.

## Notes for synthesis

- The distinction between "recreated by automation" and "must be explicitly backed up" is the core design principle of this document; entity pages covering deployment and operations should reflect this two-tier mental model.
- The NFS sidecar `.pvc-mapping.yaml` is a non-obvious artefact worth capturing in any entity page covering NFS-backed storage or PVC lifecycle — it is the human-readable bridge between UUID directories and application ownership.
- The `encryption-config.json` dependency is a subtle but critical single point of failure for etcd-encrypted clusters; any synthesis pass covering security or disaster recovery should flag this.
- The document implies but does not fully specify how `rancher-backup` ResourceSet membership is defined (`manifests/rancher-backup-resourceset.yaml`); the entity or playbook synthesis pass should point at that file for authoritative coverage.
- Object store backup is explicitly opt-in and disabled by default; this is a gap risk for environments that deploy MinIO but leave `groups.objectstore: false`.
