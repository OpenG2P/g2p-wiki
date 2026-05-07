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
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
related:
  - concept-openg2p-stack
  - concept-openg2p-platform
  - concept-openg2p-modules
  - concept-openg2p-security
  - concept-registry-extension-pattern
  - entity-openg2p-registry-gen2-deployment
  - entity-farmer-registry
  - entity-national-social-registry
tags:
  - deployment
  - helm
  - kubernetes
  - infrastructure
  - rancher
  - rke2
  - single-node
  - three-node
  - wireguard
  - istio
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/questions.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/Chart.yaml
---
## Definition

OpenG2P deploys exclusively on Kubernetes, packaged as Helm charts. Three deployment tiers are supported: single-node (development and pilots), three-node (minimal production), and full-scale multi-node Kubernetes. All modules share a common infrastructure layer provisioned by `openg2p-commons-base` (Keycloak, PostgreSQL, Redis, Kafka, OpenSearch, MinIO, SoftHSM) and `openg2p-commons-services` (shared application services). Module-specific umbrella charts layer on top, declaring sub-chart dependencies and exposing operator-facing configuration via `questions.yaml` for the Rancher app catalog. Each environment is a Kubernetes namespace. The V4 architecture uses a dedicated Rancher cluster as an observation and management plane, with one or more separate OpenG2P clusters hosting application workloads. WireGuard VPN segregates the admin and operator network surface from public internet exposure; Istio Ingressgateway routes external traffic into services.

## Where it appears

- [[source-gitbook-deployment-concepts-openg2p-deployment-model]] — three deployment tiers; Kubernetes-only runtime; Helm-based packaging
- [[source-gitbook-deployment-concepts-openg2p-commons-helm-chart]] — `openg2p-commons-base` and `openg2p-commons-services` chart split; shared infrastructure components
- [[source-gitbook-deployment-scaling-v4-deployment-architecture]] — V4 architecture: dedicated Rancher cluster + separate OpenG2P cluster; environments as namespaces within the cluster
- [[source-gitbook-deployment-automation-single-node-automation]] — two shell scripts (`openg2p-infra.sh`, `openg2p-environment.sh`) automate bare Ubuntu 24.04 → running modules
- [[source-gitbook-operations-deployment-automation-three-node-automation]] — three-node production automation: Reverse Proxy node, Compute (Kubernetes) node, Storage node
- [[source-gitbook-deployment-concepts-dns-and-certificates]] — admin vs public DNS/TLS split; admin layer is WireGuard VPN-only; citizen-facing services are public internet
- [[source-gitbook-deployment-deployment-guide-private-access-channel]] — Private Access Channel (PAC): WireGuard VPN + DNS scoping + TLS as a three-component access control tuple
- [[source-gitbook-deployment-scaling-base-infrastructure-openg2p-cluster-cluster-setup-readme]] — on-premises Kubernetes setup using RKE2; cloud options include EKS and AKS
- [[source-gitbook-deployment-scaling-base-infrastructure-openg2p-cluster-cluster-setup-istio]] — Istio used primarily for Ingressgateway; full service mesh capabilities not utilised
- [[source-gitbook-deployment-resource-requirements]] — hardware specs for each tier: single-node, three-node, full-scale
- [[source-gitbook-deployment-deployment-guide-air-gapped-deployment-setup-using-gitlab]] — air-gapped deployment via self-hosted GitLab as internal host for code, Helm charts, and Docker registries
- [[entity-openg2p-registry-gen2-deployment]] — Registry umbrella chart: up to 6 Deployments, Jobs, HPAs, Istio VirtualServices, Banzai Cloud Logging Flow; ORM auto-migrate on startup; db-seed sequencing logic

## Variants and decisions

- **Helm subchart pattern**: Module charts depend on the base `openg2p-registry` chart as a subchart. A version bump in `Chart.yaml` upgrades the entire infrastructure stack for a domain extension. See [[concept-registry-extension-pattern]].
- **Cloud vs on-premises**: On-prem uses RKE2 (Rancher's production-grade Kubernetes distribution). Cloud deployments use managed Kubernetes (EKS, AKS). AWS-specific guides cover NLB, Route 53, ACM certificates, and security groups.
- **Automation tiers**: V4 provides bash orchestrators for single-node and three-node automation; fully scaled environments require manual provisioning guided by documented VM sizing requirements.
- **Air-gapped support**: Documented via GitLab as internal registry, Helm repository, and code host. All Docker images and Helm charts must be mirrored to the internal GitLab instance.
- **Rancher as management plane**: Rancher is installed on a separate cluster (the "observation cluster") to manage downstream OpenG2P clusters. This isolation means Rancher failures do not affect running workloads.

## Related concepts

- [[concept-openg2p-stack]] — the technology stack being deployed
- [[concept-openg2p-modules]] — the module charts being installed
- [[concept-openg2p-security]] — WireGuard VPN isolation, TLS, and network security
- [[concept-openg2p-releases]] — Helm chart versioning conventions
