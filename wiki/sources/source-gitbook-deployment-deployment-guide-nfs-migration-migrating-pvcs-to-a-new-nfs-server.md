---
title: NFS Migration – Migrating PVCs to a New NFS Server
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-nfs-migration-migrating-pvcs-to-a-new-nfs-server
sources:
  - >-
    gitbook/deployment/deployment-guide/nfs-migration-migrating-pvcs-to-a-new-nfs-server.md
related: []
tags:
  - deployment
  - nfs
  - kubernetes
  - pvc
  - storage
  - migration
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 6a3b8523581e99aa7d2fee37e85af7563da83718585067dcc1bda64b526b8a68
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/nfs-migration-migrating-pvcs-to-a-new-nfs-server
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/nfs-migration-migrating-pvcs-to-a-new-nfs-server.md`, part of the OpenG2P deployment guide section.

## Summary

This document provides a step-by-step procedure for migrating all Persistent Volume Claim (PVC) data from an existing NFS server to a new NFS server and updating a Kubernetes cluster to use the new NFS node. The migration requires stopping all workloads that use the PVCs before copying data to prevent corruption. Data transfer is performed via `rsync` over SSH. After copying, all Kubernetes PersistentVolumes (PVs) are patched using a provided bash script that updates the NFS server IP references in the PV specs and in the CSI `volumeHandle`. Finally, the NFS provisioner storage class is updated with the new IP and workloads are restarted.

## Key claims

- The new NFS server must be configured with the **same export path** as the old server (e.g., `/srv/nfs/openg2p/<env-name>`).
- Passwordless SSH must be set up between the new and old NFS servers before data copy.
- All deployments and statefulsets using PVCs must be **scaled down to zero replicas** before copying data to prevent read/write conflicts.
- Data is copied using `rsync -aADEHU` as the root user, preserving attributes, ACLs, hard links, extended attributes, and timestamps.
- A bash script patches all PVs for specified namespaces: it exports the PV YAML, replaces the `server:` field and any IP address in the `volumeHandle`, deletes the PV (removing finalizers if needed), and re-applies it.
- The NFS CSI YAML (storage class) must be deleted and re-applied with the new NFS IP after PVs are patched.
- Post-migration validation includes confirming PVs point to the new server, verifying pods successfully mount PVCs, and checking data integrity.

## Terminology introduced

- **PVC (Persistent Volume Claim)** — Kubernetes abstraction for requesting storage; data backed by NFS in this context.
- **PV (PersistentVolume)** — Kubernetes cluster-level resource describing a piece of storage; contains the NFS server IP and export path.
- **NFS CSI** — Container Storage Interface driver for NFS used to provision PVs dynamically via a storage class.
- **volumeHandle** — CSI field within a PV spec that encodes the NFS server IP and path; must be updated alongside the `server:` field during migration.
- **export path** — The directory path shared by the NFS server (e.g., `/srv/nfs/openg2p/<env-name>`).

## Cross-references

- Kubernetes (PersistentVolume, PersistentVolumeClaim, StorageClass, Deployment, StatefulSet resources)
- NFS CSI driver / storage class configuration
- OpenG2P Kubernetes cluster environments

## Notes for synthesis

- The patching script deletes PVs in the background and immediately patches finalizers to allow deletion — this is a potentially destructive operation that could cause data loss if misconfigured; synthesis passes covering storage or disaster recovery should flag this risk.
- The document does not specify which NFS CSI driver is in use (e.g., `nfs.csi.k8s.io`); the YAML download step refers to "your NFS storage class" without a canonical source location.
- No rollback procedure is described; if the migration fails partway through, recovery steps are not documented.
- The rsync example uses a hardcoded IP (`172.51.12.117`) that is clearly a placeholder but could confuse readers if taken literally.
