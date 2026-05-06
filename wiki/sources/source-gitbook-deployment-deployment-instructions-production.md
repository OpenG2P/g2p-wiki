---
title: Production Deployment Best Practices
type: source
slug: source-gitbook-deployment-deployment-instructions-production
sources:
  - gitbook/deployment/deployment-instructions/production.md
related:
  - concept-openg2p-deployment
tags:
  - deployment
  - production
  - kubernetes
  - backup
  - security
  - nginx
  - opensearch
  - keycloak
  - postgres
  - minio
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 49f501d6fa2fcf2b5791f76847e576b676056a089c5e07ba3dd78b9fda890403
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-instructions/production
---
## Origin

GitBook page at `gitbook/deployment/deployment-instructions/production.md` in the OpenG2P documentation repository, titled "Production Deployment Best Practices".

## Summary

This guide provides production and pilot deployment recommendations for OpenG2P implementers and system integrators. It explicitly disclaims being a comprehensive handbook, acknowledging that production environments vary widely. The guide covers critical areas including backups (Postgres, MinIO, NFS, PVs, ETCD), air-gapped deployment using private Docker and Git registries, standalone configurations for Postgres and MinIO, Nginx HA and sizing, Kubernetes RBAC and high-availability settings, OpenSearch cluster mode, and pre-rollout data cleanup. Several sections are marked TBD, indicating the guide is a living document with gaps pending partner contributions.

## Key claims

- Backups are critical and must cover: periodic snapshots of PostgreSQL, MinIO buckets, NFS volumes; Kubernetes Persistent Volume YAMLs (downloadable from Rancher); and ETCD, which must be backed up periodically.
- Air-gapped deployment requires a private Docker registry hosting all OpenG2P module images, pointed to from the Kubernetes cluster instead of public Docker Hub; production images must be pushed manually.
- Air-gapped deployment also requires a private Git server to host configuration files, scripts, and Helm charts used by modules at runtime.
- GitLab can be installed on a standalone instance to serve as both Git server and private Docker registry for air-gapped setups.
- Keycloak RAM allocation (under Commons deployment) should be increased if heavy portal login traffic is expected.
- PostgreSQL defaults to running as a Docker pod but can be moved to a standalone machine; master/slave configuration is recommended only for 100% uptime requirements.
- MinIO defaults to a Kubernetes pod with NFS-backed storage but can be moved to a standalone machine.
- Nginx load balancers should be configured in HA mode for user-facing portal traffic; `client_max_body_size` should be adjusted from the general 50 MiB limit based on upload requirements.
- Docker image pull policy for all OpenG2P module images must be set to `IfNotPresent` to prevent unnecessary re-pulls.
- Rancher RBAC must restrict: deletion of Deployments/StatefulSets, viewing/deletion of Secrets and ConfigMaps, DB access via port forwarding, and logging into DB pods.
- Minimum 3 nodes (3 control planes) are required for both Rancher and the OpenG2P cluster.
- The RKE2 cluster kubeconfig bypasses all Rancher RBAC and must be stored securely, accessible only to super admins.
- OpenSearch should switch from single-pod (development) to multi-pod cluster deployment (with distinct master, data, coordinating, and ingest roles) for production.
- Test and stray data in Postgres, OpenSearch, and other persistence stores must be cleaned up before rollout; stale PVCs and PVs from previous versions must also be deleted.
- In multi-node deployments with NFS and Nginx on separate machines, dedicated Prometheus scraping must be configured for disk and resource alerts on those nodes.

## Terminology introduced

- **Air-gapped deployment** — a cluster topology where nodes cannot access the Internet but are reachable by users from the outside via Internet or VPN.
- **Private Docker registry** — an internal registry hosting all required OpenG2P Docker images, distinct from a private image repository on Docker Hub.
- **IfNotPresent** — Kubernetes image pull policy that skips pulling if the image already exists on the node.
- **client_max_body_size** — Nginx parameter controlling the maximum allowed request body size; general default noted as 50 MiB.
- **RKE2 cluster kubeconfig** — the kubeconfig file for the OpenG2P RKE2 cluster, granting full kubectl access bypassing Rancher RBAC.

## Cross-references

- OpenG2P deployment model (concepts page describing default Postgres and MinIO topology)
- Resource Requirements guide (prerequisite reading alongside this guide)
- ETCD backup and restore guide
- NFS PVC restore guide
- Air-gapped deployment setup using GitLab guide
- PostgreSQL migration from Docker to standalone instance guide
- Barman backup tool documentation for standalone PostgreSQL
- Standalone MinIO installation guide
- Private access channel guide
- Rancher RBAC documentation
- Scaling / multi-VM architecture guide
- Keycloak (Commons deployment component)
- OpenSearch
- Rancher (Kubernetes management platform)
- MinIO
- NFS (Network File System)
- Nginx

## Notes for synthesis

- Several sections are explicitly marked TBD (private Docker registry guide, standalone PostgreSQL production config, OpenSearch cluster switch guide), indicating incomplete documentation that should be flagged as gaps.
- The source contains a typo in the original ("crtitical" for "critical") — cosmetic only, no impact on semantics.
- The guide defers final production configuration decisions to experienced Database Administrators and to system integrators, so claims about specific sizing or configuration values should be treated as advisory rather than prescriptive.
- Nginx HA via clustering requires Nginx Plus (commercial licence); this licensing dependency should be surfaced in any entity or playbook page covering Nginx configuration.
- The guide cross-references the OpenG2P deployment model page but does not itself define the default topology — synthesis should resolve that detail from the deployment model source.
