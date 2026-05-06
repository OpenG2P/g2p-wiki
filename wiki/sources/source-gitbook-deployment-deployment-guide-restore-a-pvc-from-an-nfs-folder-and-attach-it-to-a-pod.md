---
title: Restore a PVC from an NFS Folder and Attach it to a Pod
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-restore-a-pvc-from-an-nfs-folder-and-attach-it-to-a-pod
sources:
  - >-
    gitbook/deployment/deployment-guide/restore-a-pvc-from-an-nfs-folder-and-attach-it-to-a-pod.md
related: []
tags:
  - deployment
  - kubernetes
  - pvc
  - nfs
  - storage
  - disaster-recovery
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: b3c68e7c974a45a53d68e55da954da0878ca9bb77a46f6edd38f71c54eb73e89
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/restore-a-pvc-from-an-nfs-folder-and-attach-it-to-a-pod
---
## Origin

GitBook deployment guide at `gitbook/deployment/deployment-guide/restore-a-pvc-from-an-nfs-folder-and-attach-it-to-a-pod.md`.

## Summary

This guide describes how to reconnect Kubernetes pods to their existing NFS-backed data after a complete cluster crash requiring StatefulSet or Deployment recreation. The approach creates a new PersistentVolume (PV) that explicitly references the original NFS subdirectory, then binds a PersistentVolumeClaim (PVC) to it so that redeployed pods attach to the same underlying data. The guide covers verifying NFS data availability, constructing the PV YAML with the correct NFS server IP, share path, and subDir referencing the original PVC folder, applying it via kubectl, deploying services with restored old secrets, and confirming data accessibility.

## Key claims

- After a cluster crash, data persistence is achieved by creating a PV that points to the original NFS folder and binding the existing PVC to it, rather than provisioning fresh storage.
- The PV must use `storageClassName: nfs-csi` and the `nfs.csi.k8s.io` CSI driver; the `volumeHandle` encodes NFS host, share path, and full PVC subdirectory name.
- `claimRef` in the PV YAML must specify the exact PVC name and namespace so the PV binds to the correct claim.
- `persistentVolumeReclaimPolicy: Retain` is specified, preventing automatic deletion of the underlying NFS data.
- Old Kubernetes secrets (database passwords, application credentials) must be restored into the new cluster before deploying services; without them, pods cannot authenticate to their data stores even if storage is correctly attached.
- After applying the PV YAML, the PV enters "Available" state; deploying the service then triggers automatic PVC binding to "Bound" state.
- The `mountPermissions: '0777'` attribute is set on the NFS CSI volume to ensure pod access.

## Terminology introduced

- **PV (PersistentVolume)** — a Kubernetes cluster-level storage resource manually created here to reference a specific NFS subdirectory.
- **PVC (PersistentVolumeClaim)** — a namespace-scoped claim that binds to a PV; StatefulSet pods reference PVCs by name.
- **nfs-csi** — the storage class name used in OpenG2P deployments for NFS-backed persistent volumes via the `nfs.csi.k8s.io` CSI driver.
- **subDir** — the NFS CSI volume attribute that pins the volume to a specific subdirectory on the NFS share, named after the original PVC.

## Cross-references

- NFS CSI storage class (`nfs-csi`) used as the storage backend for OpenG2P cluster deployments.
- PostgreSQL StatefulSet pods (e.g., `pbms-postgresql-0`) as the primary consumers of NFS-backed PVCs.
- Odoo application credentials as an example of secrets that must be restored alongside storage.
- kubectl CLI for applying manifests and verifying cluster state.

## Notes for synthesis

- The guide is concrete and operational but uses placeholder values (NFS IP `172.29.68.134`, path `/srv/nfs/dev`) that are environment-specific; synthesis passes should not treat these as canonical OpenG2P defaults.
- The `status: phase` field at the end of the PV YAML snippet appears truncated — likely a documentation artifact, not a valid YAML value.
- No mention of how to identify the correct original PV names if cluster metadata is lost; this is a gap for operators recovering without prior documentation.
- Complements the ETCD backup/restore guide; together they cover storage-layer and cluster-state recovery respectively.
