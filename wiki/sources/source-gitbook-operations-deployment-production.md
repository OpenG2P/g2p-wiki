---
title: Production Deployment Best Practices
type: source
slug: source-gitbook-operations-deployment-production
sources:
  - gitbook/operations/deployment/production.md
related: []
tags:
  - deployment
  - production
  - operations
  - kubernetes
  - backup
  - air-gapped
  - security
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 5384899a77db7e2ef73156487e1f512fff38a4330ca16cae205f5a61cfa65f9d
source_urls:
  - 'https://docs.openg2p.org/latest/operations/deployment/production'
---
## Origin

GitBook page at `gitbook/operations/deployment/production.md`, part of the OpenG2P operations/deployment section.

## Summary

This guide provides production and pilot deployment best practices for OpenG2P implementers (system integrators). It explicitly frames itself as hints rather than a comprehensive handbook, acknowledging wide variation in production environments. Topics covered include: backup strategies for all stateful components, air-gapped network deployment patterns using private registries and Git servers, standalone alternatives for bundled Postgres and MinIO, Kubernetes RBAC and high-availability configuration, OpenSearch cluster deployment, Nginx sizing, and Docker image pull policy. Several subsections are marked TBD, indicating the guide is actively being extended.

## Key claims

- Backups are critical and must cover: Postgres DB, MinIO buckets and objects, all NFS volumes, Kubernetes Persistent Volume YAMLs, and ETCD.
- Kubernetes PV YAMLs must be downloaded from Rancher and stored securely so pods can be recreated if the cluster or NFS fails.
- ETCD must be backed up periodically (separate guide referenced).
- Air-gapped deployment means nodes have no outbound internet access; users reach nodes via internet or VPN.
- Air-gapped deployments require a private Docker registry (distinct from a private Docker Hub repo) to which production images are pushed manually.
- GitLab installed on a standalone instance can serve as both the private Git server and the private Docker registry; its license terms must be reviewed.
- The default OpenG2P deployment model bundles Postgres and MinIO on the same machine as other services; both can be moved to standalone machines.
- Master/Slave Postgres configuration is only needed for applications requiring 100% uptime.
- Docker image pull policy for all OpenG2P modules must be set to `IfNotPresent` to prevent unnecessary re-pulls.
- Minimum 3 nodes (3 control planes) are required for Rancher and the OpenG2P RKE2 cluster.
- The RKE2 cluster kubeconfig bypasses all Rancher RBAC and allows direct `kubectl` access; it must be restricted to super admins only.
- Rancher RBAC should protect: deletion of Deployments/StatefulSets, secret viewing at all levels, deletion of ConfigMaps/Secrets, DB port-forwarding, and DB pod login.
- Nginx default `client_max_body_size` is 50 MiB and must be adjusted for larger uploads.
- Nginx HA (cluster mode) requires Nginx Plus, which carries commercial licensing; HA may not be critical for back-office traffic.
- OpenSearch runs as a single pod in development mode; production requires a multi-pod OpenSearch cluster with separate roles (master, data, coordinating, ingest).
- Any test or stray data in Postgres, OpenSearch, and other persistence must be cleaned up before rollout; PVCs and PVs from previous versions must be deleted on fresh installs.
- Multi-node deployments with NFS and Nginx on separate machines require dedicated Prometheus scraping for those nodes to receive disk alerts.

## Terminology introduced

- **Air-gapped deployment** — deployment topology where cluster nodes have no outbound internet access; user traffic reaches nodes via internet or VPN from outside.
- **Private Docker registry** — an internal Docker registry (not Docker Hub private repo) that holds all OpenG2P images for use without internet access.
- **RKE2 cluster** — the Kubernetes distribution used by OpenG2P in production.
- **Kubeconfig** — cluster credential file granting direct `kubectl` access to the RKE2 cluster, bypassing Rancher RBAC.
- **OpenSearch cluster** — a multi-pod OpenSearch deployment where each pod carries a specific role (master, data, coordinating, ingest), as opposed to the single-pod dev-mode deployment.
- **NFS** — network file system providing underlying storage for MinIO and Kubernetes persistent volumes.

## Cross-references

- OpenG2P deployment model (referenced for default Postgres and MinIO topology)
- Rancher (orchestration platform; used for RBAC, PV management, app installation)
- Keycloak (IAM / portal login; RAM scaling advised for high-traffic production)
- MinIO (object storage; standalone installation guide referenced)
- PostgreSQL (relational DB; standalone installation and Barman backup guide referenced)
- OpenSearch (search/analytics store; cluster deployment guide referenced as TBD)
- Nginx (ingress / load balancer; HA and body-size configuration covered)
- Kubernetes (RKE2; RBAC, PV, pod replication, kubeconfig)
- ETCD (Kubernetes metadata store; backup guide referenced)
- Prometheus (monitoring; scraping configuration for NFS and Nginx nodes)
- GitLab (recommended for combined private Git server + Docker registry in air-gapped setups)

## Notes for synthesis

- Multiple subsections are explicitly marked TBD (private Docker registry setup, OpenSearch cluster switch, standalone Postgres production configuration). These represent known gaps in the official documentation.
- The guide cross-references `_Archive/scaling/` for multi-VM architecture, which may be deprecated content; synthesis passes should verify whether that content is still canonical.
- The document notes that implementers (system integrators) have wide flexibility — the guide is advisory, not prescriptive. Entity pages covering deployment should reflect this loosely-constrained character rather than treating these as hard requirements.
- The standalone Postgres and MinIO paths are framed as opt-in alternatives to the default bundled topology; the default topology is described in a separate "OpenG2P deployment model" page that should be cross-referenced in entity pages covering infrastructure.
