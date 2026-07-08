---
title: Restore a PVC from an NFS Folder and Attach it to a Pod
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-restore-a-pvc-from-an-nfs-folder-and-attach-it-to-a-pod
sources:
  - >-
    gitbook/deployment/deployment-guide/restore-a-pvc-from-an-nfs-folder-and-attach-it-to-a-pod.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - kubernetes
  - nfs
  - pvc
  - disaster-recovery
  - storage
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: b3c68e7c974a45a53d68e55da954da0878ca9bb77a46f6edd38f71c54eb73e89
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/restore-a-pvc-from-an-nfs-folder-and-attach-it-to-a-pod
---
## Origin

GitBook deployment guide at `gitbook/deployment/deployment-guide/restore-a-pvc-from-an-nfs-folder-and-attach-it-to-a-pod.md`.

## Summary

This guide describes how to reconnect Kubernetes pods to their existing NFS-backed data after a full cluster crash and rebuild. The procedure involves verifying the NFS data folder is intact, manually creating a PersistentVolume (PV) that points to the original NFS subdirectory, and then deploying services so they auto-bind to the pre-existing PVCs. The guide uses the `nfs.csi.k8s.io` CSI driver for NFS-backed storage with the `nfs-csi` storage class. A critical step is restoring the old Kubernetes secrets alongside the PVs before deploying services, to preserve database credentials and service connectivity.

## Key claims

- After a cluster crash, data in NFS persists and can be reattached by creating a new PV that references the original NFS subdirectory path and binding it to the original PVC name.
- PVs must be created before deploying services so that the service pods automatically bind to the existing PVCs.
- The `pv.yaml` must specify the correct PV name (matching the original), the exact NFS server IP, share path, and subdirectory (which encodes both namespace and PVC identity).
- The `claimRef` block in the PV spec pre-binds the PV to a specific PVC by name and namespace, ensuring correct attachment.
- `persistentVolumeReclaimPolicy: Retain` is used, which preserves the NFS data even if the PVC is deleted.
- Old Kubernetes secrets (database passwords, service credentials) must be restored into the new cluster before deploying services; without them, pods will fail to connect to the restored databases.
- Once the PV is applied, it enters "Available" state; after the service is deployed, the PV transitions to "Bound" automatically.

## Terminology introduced

- **NFS CSI driver** (`nfs.csi.k8s.io`) — the Container Storage Interface driver used to provision NFS-backed PersistentVolumes in OpenG2P Kubernetes deployments.
- **nfs-csi** — the storage class name used for NFS-backed volumes in the OpenG2P deployment environment.
- **volumeHandle** — a compound string in the CSI spec encoding the NFS server host, share path, and subdirectory; uniquely identifies the NFS-backed volume.

## Cross-references

- Kubernetes StatefulSets and Deployment pods that use persistent storage (e.g., PostgreSQL pods such as `pbms-postgresql-0`)
- NFS server used as the storage backend for the OpenG2P cluster's storage class
- Helm chart values / service credential secrets (Odoo, PostgreSQL) that must be restored alongside PVs

## Notes for synthesis

- This guide is narrowly operational; it does not discuss backup strategy, NFS server recovery, or how the original PVC names/UUIDs are discovered after a crash (implies operators must retain this information externally).
- The YAML example uses a specific real-looking IP (`172.29.68.134`) and namespace (`dev`) — these are illustrative, not canonical cluster values.
- The guide implicitly assumes the NFS server itself survived the cluster crash; NFS server failure is out of scope.
- The `status.phase` field in the example YAML is incomplete (truncated), which is a source artifact.
