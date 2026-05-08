---
title: OpenG2P Deployment Model
type: concept
slug: concept-openg2p-deployment
sources:
  - raw/repos/openg2p-registry-gen2-deployment/README.md
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/questions.yaml
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/db-seed/job.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
related:
  - concept-openg2p-platform
  - concept-openg2p-stack
  - concept-registry-gen2-extension-pattern
tags:
  - deployment
  - helm
  - kubernetes
  - rancher
  - single-tenant
  - infrastructure
created: 2026-05-08T00:00:00.000Z
updated: 2026-05-08T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/questions.yaml
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/templates/db-seed/job.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/Chart.yaml
---
## Definition

OpenG2P deploys on Kubernetes, packaged exclusively as Helm charts. The deployment model operates at two levels: a **base infrastructure layer** (the OpenG2P Commons charts: `openg2p-commons-base` for shared infrastructure, `openg2p-commons-services` for shared platform services) and **module-level umbrella charts** (one per module or domain variant, e.g., `openg2p-registry`, `openg2p-nsr`, `openg2p-farmer-registry`). The recommended cluster manager is Rancher (RKE2); charts are listed in the Rancher app catalog with a `questions.yaml`-driven installer UI. Three deployment tiers are documented: single-node (dev/pilots), three-node (standard production), and multi-node Kubernetes (scaled production). The V4 architecture uses a dedicated Rancher management cluster to operate one or more separate OpenG2P application clusters.

## Where it appears

- [[entity-openg2p-registry-gen2-deployment]] — the canonical Registry umbrella chart; documents the Helm subchart pattern, ORM auto-migrate startup sequence, and Istio ingress topology
- [[entity-farmer-registry]] — wrapper chart overriding only images and ID types atop the base Registry chart
- [[entity-national-social-registry]] — same wrapper pattern for a national context
- [[source-gitbook-deployment-concepts-openg2p-deployment-model]] — three-tier deployment architecture summary
- [[source-gitbook-deployment-concepts-openg2p-commons-helm-chart]] — Commons charts v2.x: base (infrastructure) + services (applications)
- [[source-gitbook-deployment-scaling-v4-deployment-architecture]] — V4: dedicated Rancher cluster managing separate OpenG2P application clusters per environment
- [[source-gitbook-deployment-automation-single-node-automation]] — single-script automation from bare Ubuntu 24.04 to running modules
- [[source-gitbook-operations-deployment-automation-three-node-automation]] — three-node production automation via bash orchestrator
- [[source-gitbook-deployment-deployment-instructions-environment-installation]] — manual Helm installation procedure for commons-base and commons-services
- [[source-gitbook-deployment-concepts-dns-and-certificates]] — two URL layers: admin/VPN-only (WireGuard) and citizen-facing (public internet)

## Variants and decisions

- **Umbrella chart pattern**: Each module deploys as a single Helm release that coordinates all its services. Components are individually toggleable via `enabled` flags. This avoids per-service release coordination at the cost of a larger chart surface.
- **ORM auto-migrate on startup**: Tables are created by the application services at startup (not by Helm-managed migrations). The `db-seed` post-install Job explicitly waits for all API `/ping` endpoints before loading configuration SQL, ensuring the schema exists before seed data is inserted.
- **Wrapper chart pattern**: Domain variants (Farmer Registry, NSR) are separate repositories with thin Helm wrapper charts that declare the base Registry chart as a dependency and override only image repositories and `idgenerator.idTypes`. This keeps variants independently versioned. See [[concept-registry-gen2-extension-pattern]].
- **Single-tenant per namespace**: Each OpenG2P environment occupies one Kubernetes namespace. Multi-tenant deployments are achieved by deploying multiple environments across namespaces within a shared cluster, not by multi-tenancy within a single install.
- **WireGuard for private access**: Admin and operator tooling is only accessible via WireGuard VPN; citizen-facing services are public. This is a deliberate network-level separation, not just an application-level one. See [[source-gitbook-deployment-concepts-dns-and-certificates]].
- **Istio for ingress**: Istio's Ingressgateway is the recommended ingress mechanism. Nginx is documented as an alternative for on-premises non-Istio setups. See [[source-gitbook-deployment-scaling-base-infrastructure-openg2p-cluster-cluster-setup-istio]].
- **Backup architecture**: The 3-node automation includes a fourth dedicated backup node running pgBackRest, RKE2 etcd snapshots, rancher-backup operator, and restic for NFS — separate tooling per data type. See [[source-gitbook-operations-deployment-automation-backups]].

## Related concepts

- [[concept-openg2p-platform]]
- [[concept-openg2p-stack]]
- [[concept-registry-gen2-extension-pattern]]
