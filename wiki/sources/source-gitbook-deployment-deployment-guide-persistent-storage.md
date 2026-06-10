---
title: 'Source: Persistent Storage — Deployment Guide'
type: source
slug: source-gitbook-deployment-deployment-guide-persistent-storage
sources:
  - gitbook/deployment/deployment-guide/persistent-storage.md
related: []
tags:
  - deployment
  - storage
  - kubernetes
  - persistentvolume
  - statefulset
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: d2c8a811232ef652b422dfd864e30c21098f078fe2cdb0477d0a28637b81c9a9
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/persistent-storage
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/persistent-storage.md` — part of the OpenG2P deployment guide series.

## Summary

This document catalogs all persistent storage components used in OpenG2P Kubernetes deployments, covering Persistent Volumes (PVs) and Persistent Volume Claims (PVCs). It distinguishes between StatefulSet-attached storage (where PVs survive pod deletion by default) and Deployment-attached storage (where persistence depends on reclaim policy). Six named PV types are documented: Postgres, OpenSearch, Minio, SoftHSM, Kafka, and Odoo. The document also covers PV reclaim policies (Retain vs. Delete) and provides a step-by-step procedure for tracing which PV belongs to which pod using Rancher.

## Key claims

- StatefulSet-attached PVs (Postgres, OpenSearch, Kafka) are retained by default when their pod is deleted; data persistence is the explicit design goal.
- Deployment-attached PVs (Minio, SoftHSM, Odoo) may be deleted when the deployment is deleted, depending on the reclaim policy; Deployments do not guarantee persistence across scale-down events.
- SoftHSM is classified as a software-based HSM used for cryptographic key storage and management; it runs as a Deployment (not a StatefulSet).
- Minio stores object data, files, and backups; despite being an object store, it is deployed as a Deployment rather than a StatefulSet.
- Kafka is a StatefulSet; its persistent storage preserves message integrity across pod restarts and failures.
- The `Retain` reclaim policy keeps a PV after PVC deletion, allowing reattachment; `Delete` automatically removes the PV when its PVC is deleted.
- Rancher is the prescribed tool for tracing PV-to-pod associations via Workloads → Pods → Volumes → PVC → PV navigation path.

## Terminology introduced

- **PV (Persistent Volume)** — a Kubernetes storage resource provisioned in the cluster, independent of any single pod lifecycle.
- **PVC (Persistent Volume Claim)** — a pod's request for storage that binds to a PV.
- **StatefulSet-attached storage** — PVs whose lifecycle is tied to a StatefulSet; retained on pod deletion unless explicitly removed.
- **Deployment-attached storage** — PVs associated with stateless Deployments; persistence depends on reclaim policy rather than guaranteed by the workload type.
- **SoftHSM** — a software-based Hardware Security Module used in OpenG2P deployments for cryptographic key storage.
- **Reclaim policy** — Kubernetes PV attribute (`Retain` or `Delete`) controlling what happens to a PV when its PVC is released.

## Cross-references

- Postgres — database backend for application data; StatefulSet with retained PV.
- OpenSearch — search and log indexing store; StatefulSet with retained PV.
- Minio — object storage for files and backups; Deployment-based PV.
- Kafka — message broker requiring durable log storage; StatefulSet with retained PV.
- Odoo — ERP system storing configurations and files; Deployment-based PV.
- Rancher — Kubernetes management UI used for storage inspection and PV-to-pod tracing.

## Notes for synthesis

- SoftHSM being a Deployment (not StatefulSet) is notable: cryptographic key stores are typically high-criticality, yet this classification means the PV may not survive deployment deletion under a `Delete` reclaim policy. Worth flagging in entity or deployment pages.
- Minio as a Deployment rather than StatefulSet is also worth noting — most object stores are operated as StatefulSets upstream. The source does not explain the rationale.
- The document does not specify which reclaim policy is the default or recommended setting for OpenG2P deployments; this is a gap for the entity/deployment synthesis pass.
- No mention of storage classes, provisioners, or cloud-provider-specific configurations — the guide is procedure-level only.
