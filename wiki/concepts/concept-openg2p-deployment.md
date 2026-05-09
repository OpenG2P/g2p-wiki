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
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/logging/flow.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
related:
  - concept-openg2p-stack
  - concept-openg2p-platform
  - concept-openg2p-releases
  - entity-openg2p-registry-gen2-deployment
  - entity-farmer-registry
  - entity-national-social-registry
tags:
  - deployment
  - helm
  - kubernetes
  - rancher
  - infrastructure
  - single-tenant
  - wireguard
created: 2026-05-09T00:00:00.000Z
updated: 2026-05-09T00:00:00.000Z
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
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/templates/logging/flow.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/values.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/values.yaml
---
## Definition

OpenG2P deploys on Kubernetes using a structured Helm chart hierarchy and supports three deployment tiers: single-node (development/pilots), three-node (small production), and full-scale multi-node. All deployments are single-tenant — one namespace per environment; multi-tenancy is achieved by running parallel namespaces on the same cluster, not by shared instances. The V4 deployment architecture uses a dedicated Rancher management cluster to control one or more separate OpenG2P application clusters ([[source-gitbook-deployment-scaling-v4-deployment-architecture]]). Fully automated shell-script installers are provided for single-node and three-node topologies ([[source-gitbook-deployment-automation-single-node-automation]], [[source-gitbook-operations-deployment-automation-three-node-automation]]).

## Where it appears

- [[entity-openg2p-registry-gen2-deployment]] — canonical Helm umbrella chart for the Registry module; reference implementation of the umbrella pattern
- [[entity-farmer-registry]] — domain-specific thin-wrapper Helm chart built on the Registry umbrella
- [[entity-national-social-registry]] — second thin-wrapper chart; same pattern
- [[source-gitbook-deployment-concepts-openg2p-commons-helm-chart]] — commons chart design rationale (base vs. services split)
- [[source-gitbook-deployment-concepts-openg2p-deployment-model]] — overall deployment architecture and tier comparison
- [[source-gitbook-deployment-scaling-v4-deployment-architecture]] — V4 Rancher-managed multi-cluster architecture
- [[source-gitbook-deployment-automation-single-node-automation]] — single-node automated install scripts
- [[source-gitbook-operations-deployment-automation-three-node-automation]] — three-node orchestrator with backup node

## Variants and decisions

**Helm chart hierarchy:**
- **Commons Base + Commons Services split**: `openg2p-commons-base` provisions infrastructure (networking, certificates, storage operators); `openg2p-commons-services` provisions application services. Split was required because Rancher's Helm integration skips Helm hooks, preventing infrastructure from being created as a hook prerequisite for application charts ([[source-gitbook-deployment-concepts-openg2p-commons-helm-chart]]).
- **Module umbrella charts**: Each module bundles all its services into one install target. Every component is independently toggled via `enabled` flags. Sub-charts (Redis, ID Generator, postgres-init, keycloak-init) use `condition` guards so operators can substitute external equivalents.
- **Thin-wrapper domain charts**: Domain-specific registries (Farmer, NSR) add a wrapper chart that overrides only Docker image references and ID type configuration; all templates, ingress rules, and resource limits come from the base chart.

**Deployment tiers:**
- **Single-node**: For development and pilots. Two shell scripts (`openg2p-infra.sh`, `openg2p-environment.sh`) bring a bare Ubuntu 24.04 VM to a running OpenG2P stack ([[source-gitbook-deployment-automation-single-node-automation]]).
- **Three-node**: Reverse Proxy node (Nginx), Compute node (Kubernetes/RKE2), Storage node (NFS). A fourth dedicated backup node handles pgBackRest, etcd snapshots, and restic backups. Automated by a single orchestrator script ([[source-gitbook-operations-deployment-automation-three-node-automation]]).
- **Full-scale multi-node**: Multiple Kubernetes worker nodes fronted by an AWS NLB or Nginx cluster-wide load balancer. Rancher manages downstream clusters from its own control-plane cluster.

**Required infrastructure components** (all tiers):
- WireGuard VPN bastion — admin interface private access channel ([[source-gitbook-deployment-deployment-guide-private-access-channel]])
- Nginx or AWS NLB — load balancer ([[source-gitbook-deployment-scaling-base-infrastructure-load-balancer-nginx]])
- NFS server — Kubernetes persistent volume backing ([[source-gitbook-deployment-scaling-base-infrastructure-nfs-server]])
- Istio Ingressgateway — HTTP ingress routing for all module APIs
- Keycloak — OIDC identity provider; init automation creates realm/clients on first install
- PostgreSQL — single external instance shared across module databases

**Startup sequencing:**
Each API Deployment includes a `postgres-checker` init container gating startup on database availability. APIs run ORM auto-migrate on startup (tables created at this point). A `db-seed` post-install/post-upgrade Kubernetes Job (hook weight 10) then polls each enabled API's `/ping` endpoint before loading configuration SQL and optionally sample data. Celery Beat and Worker are excluded from the health check loop ([[entity-openg2p-registry-gen2-deployment]]).

**Hosting options**: On-premises (RKE2), AWS (EKS or EC2-based with ACM, Route 53, NLB), or other cloud providers. Air-gapped deployments using a self-hosted GitLab are also documented ([[source-gitbook-deployment-deployment-guide-air-gapped-deployment-setup-using-gitlab]]).

## Related concepts

- [[concept-openg2p-stack]]
- [[concept-openg2p-platform]]
- [[concept-registry-gen2-architecture]]
- [[concept-openg2p-releases]]
