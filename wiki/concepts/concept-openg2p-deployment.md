---
title: OpenG2P Deployment Model
type: concept
slug: concept-openg2p-deployment
sources:
  - raw/repos/commons/README.md
  - raw/repos/commons/charts/openg2p-commons-base/Chart.yaml
  - raw/repos/agents-registry/helm/openg2p-agents-registry/Chart.yaml
  - raw/repos/agents-registry/helm/openg2p-agents-registry/values.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/awe/helm/openg2p-awe/Chart.yaml
  - raw/repos/awe/helm/openg2p-awe/values.yaml
  - raw/repos/audit-manager/helm/openg2p-audit-manager/Chart.yaml
  - raw/repos/audit-manager/helm/openg2p-audit-manager/values.yaml
  - raw/repos/consent-manager/README.md
  - raw/repos/crop-sown-registry/helm/openg2p-crop-sown-registry/Chart.yaml
  - raw/repos/disability-registry/helm/openg2p-disability-registry/Chart.yaml
related:
  - concept-openg2p-platform
  - concept-openg2p-stack
  - concept-openg2p-security
  - concept-registry-platform-pattern
  - concept-openg2p-releases
  - entity-commons
  - entity-audit-manager
  - entity-awe
tags:
  - deployment
  - helm
  - kubernetes
  - rancher
  - rke2
  - single-tenant
  - air-gap
  - on-premise
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/README.md
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/charts/openg2p-commons-base/Chart.yaml
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/values.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/values.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/helm/openg2p-awe/Chart.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/helm/openg2p-awe/values.yaml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/helm/openg2p-audit-manager/Chart.yaml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/helm/openg2p-audit-manager/values.yaml
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/README.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/helm/openg2p-crop-sown-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/Chart.yaml
cross_input_hash: 50a627e5768c3bf765c91e3a5b2cd14dfe9fe376335089225833998ecd24a6eb
---
## Definition

OpenG2P deploys on **Kubernetes** (specifically the **RKE2** distribution), managed via **Rancher UI**, packaged as **Helm charts**. The model is **namespace-per-installation** (single-tenant): one full deployment occupies one Kubernetes namespace, with a mandatory `commons` release providing shared infrastructure before any application chart installs. The model is cloud-agnostic and explicitly designed for on-premise, air-gapped, and low-connectivity environments.

## Where it appears

**Deployment tiers** (documented in [[source-gitbook-deployment-openg2p-deployment-model]] and [[source-gitbook-deployment-readme]]):

| Tier | Purpose | Node count |
|---|---|---|
| Sandbox / Single-Node | Evaluation, dev/QA, demos, budget pilots | 1 VM |
| Production Minimum | Country pilot or small-scale production | Multiple nodes, HA etcd |
| Production Full | Full-scale national deployment | High-availability across all planes |

Sandbox uses a self-signed CA and local DNS; Production uses Let's Encrypt or externally-managed certificates.

**Mandatory installation order:**

Every deployment follows a strict dependency-driven sequence:
1. **Commons Base** (`openg2p-commons-base`, always named `commons`) — PostgreSQL, Redis (×2), Kafka, Keycloak, Garage, SoftHSM
2. **Commons Services** (`openg2p-commons-services`) — Superset, eSignet, IAM Service, Audit Manager, Novu, Partner Manager
3. **Application modules** — Registry variants, PBMS, SPAR, G2P Bridge (order within this tier follows data dependencies)

The `commons` release-name is **load-bearing**: application charts resolve in-cluster service names like `commons-postgresql`, `commons-kafka`, `commons-keycloak` via DNS. Renaming the release breaks all cross-chart DNS references. This constraint is enforced by a Rancher chart annotation (`catalog.cattle.io/release-name: "commons"`) in the commons-base chart. See [[entity-commons]].

**Helm chart pattern — two modes:**

1. **Full-template chart** (AWE, Audit Manager, Consent Manager, G2P Bridge): Each chart owns all Kubernetes templates, ConfigMaps, IAM registration Jobs, and Istio VirtualService definitions. These charts are independent and versioned on their own release cadence.

2. **Thin overlay chart** (Farmer, Disability, Agents, Crop Sown registries): The chart declares `openg2p-registry` as a pinned subchart dependency and contributes **zero Kubernetes templates** — only a values file. All services are provided by the platform subchart. See [[concept-registry-platform-pattern]].

**IAM registration as a Job (not a Helm hook):**

Across multiple modules (Agents Registry, Farmer Registry, Crop Sown Registry, commons), Keycloak IAM registration runs as a standard Kubernetes **Job**, not a Helm `post-install` hook. Reason: Rancher marks an entire Helm release as failed when it encounters a skipped post-install hook. Using a Job decouples IAM registration from the Helm lifecycle.

**Air-gap support:**

An explicit air-gapped deployment path exists, using an internal GitLab instance as the image mirror ([[source-gitbook-deployment-deployment-guide-air-gapped-deployment-setup-using-gitlab]]). Garage (in-cluster S3-compatible storage) supports air-gapped deployments without cloud-provider object storage.

**Persistent storage:**

Production PVs are backed by an NFS server on the Storage node via the `nfs-csi` StorageClass. StatefulSets (databases) and Deployments (application pods) use different attachment strategies. PVC resizing requires `allowVolumeExpansion: true` on the StorageClass.

**Observability:**

| Layer | Stack |
|---|---|
| Logs | OpenTelemetry DaemonSet → Loki (MinIO-backed), PII redacted in pipeline |
| Metrics | Prometheus + Alertmanager |
| Alerting | Slack via Alertmanager (cluster) or Netdata (standalone nodes) |
| Business dashboards | Apache Superset (deployed via commons-services) |

**Kubernetes HA note:**

RKE2 uses etcd for cluster state. Control-plane node count must be odd (3, 5, 7…) to prevent split-brain. Fault tolerance = floor((n−1)/2). Etcd snapshots run every 12 hours, retaining the last 5, stored at `/var/lib/rancher/rke2/server/db/snapshots/`. ([[source-gitbook-deployment-deployment-guide-kubernetes-master-nodes]], [[source-gitbook-deployment-deployment-guide-etcd-backup-and-restore]])

## Variants and decisions

**AWS vs on-premise**: An AWS deployment path exists (ACM certificates, Security Groups, NLB) but is marked as legacy/alternative. The standard production path uses Nginx + Istio regardless of cloud provider.

**PostgreSQL placement**: For production, PostgreSQL runs as a host install on a dedicated VM, not as an in-cluster StatefulSet. Connecting in-cluster apps to an external PostgreSQL is a supported configuration ([[source-gitbook-deployment-deployment-guide-configure-external-database-to-connect-openg2p-environment]]). The `postgres-init` Helm chart provisions databases on an existing server rather than deploying its own PostgreSQL instance ([[source-gitbook-deployment-deployment-guide-postgres-init-helm-chart]]).

**Single-tenant model**: Each namespace is a single installation. OpenAgriStack achieves multi-department separation by giving each department its own namespace/cluster, with a separate Exchange namespace for cross-department queries.

## Related concepts

- [[concept-openg2p-stack]] — the technology stack that runs in this deployment model
- [[concept-openg2p-platform]] — what gets deployed
- [[concept-registry-platform-pattern]] — the thin overlay chart pattern for domain registries
- [[concept-openg2p-security]] — security controls layered on this deployment model
- [[concept-openg2p-releases]] — Helm chart versioning and lockstep constraints
