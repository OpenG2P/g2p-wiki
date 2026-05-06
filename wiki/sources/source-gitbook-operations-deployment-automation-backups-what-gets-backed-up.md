---
title: What Gets Backed Up — OpenG2P 3-Node Automation
type: source
slug: source-gitbook-operations-deployment-automation-backups-what-gets-backed-up
sources:
  - gitbook/operations/deployment/automation/backups/what-gets-backed-up.md
related: []
tags:
  - backup
  - deployment
  - operations
  - rke2
  - postgresql
  - restic
  - rancher-backup
  - etcd
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 1dc49b6c747497b832d1337fb350cc8cc11a4d0bbe58df2436cd7978b10b6f2a
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/automation/backups/what-gets-backed-up
---
## Origin

GitBook page at `gitbook/operations/deployment/automation/backups/what-gets-backed-up.md`, part of the OpenG2P deployment automation documentation covering the 3-node production setup.

## Summary

This source provides a comprehensive per-component table of what is backed up in the default OpenG2P 3-node automation, along with the rationale for which data must be explicitly preserved versus what can be recreated by re-running the production installer. It distinguishes between Helm-managed resources (which survive a fresh `openg2p-prod.sh` install) and runtime-generated state (secrets, CRD instances, PV/PVC bindings, application data) that cannot be reconstructed automatically. The document catalogues eleven backup layers using a combination of pgBackRest, RKE2's built-in etcd snapshots, the rancher-backup operator, and restic via SSH-tar. It closes by describing two distinct restore scenarios — in-place etcd recovery and full rebuild on fresh nodes — each served by a different subset of the backup set.

## Key claims

- PostgreSQL is backed up via pgBackRest with full backups on Sundays, differential backups Mon–Sat, continuous WAL streaming, and a retention policy of 4 full + 7 diff + 30 days of WAL.
- etcd snapshots are taken every 6 hours by the RKE2 built-in mechanism and rsync'd to the backup node; 28 snapshots (~7 days) are retained.
- Kubernetes resources (including Secrets, CRD instances, PV/PVC objects, ConfigMaps) are backed up nightly at 03:00 by the `rancher-backup` operator using a curated ResourceSet; the operator retains 14 days, with downstream restic retention applied separately.
- NFS data is backed up nightly at 03:30 via restic with a 7-daily + 4-weekly + 6-monthly retention policy; `**/logs/**` and `**/tmp/**` are excluded by default.
- RKE2 TLS material, credentials (including `encryption-config.json`), server tokens, and config files are backed up nightly via restic over SSH-tar with the same retention as NFS.
- The cluster CA (`/var/lib/rancher/rke2/server/tls/`) must be backed up because etcd contents reference certificates signed by it; restoring etcd onto a fresh RKE2 install with a new CA will cause every kubelet, controller, and webhook to be rejected.
- If etcd encryption-at-rest is enabled, `encryption-config.json` must be restored; without it, Secrets restored from etcd decrypt to garbage.
- A nightly NFS sidecar generates `.pvc-mapping.yaml`, a human-readable record of `nfs_path → (namespace, pvc, size, storage_class, app_label)` for every NFS directory, enabling identification of PVC contents without booting a cluster.
- Helm release Secrets (`sh.helm.release.v1.*`) are included in the backup; losing them causes Helm to treat the cluster as having nothing installed.
- All Helm-managed Deployments, Services, base ConfigMaps, Istio mesh config, monitoring/logging base configs, CRD schemas, and operators are recreated by re-running the automation and do not require explicit backup.
- Pod-internal scratch state (emptyDir, container filesystem, explicitly excluded PVCs), system logs (forwarded to OpenSearch), and Prometheus metrics are explicitly out of backup scope.
- Two restore scenarios are defined: Scenario A (in-place etcd restore on the same cluster) and Scenario B (full rebuild on fresh nodes followed by layering the resource-level backup).

## Terminology introduced

- **pgBackRest** — PostgreSQL backup tool used for full, differential, and WAL-streaming backups.
- **WAL streaming** — PostgreSQL Write-Ahead Log continuous archiving, providing point-in-time recovery granularity.
- **rancher-backup operator** — Kubernetes operator that captures resource-level backups using a defined ResourceSet.
- **ResourceSet** — A rancher-backup configuration object that specifies which Kubernetes resource types and namespaces to include in a backup.
- **restic** — Content-addressable backup tool used for NFS data and config file backups over SSH-tar and NFS mounts.
- **RKE2** — The Kubernetes distribution used in the OpenG2P 3-node automation.
- **RP node** — Reverse-proxy node in the 3-node topology, hosting Wireguard, Nginx, and local CA/dnsmasq configs.
- **NFS sidecar / `.pvc-mapping.yaml`** — A nightly-generated manifest mapping NFS directory UUIDs to their owning namespace, PVC, and app label.
- **encryption-config.json** — RKE2 etcd encryption-at-rest key file; required to decrypt Secrets restored from etcd.
- **openg2p-prod.sh** — The production automation installer script for the 3-node OpenG2P environment.

## Cross-references

- RKE2 (the Kubernetes distribution underlying the 3-node cluster)
- rancher-backup operator (Rancher's resource-level backup component)
- Restic (backup tool, used for NFS and config-file layers)
- pgBackRest (PostgreSQL backup tool)
- Keycloak (its admin password Secret and optional operator-managed realms are explicitly called out as needing backup)
- Istio (VirtualService, Gateway, AuthorizationPolicy, PeerAuthentication CRs are runtime state requiring backup)
- cert-manager (Certificate, Issuer, ClusterIssuer CRs and the TLS Secrets they issue require backup)
- Rancher (clusters, users, RBAC bindings, SAML auth provider config are runtime CRD instances requiring backup)
- MinIO (mentioned as a possible PV data tenant)
- OpenSearch (destination for system logs; logs are therefore excluded from backup scope)
- Etcd in-place restore procedure (`restoration/etcd-in-place.md`)
- Full rebuild restore procedure (`restoration/full-rebuild.md`)

## Notes for synthesis

- The document assumes a specific 3-node topology (storage node, compute node, RP/reverse-proxy node, backup node); entity pages for the deployment automation should reflect this topology explicitly.
- The distinction between "what Helm recreates" and "what must be backed up" is the core conceptual contribution of this page; a concept page on backup strategy or disaster recovery for OpenG2P should anchor on this framing.
- Retention policies (4 full + 7 diff + 30 days WAL for PG; 28 etcd snapshots; 14 days rancher-backup; 7d/4w/6m for restic) are described as defaults — implementers may override them; synthesis passes should note this as configurable.
- The `.pvc-mapping.yaml` sidecar mechanism is mentioned here but likely not documented elsewhere yet; flag as a candidate for deeper documentation.
- The restore scenarios reference two sibling pages (`restoration/etcd-in-place.md` and `restoration/full-rebuild.md`) that should be ingested and cross-linked when available.
- No contradiction with other known sources detected; this is a self-contained operational reference.
