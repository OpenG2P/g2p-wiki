---
title: NFS Migration – Migrating PVCs to a New NFS Server
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-nfs-migration-migrating-pvcs-to-a-new-nfs-server
sources:
  - >-
    gitbook/deployment/deployment-guide/nfs-migration-migrating-pvcs-to-a-new-nfs-server.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - nfs
  - kubernetes
  - storage
  - migration
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 6a3b8523581e99aa7d2fee37e85af7563da83718585067dcc1bda64b526b8a68
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/nfs-migration-migrating-pvcs-to-a-new-nfs-server
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/nfs-migration-migrating-pvcs-to-a-new-nfs-server.md`, part of the OpenG2P deployment guide.

## Summary

This document is an operational runbook for migrating all Persistent Volume Claim (PVC) data from an old NFS server to a new one and reconnecting a Kubernetes cluster to the new NFS node. The procedure has seven ordered steps: prepare the new NFS server with the same export path, scale down all workloads to quiesce I/O, use `rsync` to copy data from the old node to the new one, patch all PersistentVolume objects in Kubernetes to reference the new NFS IP via a provided bash script, update the NFS CSI storage class provisioner with the new IP, scale workloads back up, and validate data integrity and pod mount success. The script automates the PV patching by iterating over namespaces, exporting each PV's YAML, performing sed substitutions on the server IP and volumeHandle, deleting the PV (with finalizer removal to unblock the deletion), and re-applying the updated manifest.

## Key claims

- The export path on the new NFS server must match the old server exactly (e.g., `/srv/nfs/openg2p/<env-name>`).
- All deployments and statefulsets using PVCs must be scaled to zero before data copy to prevent read/write conflicts.
- Data copy is performed with `rsync -aADEHU` run as root from the new NFS node, pulling from the old node over SSH.
- PersistentVolumes are patched by exporting their YAML, performing `sed` replacement of the old NFS IP, removing finalizers to allow deletion, deleting the PV, and re-applying the modified YAML.
- Both the `spec.nfs.server` field and the IP portion of the `volumeHandle` are updated in the PV YAML during patching.
- The NFS CSI storage class YAML must be re-downloaded, updated with the new IP, and the old storage class deleted before re-applying.
- Validation requires confirming PVs reference the new NFS server, pods successfully mount PVCs, and application data is intact.

## Terminology introduced

- **PVC (Persistent Volume Claim)** — Kubernetes resource used by workloads to request persistent storage; data lives on the NFS server.
- **PV (PersistentVolume)** — Kubernetes resource representing the actual storage volume, containing the NFS server IP in its spec.
- **NFS CSI** — the NFS Container Storage Interface driver used as the storage class provisioner; its YAML references the NFS server IP.
- **volumeHandle** — a field in certain PV specs that encodes the NFS server IP as part of a composite identifier string.
- **finalizers** — Kubernetes metadata fields that block object deletion until explicitly removed; the script patches these away to allow PV deletion during migration.

## Cross-references

- Kubernetes (cluster runtime)
- NFS (Network File System) server
- OpenG2P deployment environments (namespace-scoped)

## Notes for synthesis

- The script hard-codes the assumption that the NFS path and folder name on the new server are identical to the old server — operators must ensure this before running.
- The `sed` pattern for `volumeHandle` (`s/[0-9]\{1,3\}\(\.[0-9]\{1,3\}\)\{3\}#/${NEW_NFS_SERVER_IP}#/g`) only replaces IPs followed by `#`; if the volumeHandle format differs in a deployment, this substitution will silently fail.
- No rollback procedure is documented; the runbook is one-directional.
- No mention of snapshot or backup before migration — a gap worth flagging for production use.
