---
title: What Gets Backed Up — OpenG2P Deployment Backups
type: source
slug: source-gitbook-operations-deployment-backups-what-gets-backed-up
sources:
  - gitbook/operations/deployment/backups/what-gets-backed-up.md
related: []
tags:
  - backups
  - operations
  - deployment
  - disaster-recovery
  - rke2
  - postgresql
  - restic
  - kubernetes
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 1dc49b6c747497b832d1337fb350cc8cc11a4d0bbe58df2436cd7978b10b6f2a
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/backups/what-gets-backed-up
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/what-gets-backed-up.md`, part of the OpenG2P operations / deployment / backups section.

## Summary

This document provides a per-component table of every backup layer in the OpenG2P 3-node production deployment, along with schedules, retention policies, and the tools used. It explicitly distinguishes what is recreatable by re-running the `openg2p-prod.sh` automation (Helm-managed resources, operators, CRD schemas) from what is irreplaceable at runtime and therefore requires explicit backup (Secrets, CRD instances, PV/PVC bindings, compute-node TLS material, and RP-node config files). It closes with two restore scenarios — in-place etcd recovery on the same cluster and full rebuild on fresh nodes — and notes which restore documents each scenario maps to.

## Key claims

- PostgreSQL is backed up via pgBackRest with a full Sunday backup, daily differentials Mon–Sat, and continuous WAL streaming; retention is 4 full + 7 diff + 30 days WAL.
- etcd snapshots are taken every 6 hours using RKE2's built-in mechanism plus rsync, retaining 28 snapshots (~7 days).
- Kubernetes resources (Secrets, CRD instances, PVCs, ConfigMaps) are captured nightly at 03:00 by the `rancher-backup` operator into an NFS PVC, then further backed up by restic with 14-day operator retention.
- NFS data, Wireguard config, Nginx config, local CA + dnsmasq, and all RKE2 server-side filesystem paths are captured nightly at 03:30 via restic over SSH-tar, with retention of 7 daily + 4 weekly + 6 monthly.
- Re-running `openg2p-prod.sh` recreates all Helm-managed Deployments, Services, ConfigMaps, RBAC, Istio mesh config, monitoring/logging stack base configs, CRD schemas, and operators — none of these need explicit backup.
- Secrets are explicitly **not** recreatable by Helm: they include TLS certs from cert-manager, randomly generated DB passwords, JWT signing keys, ServiceAccount tokens, Rancher's bootstrap secret, the Keycloak admin password, and Helm release Secrets (`sh.helm.release.v1.*`).
- A bare etcd snapshot is insufficient for full recovery because RKE2's cluster CA (`/var/lib/rancher/rke2/server/tls/`) and the etcd encryption key (`/var/lib/rancher/rke2/server/cred/encryption-config.json`) are stored on the compute node filesystem, not in etcd — restoring etcd onto a new CA renders all existing certificates invalid.
- A nightly `.pvc-mapping.yaml` sidecar file records the mapping `nfs_path → (namespace, pvc, size, storage_class, app_label)` so operators can identify orphan UUID directories without a live cluster.
- Two restore scenarios are documented: Scenario A (in-place etcd restore on same cluster, no helmfile re-run) and Scenario B (full rebuild on fresh nodes using `openg2p-prod.sh` + resource-level restore).
- Pod-internal scratch state (emptyDir, excluded PVCs), system logs (forwarded to OpenSearch), and Prometheus metrics are explicitly out of scope for backup.

## Terminology introduced

- **pgBackRest** — tool used for PostgreSQL backups including WAL streaming.
- **RKE2** — the Kubernetes distribution used; its built-in etcd snapshot mechanism is leveraged alongside rsync.
- **rancher-backup operator** — Kubernetes operator that captures resource-level backups (Secrets, CRDs, PVCs, ConfigMaps) into an NFS PVC.
- **restic** — content-addressable backup tool used for NFS data and compute/RP-node filesystem backups.
- **ResourceSet** — rancher-backup operator concept defining which Kubernetes resource types to include in a backup; configured in `manifests/rancher-backup-resourceset.yaml`.
- **`.pvc-mapping.yaml`** — nightly-generated sidecar file mapping NFS UUID directories to their owning namespace/PVC/app.
- **RP node** — the reverse-proxy node, hosting Wireguard, Nginx, and local CA/dnsmasq config.
- **openg2p-prod.sh** — the 3-node production installation automation script; re-running it recreates the Helm-managed base platform.
- **encryption-config.json** — RKE2 etcd encryption-at-rest key; stored at `/var/lib/rancher/rke2/server/cred/`; must be backed up or restored etcd Secrets are unreadable.

## Cross-references

- OpenG2P production deployment automation (`openg2p-prod.sh`)
- RKE2 Kubernetes distribution
- Rancher (clusters, users, RBAC, GitOps repos, Keycloak SAML auth provider)
- cert-manager (Certificate, Issuer, ClusterIssuer CRs)
- Istio service mesh (VirtualService, Gateway, AuthorizationPolicy, PeerAuthentication)
- Keycloak (admin password Secret, operator-managed realms and clients)
- MinIO (mentioned as optional; some environments install it)
- OpenSearch (system log destination; logs are excluded from backup scope)
- Helm / helmfile
- etcd in-place restore procedure (referenced as `restoration/etcd-in-place.md`)
- Full rebuild restore procedure (referenced as `restoration/full-rebuild.md`)

## Notes for synthesis

- The document is tightly scoped to the 3-node production topology; it is unclear which parts apply to smaller or cloud-managed deployments.
- The claim that "OpenG2P uses the host PG" for Keycloak (rather than Keycloak's embedded DB) is asserted inline without a reference — worth verifying against entity pages for Keycloak and PostgreSQL deployment configs.
- The `manifests/rancher-backup-resourceset.yaml` file is mentioned as the canonical list of backed-up CR groups but is not provided in this source; synthesis of a backup entity page should flag this file as a key pointer.
- The NFS restic backup excludes `**/logs/**` and `**/tmp/**` by default; this exclusion list may matter for forensic or audit scenarios and could warrant a note in operational entity pages.
- The two restore scenarios reference sub-pages (`restoration/etcd-in-place.md` and `restoration/full-rebuild.md`) that are separate documents; those should be ingested and cross-linked if not already present.
