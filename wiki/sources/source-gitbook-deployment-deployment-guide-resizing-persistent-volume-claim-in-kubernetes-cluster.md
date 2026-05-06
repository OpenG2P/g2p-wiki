---
title: Resizing Persistent Volume Claim in Kubernetes Cluster
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-resizing-persistent-volume-claim-in-kubernetes-cluster
sources:
  - >-
    gitbook/deployment/deployment-guide/resizing-persistent-volume-claim-in-kubernetes-cluster.md
related: []
tags:
  - deployment
  - kubernetes
  - storage
  - pvc
  - operations
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: c3c26f191efba6c9eb0d533888cb92c576c8aaab2cdc9c80c46de49bef6b6d06
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/resizing-persistent-volume-claim-in-kubernetes-cluster
---
## Origin

GitBook deployment guide at `gitbook/deployment/deployment-guide/resizing-persistent-volume-claim-in-kubernetes-cluster.md`.

## Summary

This guide provides step-by-step instructions for resizing a Persistent Volume Claim (PVC) in a Kubernetes cluster when additional storage is required. The process requires the StorageClass to have `allowVolumeExpansion: true` and appropriate user permissions. Because resizing may involve downtime, the guide recommends scaling down the associated workload to zero replicas before editing the PVC's storage request, then scaling back up after confirming the resize succeeded. The Rancher UI is noted as an alternative to the kubectl CLI for performing the same steps.

## Key claims

- The PVC's StorageClass must have `allowVolumeExpansion: true` for volume expansion to be possible.
- There may be downtime when resizing a PVC, particularly when transferring data or resizing file systems.
- The related Deployment or StatefulSet must be scaled to zero replicas before safely resizing the PVC.
- Resizing is performed by editing the `spec.resources.requests.storage` field on the PVC using `kubectl edit pvc`.
- Storage size can only be increased (e.g., 10Gi to 20Gi); the guide does not address shrinking volumes.
- After resizing, the workload should be scaled back to its original replica count and pod status verified.
- The Rancher UI can be used as an alternative to kubectl to perform the same PVC resize procedure.

## Terminology introduced

- **PVC (Persistent Volume Claim)** — a Kubernetes resource requesting durable storage; the subject of this resize operation.
- **allowVolumeExpansion** — a StorageClass field that must be set to `true` to permit PVC resizing.

## Cross-references

- Kubernetes Deployments and StatefulSets (workload types whose replicas must be scaled to zero before resize)
- Rancher UI (mentioned as an alternative interface for performing the resize)

## Notes for synthesis

None. The guide is a straightforward operational procedure with no ambiguities or contradictions.
