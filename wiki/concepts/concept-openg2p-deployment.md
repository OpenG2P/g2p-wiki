---
title: OpenG2P Deployment Model
type: concept
slug: concept-openg2p-deployment
sources:
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - raw/repos/openg2p-registry-gen2-deployment/README.md
related:
  - concept-openg2p-platform
  - concept-openg2p-stack
  - concept-openg2p-modules
  - concept-registry-thin-wrapper-pattern
tags:
  - deployment
  - kubernetes
  - helm
  - infrastructure
created: 2026-05-12T00:00:00.000Z
updated: 2026-05-12T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/README.md
---
## Definition

OpenG2P is deployed as Kubernetes workloads delivered via a family of Helm charts. The model has two structural commons layers: `openg2p-commons-base` (shared infrastructure: logging, networking, service accounts) and `openg2p-commons-services` (shared application services). These two are split rather than combined because Rancher's Helm integration skips Helm hooks, which caused hook ordering failures in a single chart. Individual modules (Registry, PBMS, etc.) install as separate Helm releases into the same Kubernetes namespace on top of these commons charts. Three deployment tiers are supported: **single-node** (development and pilots), **three-node** (standard production: Reverse Proxy node, Compute/Kubernetes node, Storage node), and **full multi-node** (scaled). The V4 deployment architecture introduces a dedicated Rancher/observation cluster that manages one or more downstream OpenG2P clusters; all environments live in the downstream cluster under different namespaces. Admin and operator tooling is restricted to WireGuard VPN by default; only citizen-facing portals are exposed to the public internet. Both fully automated (shell-script orchestrated) and manual step-by-step installation paths are documented.

## Where it appears

- [[entity-openg2p-registry-gen2-deployment]] — Helm umbrella chart; conditional sub-charts; db-seed startup sequencing; Istio ingress
- [[entity-farmer-registry]] — Thin-wrapper Helm chart over the base Registry chart
- [[entity-national-social-registry]] — Thin-wrapper Helm chart; prototype of the wrapper pattern
- [[source-gitbook-deployment-concepts-openg2p-commons-helm-chart]] — Commons chart design rationale; why the two-chart split exists
- [[source-gitbook-deployment-scaling-v4-deployment-architecture]] — V4 architecture: Rancher observation cluster managing downstream OpenG2P clusters
- [[source-gitbook-deployment-concepts-openg2p-deployment-model]] — Overview of three deployment tiers
- [[source-gitbook-deployment-deployment-instructions-environment-installation]] — Installing commons-base then commons-services into a namespace
- [[source-gitbook-deployment-automation-single-node-automation]] — Automated single-node setup via shell scripts
- [[source-gitbook-operations-deployment-automation-three-node-automation]] — Automated three-node provisioning
- [[source-gitbook-deployment-scaling-base-infrastructure-wireguard-bastion-readme]] — WireGuard VPN bastion for private access channels
- [[source-gitbook-deployment-concepts-dns-and-certificates]] — DNS split: admin (VPN-only) vs citizen-facing (public) URL layers
- [[source-gitbook-operations-deployment-automation-backups]] — Backup automation: pgBackRest (PostgreSQL), etcd snapshots, rancher-backup, restic (NFS)

## Variants and decisions

- **Single-node vs multi-node**: single-node puts all services on one VM; three-node isolates Reverse Proxy, Compute, and Storage onto separate VMs. Hardware requirements differ substantially — see [[source-gitbook-deployment-resource-requirements]].
- **Cloud vs on-premises**: AWS-specific guides cover NLB, Route 53, ACM certificates. On-premises guides cover RKE2, Nginx, NFS, and WireGuard. Both end up with the same Helm-based application layer above the infrastructure.
- **ORM auto-migrate**: API services create their database schema on startup (ORM auto-migrate), not via Helm-managed migrations. The db-seed job waits for API `/ping` endpoints before running seed SQL; this sequencing is encoded as an init-container wait chain in the Helm template.
- **Conditional sub-charts**: module charts package Redis, ID Generator, postgres-init, and keycloak-init as optional sub-charts with `enabled` flags, allowing operators to use external instances without overriding values files.

## Related concepts

- [[concept-openg2p-platform]]
- [[concept-openg2p-stack]]
- [[concept-openg2p-modules]]
- [[concept-registry-thin-wrapper-pattern]]
- [[concept-openg2p-security]]
