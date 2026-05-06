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
  - source-gitbook-deployment-concepts-openg2p-deployment-model
  - source-gitbook-deployment-concepts-openg2p-commons-helm-chart
  - source-gitbook-deployment-scaling-v4-deployment-architecture
  - source-gitbook-deployment-automation-single-node-automation
  - source-gitbook-operations-deployment-automation-three-node-automation
  - source-gitbook-deployment-deployment-instructions-environment-installation
related:
  - entity-openg2p-registry-gen2-deployment
  - concept-openg2p-stack
  - concept-openg2p-security
  - concept-registry-thin-wrapper-pattern
tags:
  - deployment
  - helm
  - kubernetes
  - rancher
  - single-node
  - three-node
  - rke2
  - istio
created: 2026-05-06T00:00:00.000Z
updated: 2026-05-06T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/questions.yaml
  - null
  - null
  - null
  - null
  - null
  - null
---
## Definition

OpenG2P's deployment model is Kubernetes-native, delivered as a layered system of Helm charts managed through Rancher. All application modules install into namespaces on an RKE2 Kubernetes cluster. The V4 architecture separates the management plane (a dedicated Rancher/observation cluster) from application clusters (one or more "OpenG2P clusters" hosting modules). Three deployment tiers are documented: **single-node** (development/pilots, one VM), **three-node** (small production: reverse proxy + compute + storage), and **multi-node** (scaled production: separate VMs per role). Each environment is a Kubernetes namespace containing a `commons-base` infrastructure layer (Keycloak, PostgreSQL, Redis, OpenSearch, MinIO) and a `commons-services` application layer, into which individual module Helm charts install as additional workloads. The Helm subchart pattern means module charts (e.g., `openg2p-registry`) depend on and extend the commons layer rather than duplicating infrastructure.

## Where it appears

- [[entity-openg2p-registry-gen2-deployment]] — the Registry module's umbrella Helm chart; canonical worked example of the module-chart pattern
- [[entity-farmer-registry]] and [[entity-national-social-registry]] — domain-wrapper charts that depend on the base registry chart, demonstrating the three-tier dependency: commons → module → domain wrapper
- [[source-gitbook-deployment-concepts-openg2p-deployment-model]] — three deployment architectures, Kubernetes requirement, Helm-based install
- [[source-gitbook-deployment-concepts-openg2p-commons-helm-chart]] — `openg2p-commons-base` + `openg2p-commons-services` as the shared infrastructure layer installed before any module
- [[source-gitbook-deployment-scaling-v4-deployment-architecture]] — V4 architecture with Rancher cluster managing separate OpenG2P cluster(s); each environment is a namespace within the OpenG2P cluster
- [[source-gitbook-deployment-automation-single-node-automation]] — two-script automation (`openg2p-infra.sh` + `openg2p-environment.sh`) for single-VM deployments
- [[source-gitbook-operations-deployment-automation-three-node-automation]] — bash orchestrator for provisioning 3-node production infrastructure

## Variants and decisions

- **Single-node** — one VM, all services co-located. Suitable for development and pilots. Not HA. Can be fully automated by the two-script installer.
- **Three-node** — reverse proxy node + compute (Kubernetes) node + storage (NFS/PostgreSQL) node. Minimal production configuration. The three-node automation scripts provision the full stack.
- **Multi-node / scaled** — separate VMs for WireGuard bastion, NFS, Rancher cluster, OpenG2P cluster nodes. Cloud (AWS NLB) or on-prem (Nginx) load balancing. Used for country-level production deployments.
- **Air-gapped** — supported via self-hosted GitLab as internal Helm chart repository and Docker registry. All images and charts mirrored internally before install.
- **Helm install surface** — every module chart exposes its config via `questions.yaml` for the Rancher app catalog UI. The ~30 top-level variables follow a consistent pattern: `global.*` for shared endpoints (PostgreSQL host, Keycloak URL, hostname), per-component `enabled` flags, per-image tag overrides, and optional sub-service toggles (Redis, ID Generator, postgres-init, keycloak-init).
- **Network access split** — admin/operator tools are VPN-only (WireGuard bastion, Private Access Channel). Citizen-facing portals are publicly accessible with TLS. This is a deployment convention, not enforced by the Helm chart.
- **Backup** — the documented backup architecture uses pgBackRest (PostgreSQL WAL), RKE2 etcd snapshots, rancher-backup operator (Kubernetes resources), and restic (NFS/config files). A dedicated fourth backup node is recommended for 3-node production installs.

## Related concepts

- [[concept-openg2p-stack]] — the tech choices that the deployment model packages
- [[concept-openg2p-security]] — network isolation (VPN/TLS split) and data protection controls realised at deployment layer
- [[concept-registry-thin-wrapper-pattern]] — how domain-specific registries extend the base deployment chart
