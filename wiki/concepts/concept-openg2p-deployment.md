---
title: OpenG2P Deployment Model
type: concept
slug: concept-openg2p-deployment
sources:
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/audit-manager/helm/openg2p-audit-manager/Chart.yaml
  - raw/repos/audit-manager/helm/openg2p-audit-manager/values.yaml
  - raw/repos/keycloak-init/helm/Chart.yaml
  - raw/repos/keycloak-init/helm/values.yaml
  - raw/repos/charts/README.md
  - raw/repos/awe/helm/openg2p-awe/Chart.yaml
  - raw/repos/id-generator/charts/openg2p-id-generator/Chart.yaml
related:
  - concept-openg2p-stack
  - concept-openg2p-platform
  - entity-charts
  - entity-keycloak-init
  - entity-national-social-registry
  - entity-farmer-registry
  - entity-audit-manager
tags:
  - deployment
  - kubernetes
  - helm
  - rancher
  - rke2
  - commons
  - single-tenant
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/b63bc7753efed44a199939a6033c99539d628295/helm/openg2p-audit-manager/Chart.yaml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/b63bc7753efed44a199939a6033c99539d628295/helm/openg2p-audit-manager/values.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/helm/Chart.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/helm/values.yaml
  - >-
    https://github.com/OpenG2P/charts/blob/1e1091b06159e0e95c2a918cebb284f718d0d079/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/helm/openg2p-awe/Chart.yaml
  - >-
    https://github.com/OpenG2P/id-generator/blob/da86c41d00c48db6030005548ef6c1d31d4b6e48/charts/openg2p-id-generator/Chart.yaml
---
## Definition

OpenG2P deploys entirely on Kubernetes via Helm, following a layered chart model: a shared `commons` layer provides infrastructure services used by all modules (Keycloak, PostgreSQL, Redis, Kafka, MinIO, Istio), and individual module charts layer on top. Deployment is offered in two primary shapes — single-node sandbox (one VM, self-signed CA, for dev/QA/pilots) and multi-node production (three role-specialised VMs plus a backup node). RKE2 is the Kubernetes distribution of choice; Rancher serves as the management UI. All automation is scripted in shell, driven by Helm and `kubectl`, reproducible on AWS or on-premises. See [[source-gitbook-deployment-openg2p-deployment-model]] and [[source-gitbook-deployment-readme]].

## Where it appears

**Commons layer (installed once per environment):**
- `openg2p-commons-base`: infrastructure — Keycloak, PostgreSQL, Redis, Kafka, MinIO, Nginx, Istio Gateway, cert-manager. This is the prerequisite for all module deployments.
- `openg2p-commons`: shared application services — AWE, WebSub/Kafka consumer, and other cross-module services. Installed on top of commons-base.
- See [[source-gitbook-deployment-openg2p-commons-helm-chart]].

**Module charts (one per module/registry instance):**
- Each module is a self-contained Helm chart that deploys its own workloads but shares the commons-layer services
- Examples: `openg2p-nsr` ([[entity-national-social-registry]]), `openg2p-farmer-registry` ([[entity-farmer-registry]]), `openg2p-bridge` ([[entity-g2p-bridge]]), `openg2p-audit-manager` ([[entity-audit-manager]])
- Charts are published to [[entity-charts]] (GitLab Helm registry) and consumed via `helm install`

**Bootstrap jobs (run at install/upgrade time):**
- `postgres-init` subchart: provisions databases and roles on the shared `commons-postgresql` instance before the application starts. Replaces the previous per-service PostgreSQL StatefulSet pattern. See [[source-gitbook-deployment-deployment-guide-postgres-init-helm-chart]].
- `keycloak-init` job ([[entity-keycloak-init]]): idempotently creates realms, clients, and roles in Keycloak. Runs on every Helm revision (versioned Job name includes `.Release.Revision`).
- `iam-register` hook: registers the application tile, permission catalog, and role-to-permission mappings with [[entity-iam-service]]. Runs post-install/post-upgrade, after keycloak-init completes.
- `db-seed` hook: seeds reference data, sample records, MinIO templates, and AWE callback secrets after application pods pass health checks.

**Networking:**
- Istio Gateway + VirtualService for all HTTP ingress; every module exposes routes via VirtualService, not raw Kubernetes Ingress
- Nginx reverse proxy terminates external TLS on the Reverse Proxy VM before traffic enters the cluster
- Wireguard VPN gates admin/operator access; public channels serve citizen-facing traffic
- Service-to-service traffic inside the cluster uses Istio mTLS

**Production topology (4 VMs):**
- Reverse Proxy (Nginx + Wireguard)
- Compute (RKE2 Kubernetes node)
- Storage (standalone PostgreSQL host + NFS server)
- Backup node (pgBackRest WAL streaming, etcd snapshots, restic/rclone for NFS and object store)
- PostgreSQL runs on the Storage VM as a host process, not inside Kubernetes — deliberate choice for I/O isolation and simpler backup/restore. See [[source-gitbook-operations-deployment-infrastructure-setup-readme]].

## Variants and decisions

**Release name length cap (18 characters)**: Multiple module charts enforce an 18-character maximum on Helm release names. The constraint comes from Kubernetes' 63-character label value limit applied to `batch.kubernetes.io/job-name` labels on postgres-init Job pods, which embed the release name twice. This is enforced at install time via `_validate.tpl` guards in [[entity-farmer-registry]] and [[entity-national-social-registry]].

**AWE as shared commons service**: AWE (Approval Workflow Engine) was originally bundled inside individual module charts; it has been externalised to `openg2p-commons`. One AWE instance per environment serves all registry and consent-manager deployments in that namespace, reducing resource cost and centralising policy configuration. The trade-off is a deployment-order dependency: AWE must be reachable before module db-seed jobs run.

**Subchart inlining vs. dependency**: Farmer Registry and NSR both started as thin wrappers over a shared `openg2p-registry` base chart. The base chart templates were subsequently inlined directly into each module chart, eliminating the inter-chart version coupling. New domains follow the same inlining pattern rather than creating new base chart dependencies.

**WebSub disabled by default**: WebSub requires an external Kafka cluster and a websub config-server not provisioned by individual module charts; it is listed as a dependency but disabled unless explicitly enabled by the operator.

**Air-gapped deployments**: OpenG2P supports air-gapped environments by hosting a local GitLab instance on the same network as the Kubernetes machines, serving as an internal mirror for code, Docker images, and Helm charts. See [[source-gitbook-deployment-deployment-guide-air-gapped-deployment-setup-using-gitlab]].

## Related concepts

- [[concept-openg2p-stack]]
- [[concept-openg2p-modules]]
- [[concept-openg2p-releases]]
- [[entity-keycloak-init]]
- [[entity-charts]]
