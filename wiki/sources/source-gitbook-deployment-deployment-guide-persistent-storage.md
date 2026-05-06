---
title: Persistent Storage in OpenG2P Deployments
type: source
slug: source-gitbook-deployment-deployment-guide-persistent-storage
sources:
  - gitbook/deployment/deployment-guide/persistent-storage.md
related: []
tags:
  - deployment
  - storage
  - kubernetes
  - statefulset
  - pv
  - pvc
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: d2c8a811232ef652b422dfd864e30c21098f078fe2cdb0477d0a28637b81c9a9
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/persistent-storage
---
## Origin

GitBook documentation page at `gitbook/deployment/deployment-guide/persistent-storage.md`, describing persistent storage configuration for OpenG2P Kubernetes deployments.

## Summary

This source documents Persistent Volumes (PVs) and Persistent Volume Claims (PVCs) used across OpenG2P deployments, covering two storage attachment patterns (StatefulSet and Deployment) and six named PV types (Postgres, OpenSearch, Minio, SoftHSM, Kafka, Odoo). StatefulSet-attached storage persists by default when pods are deleted, making it appropriate for critical data stores; Deployment-attached storage is deleted according to the reclaim policy. Two reclaim policies are described: Retain (PV survives PVC deletion) and Delete (PV is automatically removed with PVC). The document also provides a Rancher-based procedure for tracing which PV is associated with a specific pod.

## Key claims

- StatefulSets guarantee stable pod identities and persistent storage tied to pod lifecycle; deleting a pod leaves its PV intact unless the PV is explicitly deleted.
- Deployments do not guarantee data persistence across pod deletion or scale-down events.
- Postgres, OpenSearch, and Kafka use StatefulSet-based storage.
- Minio, SoftHSM, and Odoo use Deployment-based storage.
- SoftHSM is described as a software-based Hardware Security Module (HSM) storing cryptographic key data.
- Kafka PVs store logs and messages to maintain message integrity across pod restarts and failures.
- The Retain reclaim policy keeps the PV after PVC deletion, enabling future re-attachment or backup use.
- The Delete reclaim policy removes the PV automatically when the PVC is deleted, suited for ephemeral data.
- In Rancher, pod-to-PV mapping can be traced via Workloads > Pods > Volumes section, then Storage > PersistentVolumeClaims > linked PV.

## Terminology introduced

- **PV (Persistent Volume)** — a Kubernetes storage resource representing durable disk capacity in the cluster.
- **PVC (Persistent Volume Claim)** — a request by a pod for a specific amount of persistent storage, bound to a PV.
- **StatefulSet** — a Kubernetes workload type providing stable network identities and per-pod persistent storage.
- **Deployment** — a Kubernetes workload type for stateless applications; attached storage is not guaranteed to persist across pod replacements.
- **SoftHSM** — a software-based Hardware Security Module used in OpenG2P to store cryptographic keys.
- **Retain** — PV reclaim policy that preserves the PV after its PVC is deleted.
- **Delete** — PV reclaim policy that automatically removes the PV when its PVC is deleted.

## Cross-references

- Postgres (database backend for OpenG2P modules)
- OpenSearch (indexing and log storage)
- Minio (object storage for files and backups)
- Kafka (message broker with stateful storage)
- Odoo (ERP system used within OpenG2P)
- Rancher (Kubernetes cluster management UI used for operational inspection)

## Notes for synthesis

- Minio is listed as Deployment-based storage in the PV types table, but StatefulSets are more commonly used for object stores in production Kubernetes; this may reflect an OpenG2P-specific deployment choice or a documentation simplification — worth verifying against helm charts.
- The document does not specify default reclaim policies applied in OpenG2P helm charts; the entity page for each service should cross-reference the actual helm values to confirm which policy is in effect.
- No storage size recommendations or storage class requirements are provided; the deployment guide may have this information elsewhere.
