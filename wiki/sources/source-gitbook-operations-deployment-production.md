---
title: Production Deployment Best Practices
type: source
slug: source-gitbook-operations-deployment-production
sources:
  - gitbook/operations/deployment/production.md
related:
  - concept-openg2p-deployment
  - entity-openg2p-deployment
tags:
  - deployment
  - production
  - kubernetes
  - postgresql
  - minio
  - keycloak
  - nginx
  - security
  - backup
  - air-gapped
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 8ee9c4adebfeca1a2cdc66814ebdab84c38bedd30015071fe31d49c499c09ab6
source_urls:
  - https://docs.openg2p.org/operations/deployment/infrastructure-setup/production
---
## Origin

GitBook page at `gitbook/operations/deployment/production.md` — part of the OpenG2P operations/deployment section, titled "Production Deployment Best Practices."

## Summary

This guide provides operational hints for production and pilot OpenG2P deployments, explicitly not intended as a comprehensive handbook. It covers backup requirements for Postgres, MinIO, NFS volumes, and etcd; air-gapped deployment patterns using private Docker and Git registries; standalone PostgreSQL and MinIO configurations as alternatives to the default co-located deployment model; Nginx/load balancer sizing guidance; Kubernetes RBAC hardening; pod and node replication for high availability; and an observability architecture based on OpenTelemetry, Grafana Loki, and MinIO (replacing the older Fluentd + OpenSearch stack). The guide notes that implementers have flexibility in production configurations and encourages partners to contribute updates based on real-world experience.

## Key claims

- Backups of Postgres DB, MinIO buckets, NFS volumes, Kubernetes PV YAMLs, and etcd are required for any production deployment.
- Air-gapped deployment places cluster nodes in a closed network accessible from outside via the internet or VPN; it requires a private Docker registry and a private Git server (e.g., GitLab) to host images and Helm charts.
- By default, PostgreSQL and MinIO run co-located with other services on the Kubernetes cluster; standalone installations on separate machines are supported for better maintenance, access control, and backup.
- Master/Slave PostgreSQL configuration is needed only for very high availability (100% uptime) applications.
- Image pull policy for all OpenG2P Docker images should be set to `IfNotPresent` to prevent unnecessary re-pulls.
- Kubernetes RBAC via Rancher must restrict deletion of Deployments/StatefulSets, viewing of Secrets, deletion of ConfigMaps/Secrets, DB port-forwarding, and pod login.
- High availability requires pod replication, VMs spread across different hardware and subnets, and an odd number of control-plane nodes (minimum 3).
- The RKE2 cluster kubeconfig bypasses all Rancher RBAC and must be stored securely, accessible only to super admins.
- The recommended logging architecture is OpenTelemetry + Grafana Loki + MinIO, replacing the older Fluentd + OpenSearch stack; this reduces complexity and resource consumption.
- Nginx `client_max_body_size` (default 50 MiB) must be adjusted based on file/data upload volumes.
- Test and stray data in Postgres, OpenSearch, and other persistence layers must be purged before go-live; old PVCs and PVs from previous versions must be deleted on fresh installs.
- In multi-node deployments with separate NFS and Nginx nodes, separate Prometheus scraping must be configured for disk alerts on those machines.

## Terminology introduced

- **Air-gapped deployment** — cluster nodes in a closed network with no internet access; external users reach the cluster via internet or VPN.
- **Private Docker registry** — an internal registry hosting all required OpenG2P Docker images, used instead of Docker Hub in air-gapped environments.
- **`IfNotPresent` pull policy** — Kubernetes image pull policy that skips pulling if the image already exists on the node.
- **RKE2 cluster kubeconfig** — the kubeconfig file for the OpenG2P RKE2 Kubernetes cluster; bypasses Rancher RBAC entirely.
- **OpenTelemetry (OTel) + Loki + MinIO** — the current recommended observability stack for log collection, storage, and visualization, replacing Fluentd + OpenSearch.

## Cross-references

- OpenG2P deployment model (co-located Postgres and MinIO defaults)
- Rancher (used for Kubernetes cluster management and RBAC)
- Keycloak (authentication; RAM scaling needed under heavy portal traffic)
- etcd backup and restore guide
- NFS persistent storage
- Helm charts (for module deployment and version management)
- GitLab (recommended private Git server and Docker registry for air-gapped setups)
- Grafana / Prometheus (observability and alerting)
- OpenSearch (older logging backend, now superseded by Loki)
- Prerequisites & Procurement guide (hardware requirements)

## Notes for synthesis

- Several sections are explicitly marked TBD (private Docker registry guide, private Git server guide, periodic snapshot/backup guide), indicating the guide is intentionally incomplete.
- The guide states it is NOT a comprehensive production handbook — synthesis passes should treat it as a checklist of concerns rather than an authoritative configuration reference.
- The shift from Fluentd + OpenSearch to OTel + Loki is noted here but may not be reflected in older entity or deployment pages; this is a contradiction risk worth flagging during cross-synthesis.
- The guide references a `[Scaling](_archive/scaling/)` section, suggesting some HA content exists in the archive; this content is excluded from ingest by the `_Archive` skip rule and may be inaccessible.
