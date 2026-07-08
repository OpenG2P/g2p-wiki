---
title: Resizing Persistent Volume Claim in Kubernetes Cluster
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-resizing-persistent-volume-claim-in-kubernetes-cluster
sources:
  - >-
    gitbook/deployment/deployment-guide/resizing-persistent-volume-claim-in-kubernetes-cluster.md
related:
  - entity-openg2p-deployment
tags:
  - kubernetes
  - deployment
  - storage
  - pvc
  - operations
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: c3c26f191efba6c9eb0d533888cb92c576c8aaab2cdc9c80c46de49bef6b6d06
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/resizing-persistent-volume-claim-in-kubernetes-cluster
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/resizing-persistent-volume-claim-in-kubernetes-cluster.md`, part of the OpenG2P deployment guide series.

## Summary

This guide provides step-by-step instructions for resizing a Persistent Volume Claim (PVC) in a Kubernetes cluster when additional storage is needed. It requires the StorageClass to have `allowVolumeExpansion: true` and appropriate permissions. The procedure involves scaling down the workload to zero replicas before editing the PVC's storage request, then scaling back up after the resize is confirmed — a downtime-incurring but data-safe approach. The guide covers both Deployment and StatefulSet workload types, and notes that Rancher UI can be used as an alternative to `kubectl`.

## Key claims

- Resizing a PVC requires the StorageClass to have `allowVolumeExpansion: true`; this must be verified before attempting a resize.
- There may be downtime when resizing a PVC, particularly when transferring data or resizing file systems.
- The safe procedure requires scaling the workload to zero replicas before editing the PVC.
- PVC storage is resized by editing the `spec.resources.requests.storage` field via `kubectl edit pvc`.
- Storage can only be increased (not decreased) — the example shows changing 10Gi to 20Gi.
- After resizing, the workload must be scaled back to its original replica count manually.
- The Rancher UI can be used to perform the same resize procedure as an alternative to `kubectl`.

## Terminology introduced

- **PVC (Persistent Volume Claim)** — a Kubernetes resource requesting durable storage for an application; resized by editing `spec.resources.requests.storage`.
- **allowVolumeExpansion** — a StorageClass flag that must be `true` to permit PVC resizing.

## Cross-references

- Kubernetes (cluster infrastructure)
- Rancher UI (cluster management interface used in OpenG2P deployments)

## Notes for synthesis

- This is a generic Kubernetes operations procedure, not OpenG2P-specific logic. Useful for operators managing OpenG2P deployments but carries no product-specific claims.
- No mention of which OpenG2P services most commonly require PVC resizing (e.g., databases, object storage) — a gap worth noting for deployment-focused entity pages.
