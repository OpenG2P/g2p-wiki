---
title: 'Source: Persistent Storage in OpenG2P Deployments'
type: source
slug: source-gitbook-deployment-deployment-guide-persistent-storage
sources:
  - gitbook/deployment/deployment-guide/persistent-storage.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - storage
  - kubernetes
  - pv
  - pvc
  - statefulset
  - kafka
  - minio
  - softhsm
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 9ca362eb0a3f5d7d3666bab139a66b857c94bdacef01f7b3125b0fef160a9ca2
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/persistent-storage
---
## Origin

GitBook deployment guide page at `gitbook/deployment/deployment-guide/persistent-storage.md`, covering persistent storage configuration in OpenG2P Kubernetes deployments.

## Summary

This document describes the persistent storage architecture in OpenG2P deployments, distinguishing between StatefulSet-attached and Deployment-attached storage. In production, PVs are backed by an NFS server on the Storage node via the `nfs-csi` StorageClass; PostgreSQL runs as a host install on the Storage node with no in-cluster PVC. Kafka and (in sandbox/legacy installs only) PostgreSQL use StatefulSet-attached storage, while Minio, SoftHSM, and Odoo use Deployment-attached storage. The document also covers PV reclaim policies (Retain vs. Delete) and how to trace which PV belongs to which pod using Rancher.

## Key claims

- In production, PVs are backed by an NFS server on the Storage node using the `nfs-csi` StorageClass.
- PostgreSQL runs as a host install on the Storage node in production — it has no in-cluster PVC; an in-cluster StatefulSet/PVC only appears in sandbox or legacy configurations.
- Cluster logging uses OpenTelemetry + Loki; there is no OpenSearch PV.
- StatefulSet-attached storage (e.g., Kafka) is retained when a pod is deleted unless explicitly removed.
- Deployment-attached storage (e.g., Minio, SoftHSM, Odoo) may be deleted when the deployment is deleted, depending on the reclaim policy.
- The five named PV types are: Postgres (sandbox/legacy StatefulSet), Minio (Deployment), SoftHSM (Deployment), Kafka (StatefulSet), and Odoo (Deployment).
- SoftHSM acts as a software-based Hardware Security Module, storing cryptographic key data.
- Two reclaim policies exist: Retain (PV survives PVC deletion) and Delete (PV is removed when PVC is deleted).
- PV-to-pod mapping can be traced in Rancher via Workloads → Pods → Volumes → PVC → PV.

## Terminology introduced

- **PV (Persistent Volume)** — a cluster-level storage resource in Kubernetes.
- **PVC (Persistent Volume Claim)** — a namespace-level request for storage that binds to a PV.
- **StatefulSet** — Kubernetes workload type providing stable network identities and persistent storage tied to pod lifecycle.
- **nfs-csi** — the StorageClass used for NFS-backed PVs in production OpenG2P deployments.
- **SoftHSM** — software-based Hardware Security Module used for cryptographic key storage.
- **Reclaim policy** — defines whether a PV is retained or deleted when its PVC is removed (Retain vs. Delete).

## Cross-references

- Kafka (message broker with StatefulSet-backed persistent storage)
- Minio (object storage, Deployment-backed)
- Odoo (ERP system, Deployment-backed storage)
- PostgreSQL (external host install in production; in-cluster only in sandbox/legacy)
- Rancher (Kubernetes management UI used to inspect PV/PVC/pod associations)
- OpenTelemetry and Loki (cluster logging stack, replacing any OpenSearch dependency)

## Notes for synthesis

- The production vs. sandbox distinction for PostgreSQL is a significant architectural point: entity or deployment pages should not assume PostgreSQL is always an in-cluster StatefulSet.
- The absence of OpenSearch in production (replaced by OpenTelemetry + Loki) may contradict older documentation that references OpenSearch PVs — flag if encountered.
- The `nfs-csi` StorageClass is named explicitly and is load-bearing for production storage configuration.
