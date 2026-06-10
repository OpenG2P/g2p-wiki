---
title: OpenG2P Deployment Model
type: concept
slug: concept-openg2p-deployment
sources:
  - raw/repos/openg2p-commons-deployment/README.md
  - raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/Chart.yaml
  - raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/values.yaml
  - >-
    raw/repos/openg2p-commons-deployment/charts/openg2p-commons-services/Chart.yaml
  - raw/repos/openg2p-deployment/README.md
  - raw/repos/openg2p-helm/README.md
  - raw/repos/keycloak-init/helm/Chart.yaml
  - raw/repos/keycloak-init/helm/values.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
related:
  - concept-openg2p-platform
  - concept-openg2p-stack
  - concept-openg2p-modules
  - concept-openg2p-releases
  - concept-registry-thin-wrapper-pattern
  - entity-openg2p-commons-deployment
  - entity-openg2p-deployment
  - entity-openg2p-helm
  - entity-keycloak-init
  - entity-national-social-registry
  - entity-farmer-registry
tags:
  - deployment
  - helm
  - kubernetes
  - rke2
  - istio
  - rancher
  - production
  - sandbox
  - single-tenant
created: 2026-06-10T00:00:00.000Z
updated: 2026-06-10T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b05ca43b2c6f0f7b85941e9ad846d00cf6eaf03c/README.md
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b05ca43b2c6f0f7b85941e9ad846d00cf6eaf03c/charts/openg2p-commons-base/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b05ca43b2c6f0f7b85941e9ad846d00cf6eaf03c/charts/openg2p-commons-base/values.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b05ca43b2c6f0f7b85941e9ad846d00cf6eaf03c/charts/openg2p-commons-services/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/540d8c2c329c3d887fdd198a8f85a48f111b0d4f/README.md
  - >-
    https://github.com/OpenG2P/openg2p-helm/blob/7a18060c94f97f97687a0fbcd8b67a74ac56ac90/README.md
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/6ccd70409624aa6b3e5baf868744972402a1bc8c/helm/Chart.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/6ccd70409624aa6b3e5baf868744972402a1bc8c/helm/values.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/2df31fb768261bca67158dd94fd83c23155495f4/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/8763b08371df96af3ba39429b3998da96bc4ed25/helm/openg2p-farmer-registry/Chart.yaml
---
## Definition

OpenG2P deploys exclusively on Kubernetes (RKE2 distribution) using Helm charts, with Istio as the service mesh and Rancher as the cluster management layer. Three reference architectures are defined: **Sandbox** (single VM — all services co-located, for evaluation and development), **Production Minimum** (three role-specialised VMs: Reverse Proxy, Compute/RKE2, Storage/PostgreSQL+NFS), and **Production** (same three roles, larger node counts). All environments use the same Helm charts; resource sizing and replica counts are the only differences between reference architectures. Every OpenG2P environment follows a mandatory ordered install sequence: infrastructure (RKE2, Istio, Rancher) → commons base (PostgreSQL, Kafka, Redis, MinIO, Keycloak) → commons services (IAM, Superset, Keymanager, eSignet) → product charts (Registry, PBMS, etc.). Charts are published via [[entity-openg2p-helm]] on GitHub Pages.

## Where it appears

- [[entity-openg2p-commons-deployment]] — two-chart foundation (`openg2p-commons-base` + `openg2p-commons-services`) with mandatory install order and hardcoded release names
- [[entity-openg2p-deployment]] — Helm packaging for eSignet, Artifactory, and G2P Bridge; `openg2p/common` 2.30.0 library used across all charts
- [[entity-openg2p-helm]] — GitHub Pages Helm chart repository; the distribution endpoint for all OpenG2P charts
- [[entity-keycloak-init]] — run-to-completion Kubernetes Job sub-chart used by all product charts to bootstrap Keycloak realms, clients, and initial users
- [[entity-national-social-registry]] — owns its own Helm templates (deliberate divergence from base chart pattern)
- [[entity-farmer-registry]] — delegates all templates to `openg2p-registry` base chart (pure thin wrapper)
- [[source-gitbook-deployment-openg2p-deployment-model]] — authoritative reference architectures: Sandbox / Production Minimum / Production; three-node topology diagram
- [[source-gitbook-deployment-readme]] — Sandbox vs. Production comparison table (machines, TLS, DNS, admin access, procurement lead time)
- [[source-gitbook-operations-deployment-infrastructure-setup-readme]] — production three-VM topology: Reverse Proxy, Compute, Storage; Wireguard VPN admin access
- [[source-gitbook-operations-deployment-infrastructure-setup-single-node-automation]] — two-script single-node automation (`openg2p-infra.sh` + `openg2p-environment.sh`)
- [[source-gitbook-operations-deployment-infrastructure-setup-three-node-automation-readme]] — `openg2p-prod.sh` orchestrator for full three-node provisioning from an admin laptop
- [[source-gitbook-operations-deployment-deployment-guide-private-access-channel]] — Private Access Channel (PAC): WireGuard + Nginx + Istio triplet gating user-population access to domain groups
- [[source-gitbook-deployment-deployment-guide-postgres-init-helm-chart]] — `postgres-init` sub-chart that provisions databases on a shared PostgreSQL instance before product pods start

## Variants and decisions

**Two-chart split for commons (base then services).** `openg2p-commons-base` and `openg2p-commons-services` are separate Helm releases with a mandated install sequence. The split ensures stateful infrastructure (PostgreSQL, Kafka) is healthy before application services connect. The release names `commons` and `commons-services` are hardcoded and enforced by install scripts and Rancher catalog annotations — all cross-chart references (PostgreSQL hostname, Keycloak secret name, Redis/Kafka service names) are constructed by interpolating these exact release names. A deviant release name causes silent misconfiguration.

**Helm sub-chart composition pattern.** Product charts include `keycloak-init`, `postgres-init`, and `id-generator` as sub-charts so that a single `helm install <product>` bootstraps the entire dependency chain. Operators supply only product-level values (hostname, existing PostgreSQL/Keycloak credentials); infrastructure bootstrapping happens automatically.

**client-secrets-sync Job pattern.** Keycloak generates OIDC client secrets imperatively at client-creation time; Helm's declarative model cannot know these secrets at render time. A post-install `client-secrets-sync` Kubernetes Job polls Keycloak's admin API (up to 20 attempts per client), writes each secret as a K8s `Opaque` secret, and rolling-restarts affected Deployments. This bridges Helm's declarative rendering with Keycloak's imperative provisioning. See [[entity-openg2p-commons-deployment]].

**Single-tenant per namespace.** Each OpenG2P environment occupies its own Kubernetes namespace. Multi-tenancy (multiple programmes sharing one namespace) is not a supported configuration. AWE's one-instance-per-module constraint is one consequence of this.

**Istio-only networking.** No Kubernetes Ingress resources. External exposure is exclusively via Istio VirtualService + Gateway. This is a cluster-level architectural commitment visible across all chart templates.

**Air-gapped deployment support.** Supported via an internal GitLab mirror for code repositories and Docker images — see [[source-gitbook-deployment-deployment-guide-air-gapped-deployment-setup-using-gitlab]]. Not the default path.

**Thin-wrapper vs. own-templates tradeoff.** Farmer Registry delegates templates to the base chart (easy upgrades, limited customisation); NSR owns its templates (independent evolution, manual porting burden). See [[concept-registry-thin-wrapper-pattern]].

## Related concepts

- [[concept-openg2p-platform]]
- [[concept-openg2p-stack]]
- [[concept-registry-thin-wrapper-pattern]]
- [[concept-openg2p-releases]]
