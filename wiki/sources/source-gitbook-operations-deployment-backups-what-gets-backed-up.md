---
title: What Gets Backed Up — OpenG2P Production Backup Scope
type: source
slug: source-gitbook-operations-deployment-backups-what-gets-backed-up
sources:
  - gitbook/operations/deployment/backups/what-gets-backed-up.md
related:
  - entity-openg2p-deployment
tags:
  - backup
  - operations
  - deployment
  - disaster-recovery
  - postgresql
  - etcd
  - kubernetes
  - rke2
  - restic
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: da086513d23a76c9cf73af78a2622c0f0ff6cc4ce7ed59c129546855c61acb7e
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/backups/what-gets-backed-up
---
## Origin

GitBook page at `gitbook/operations/deployment/backups/what-gets-backed-up.md`, part of the OpenG2P operations/deployment/backups section.

## Summary

This document defines the full backup scope for an OpenG2P production deployment, enumerating eleven distinct backup layers across database, etcd, Kubernetes resources, NFS data, and infrastructure config files. It draws a critical distinction between what `openg2p-prod.sh` can recreate automatically (all Helm-managed resources, operators, CRD schemas) and what must be explicitly backed up because it is generated at runtime or hand-edited (Secrets, CRD instances, PV/PVC bindings, application data in PersistentVolumes, compute-node TLS material, and RP-node config files). The document closes by mapping the backup set to two restore scenarios: an in-place etcd restore for control-plane crashes, and a full rebuild on fresh nodes.

## Key claims

- PostgreSQL is backed up via pgBackRest with a full Sunday backup, differential Mon–Sat, and continuous WAL streaming; retention is 4 full + 7 diff + 30 days WAL.
- etcd snapshots are taken every 6 hours by RKE2's built-in mechanism plus rsync, retaining 28 snapshots (~7 days).
- Kubernetes resources are backed up nightly at 03:00 by the `rancher-backup` operator to an NFS PVC, with restic providing downstream retention of 14 days.
- NFS data is backed up nightly at 03:30 via restic; retention is 7 daily + 4 weekly + 6 monthly; logs and tmp dirs are excluded by default.
- A bare etcd snapshot is insufficient for full cluster recovery because the RKE2 cluster CA (`/var/lib/rancher/rke2/server/tls/`) must also be restored — without it, every kubelet, controller, and webhook is rejected after restore.
- If etcd encryption-at-rest is enabled, the encryption-config key (`/var/lib/rancher/rke2/server/cred/encryption-config.json`) must be backed up or restored Secrets decrypt to garbage.
- Helm release Secrets (`sh.helm.release.v1.*`) must be in the backup; without them, Helm treats the cluster as empty.
- PV/PVC objects must be backed up alongside NFS data; without them, restic-restored NFS folders are orphan UUIDs with no cluster binding.
- A human-readable `.pvc-mapping.yaml` sidecar is generated nightly, recording `nfs_path → (namespace, pvc, size, storage_class, app_label)` so an operator can identify PVC content without booting a cluster.
- The `rancher-backup` ResourceSet captures Secrets (all namespaces except kube-system/kube-public/kube-node-lease), curated CR groups, PV/PVC objects, and ConfigMaps.
- Two restore scenarios exist: Scenario A (same cluster, in-place etcd restore) and Scenario B (full rebuild on fresh nodes layering the resource backup on top of a fresh `openg2p-prod.sh` install).
- Pod-internal scratch state (`emptyDir`, explicitly excluded PVCs), system logs (already in OpenSearch), and Prometheus metrics are explicitly out of scope.

## Terminology introduced

- **pgBackRest** — the PostgreSQL backup tool used for full, differential, and WAL-streaming backups.
- **rancher-backup operator** — the Kubernetes operator that captures Kubernetes resource objects (Secrets, CRs, PVCs, ConfigMaps) to an NFS PVC.
- **ResourceSet** — the rancher-backup operator's configuration object specifying which Kubernetes resource types to include in a backup.
- **restic** — the content-addressable backup tool used for NFS data, WireGuard config, Nginx config, and RKE2 filesystem paths.
- **RKE2** — the Kubernetes distribution used in OpenG2P production (`/var/lib/rancher/rke2/`).
- **RP node** — the reverse-proxy node hosting WireGuard, Nginx, and local CA/dnsmasq config (`/etc/wireguard/`, `/etc/nginx/`, `/etc/openg2p/`).
- **openg2p-prod.sh** — the production automation script that installs the base platform; defines the boundary between what is recreatable and what must be backed up.
- **.pvc-mapping.yaml** — the nightly-generated sidecar file mapping NFS UUID directories to their owning namespace/pod/app metadata.
- **encryption-config.json** — the etcd encryption-at-rest key stored at `/var/lib/rancher/rke2/server/cred/encryption-config.json`.

## Cross-references

- etcd backup and restore (referenced as `restoration/etcd-in-place.md` and a separate etcd backup/restore gitbook page)
- Full rebuild restore guide (referenced as `restoration/full-rebuild.md`)
- Rancher backup operator
- cert-manager (Certificate, Issuer, ClusterIssuer CRs)
- Istio (VirtualService, Gateway, AuthorizationPolicy, PeerAuthentication)
- Keycloak (admin password Secret, SAML auth provider CRD, realms and clients)
- MinIO (mentioned as optional; some environments may install it)
- OpenSearch (receives system logs; explicitly out of scope for backup here)
- Prometheus / monitoring stack (metrics out of scope for backup)
- Helmfile / Helm (Helm release Secrets must be preserved)
- WireGuard (admin VPN config on RP node)

## Notes for synthesis

- The document is self-consistent and detailed; confidence is high.
- The distinction between "recreatable by automation" and "must be explicitly backed up" is load-bearing architectural knowledge — it should be surfaced in any entity page covering OpenG2P deployment or operations.
- The `.pvc-mapping.yaml` sidecar pattern is non-obvious and worth capturing in any entity page about NFS or storage management.
- The claim that OpenG2P uses the host PostgreSQL for Keycloak (rather than an embedded DB) is stated as a parenthetical; worth cross-checking against any Keycloak entity page.
- The two restore scenario split (in-place vs. full rebuild) implies two separate runbook pages exist (`restoration/etcd-in-place.md`, `restoration/full-rebuild.md`) — these should be ingested and linked once available.
