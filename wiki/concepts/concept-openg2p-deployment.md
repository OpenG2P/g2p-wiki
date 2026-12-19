---
title: OpenG2P Deployment Model
type: concept
slug: concept-openg2p-deployment
sources:
  - raw/repos/commons/README.md
  - raw/repos/agents-registry/helm/openg2p-agents-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/crop-sown-registry/helm/openg2p-crop-sown-registry/Chart.yaml
  - raw/repos/disability-registry/helm/openg2p-disability-registry/Chart.yaml
  - raw/repos/awe/helm/openg2p-awe/Chart.yaml
  - raw/repos/audit-manager/helm/openg2p-audit-manager/Chart.yaml
related:
  - concept-openg2p-platform
  - concept-openg2p-stack
  - entity-commons
  - concept-registry-thin-overlay
tags:
  - deployment
  - helm
  - kubernetes
  - rancher
  - rke2
  - infrastructure
  - subchart
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/commons/blob/86b31a0a5376c1d2abddc79e7f07d2807298c69b/README.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/helm/openg2p-crop-sown-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/helm/openg2p-awe/Chart.yaml
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/helm/openg2p-audit-manager/Chart.yaml
cross_input_hash: 28eb4982a1c3cff58098816cfba6447a8c7a9cdd4675c1f55b0c10c30f3126d7
---
## Definition

OpenG2P deploys as Helm charts on Kubernetes (RKE2 distribution), managed via Rancher. The deployment is cloud-agnostic: the same chart set targets on-premises bare metal, air-gapped national data centres, or cloud VMs. All application charts depend on a shared `commons` release that provisions the databases, broker, identity provider, and object storage they consume. The deployment model defines three tiers and uses a subchart composition pattern where domain-specific application charts declare platform charts as dependencies rather than forking infrastructure.

## Where it appears

- [[entity-commons]] — the shared infrastructure release; `release-name: commons` is locked to prevent cross-chart DNS breakage
- [[entity-audit-manager]], [[entity-awe]], [[entity-consent-manager]] — application charts that depend on commons
- [[entity-agents-registry]], [[entity-farmer-registry]], [[entity-crop-sown-registry]], [[entity-disability-registry]] — registry domain charts built as thin overlays over the platform registry chart; see [[concept-registry-thin-overlay]]
- [[source-gitbook-deployment-openg2p-deployment-model]] — primary authoritative source for tier definitions
- [[source-gitbook-deployment-readme]] — deployment documentation entry point

## Variants and decisions

**Deployment tiers:**
- **Sandbox (single-node)**: single VM, self-signed CA, local DNS, all services co-located; suited for evaluation, dev/QA, demos, and budget pilots
- **Production Minimum**: multi-node cluster with HA control plane (minimum 3 etcd nodes for split-brain prevention); external PostgreSQL on a dedicated storage node
- **Production Full**: adds monitoring stack (Prometheus, Alertmanager, Grafana Loki via OTel DaemonSet), Barman for PostgreSQL backup, additional worker nodes. PII is redacted in the OTel pipeline before reaching Loki ([[source-gitbook-deployment-deployment-guide-view-system-logs-in-grafana-loki]]).

**Helm subchart composition:**
Application charts declare the platform chart (e.g., `openg2p-registry`) as a Helm dependency and ship only a `values.yaml` override. The subchart provides all Kubernetes templates: Deployments, Services, Ingresses, IAM registration Jobs, db-seed Jobs. The domain chart contributes only domain-specific images, seed data, and configuration values. Detailed pattern at [[concept-registry-thin-overlay]].

**Release name lock:**
[[entity-commons]] locks its release name to `commons` via `catalog.cattle.io/release-name`. Downstream charts hard-code DNS names like `commons-postgresql`, `commons-kafka`, `commons-keycloak`. Changing the release name silently breaks all inter-service references.

**IAM registration as Job not Hook:**
Registry domain charts run IAM registration as a Kubernetes Job rather than a Helm hook (`runAsHook: false`). This avoids a Rancher compatibility issue where post-install hooks can fail an entire release even when the hook is non-critical. All four domain registries and the commons deployment follow this pattern.

**PostgreSQL deployment:**
- Sandbox: PostgreSQL runs in-cluster as a StatefulSet
- Production: PostgreSQL runs on a dedicated host-level install on the storage node; `postgres-init` Helm jobs create databases and roles on first install. Migrating from in-cluster to external requires the documented procedure ([[source-gitbook-deployment-deployment-guide-transitioning-postgresql-from-docker-on-k8s-to-standalone-postgresql]]).

**Networking:**
Nginx reverse proxy terminates external TLS; Istio service mesh handles internal mTLS and traffic management. URLs follow `<component>.<environment>.<org-domain>.<tld>` convention and are discoverable via Rancher's VirtualService list ([[source-gitbook-deployment-deployment-guide-finding-urls-in-the-system]]).

**Air-gapped support:**
GitLab can be hosted on the same internal network to mirror container images and Helm charts. All images and chart packages are mirrored before install; the cluster requires no internet access at runtime ([[source-gitbook-deployment-deployment-guide-air-gapped-deployment-setup-using-gitlab]]).

## Related concepts

- [[concept-openg2p-platform]]
- [[concept-openg2p-stack]]
- [[concept-registry-thin-overlay]]
- [[entity-commons]]
