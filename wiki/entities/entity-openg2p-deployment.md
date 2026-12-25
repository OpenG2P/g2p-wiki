---
title: OpenG2P Deployment
type: entity
slug: entity-openg2p-deployment
commit_sha: c87f82f6592fef2d8dad441ad93375b0e3cf74c6
sources:
  - raw/repos/openg2p-deployment/README.md
  - raw/repos/openg2p-deployment/charts/artifactory/Chart.yaml
  - raw/repos/openg2p-deployment/charts/artifactory/values.yaml
  - raw/repos/openg2p-deployment/charts/esignet/Chart.yaml
  - raw/repos/openg2p-deployment/charts/esignet/values.yaml
  - raw/repos/openg2p-deployment/charts/esignet/questions.yaml
  - raw/repos/openg2p-deployment/charts/idgenerator/Chart.yaml
  - raw/repos/openg2p-deployment/charts/idgenerator/values.yaml
  - raw/repos/openg2p-deployment/charts/idgenerator/questions.yaml
  - raw/repos/openg2p-deployment/charts/esignet/templates/deployment.yaml
  - >-
    raw/repos/openg2p-deployment/charts/idgenerator/templates/config-server/deployment.yaml
related: []
tags:
  - deployment
  - helm
  - kubernetes
  - infrastructure
  - mosip
  - esignet
  - automation
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/c87f82f6592fef2d8dad441ad93375b0e3cf74c6/README.md
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/c87f82f6592fef2d8dad441ad93375b0e3cf74c6/charts/artifactory/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/c87f82f6592fef2d8dad441ad93375b0e3cf74c6/charts/artifactory/values.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/c87f82f6592fef2d8dad441ad93375b0e3cf74c6/charts/esignet/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/c87f82f6592fef2d8dad441ad93375b0e3cf74c6/charts/esignet/values.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/c87f82f6592fef2d8dad441ad93375b0e3cf74c6/charts/esignet/questions.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/c87f82f6592fef2d8dad441ad93375b0e3cf74c6/charts/idgenerator/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/c87f82f6592fef2d8dad441ad93375b0e3cf74c6/charts/idgenerator/values.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/c87f82f6592fef2d8dad441ad93375b0e3cf74c6/charts/idgenerator/questions.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/c87f82f6592fef2d8dad441ad93375b0e3cf74c6/charts/esignet/templates/deployment.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/c87f82f6592fef2d8dad441ad93375b0e3cf74c6/charts/idgenerator/templates/config-server/deployment.yaml
input_hash: 3f32435e56333026b88f1dce914b344989cf487cd5cef64100141e3544838918
---
## Purpose

`openg2p-deployment` is the centralised Kubernetes deployment repository for OpenG2P. It packages Helm charts for MOSIP-derived components (eSignet, Artifactory, ID Generator, and others) adapted to OpenG2P's openg2p-helm library, and provides tiered automation scripts for three environment shapes: single-VM sandbox, multi-namespace environment scaffolding, and 3-node production clusters. It is not application code — it is the operational artefact that ops teams use to stand up and maintain the OpenG2P stack on Kubernetes.

## Public surface

This repository has no HTTP API surface. Its deployable surface is Helm charts under `charts/` and shell automation under `automation/`. Each chart is a parameterised Kubernetes workload definition; each automation tier is a scripted sequence of `kubectl`/`helm` operations.

Charts confirmed in the structural files: `artifactory`, `esignet`, `idgenerator`. Additional charts likely exist (the ingest extracted a subset). All charts depend on the shared `common` library at `https://openg2p.github.io/openg2p-helm` (version 2.30.0), which provides label helpers, image pull-secret handling, and affinity macros.

Each chart exposes a `questions.yaml` suitable for Rancher UI-driven installs, alongside a full `values.yaml` for `helm install --set` or GitOps workflows.

## Data model

No application data model — this is a deployment artefact. The Helm value hierarchy is the config surface:

- **Global values** — `imageRegistry`, `imagePullSecrets`, `keycloakBaseUrl` — propagate into every sub-chart via the `global:` key.
- **Spring config block** — each Spring Boot chart carries a `springConfig` or `springCloudConfig` section choosing between inline `rawConfig` (a full `application.properties` in a ConfigMap) and a Git-backed Spring Cloud Config server sidecar. The choice is mutually exclusive and gates a postgres-init Job.
- **Istio networking block** — each chart has an `istio.gateway` and `istio.virtualservice` sub-object; when enabled, these render `networking.istio.io` CRDs rather than standard Kubernetes Ingress.

The `artifactory` chart also publishes a share ConfigMap (`artifactory-share`) that injects artifact URL env vars into dependent pods — a cross-chart dependency conveyed at runtime through Kubernetes ConfigMap references.

## Rationale

**MOSIP upstream fork, not a clean wrapper.** The chart metadata credits `info@mosip.io` as original author but `info@openg2p.org` as maintainer, and the openg2p-helm common library replaces the MOSIP bitnami-fork common library. This indicates the charts were forked from MOSIP's upstream and re-homed into OpenG2P's Helm repository rather than consuming the MOSIP charts as a dependency. The benefit is full control over chart templates; the cost is manual upstream sync.

**Istio-first networking.** Charts render Istio `Gateway` and `VirtualService` resources rather than `Ingress`. This implies the target infrastructure runs an Istio service mesh, and traffic enters through a mesh-aware gateway rather than a vanilla ingress controller. This is a non-obvious constraint for operators used to standard Kubernetes ingress.

**Three-tier automation model.** The automation split (sandbox / environment / production) reflects a real deployment maturity curve in government G2P programmes: quick PoC on a single VM, then namespace/project scaffolding for a shared cluster, then a fully redundant 3-node production setup. The deliberate exclusion of Commons from the production automation (`install Commons from the Rancher UI only`) is a guard against automating a step that requires human validation of configuration.

**Spring Cloud Config as optional sidecar.** Charts optionally co-deploy a Spring Cloud Config server as a Deployment sidecar that serves `application.properties` from a Git repo. This externalises configuration from the Helm release, which is the standard MOSIP pattern — but adds a dependency on a reachable Git repo at boot time. When the Git config is disabled, `rawConfig` falls back to an inline ConfigMap.

## State and lifecycle

No application state machine. At deployment level, Helm release state applies: `pending-install → deployed → failed`. The esignet OIDC UI init-command pattern (`curl --retry 100` against artifactory) encodes a boot-time ordering dependency: the OIDC UI will not start until Artifactory is reachable, which serialises startup order without Kubernetes `initContainers`.

## Dependencies

**Internal (OpenG2P stack):**
- Keycloak — required by every Spring Boot chart for token validation (`keycloakBaseUrl` is a mandatory chart value)
- OpenG2P Commons — installed separately via Rancher UI in production; not managed by this repo's automation

**External:**
- Kubernetes cluster (any CNCF-conformant distribution; Rancher implied by UI references)
- Istio service mesh — required for the ingress layer; charts fall back to no ingress if Istio is disabled
- PostgreSQL — chart-local postgres-init Jobs initialise schemas; the DB server is external
- MOSIP Artifactory (`mosipid/artifactory-server`) — artifact distribution server; eSignet OIDC UI waits for it at startup
- Spring Cloud Config Git repo — external Git repository serving Spring Boot `application.properties` when git-backed config is enabled
- openg2p-helm Helm repository (`https://openg2p.github.io/openg2p-helm`) — hosts the `common` library chart and packaged application charts

## Cross-layer flows

No flow pages exist yet for deployment-level concerns. Relevant flows to document in future:

- eSignet → Keycloak token validation flow — no flow page exists yet
- Artifactory startup gating the OIDC UI boot — no flow page exists yet

## Deployment shape

Three automation tiers, each a distinct operational model:

| Tier | Path | Shape |
|---|---|---|
| Sandbox / PoC | `automation/sandbox/` | Single VM |
| Environment scaffolding | `automation/environment/` | Namespace + project + gateway; Commons is Rancher-UI-only |
| Production | `automation/production/` | 3-node cluster: reverse proxy + compute + storage nodes |

Each chart deploys as 1 Deployment (stateless, `replicaCount: 1` default) plus optional sidecars. The esignet chart also deploys an optional second Deployment for the OIDC UI (`oidcUi`). No StatefulSets or PersistentVolumeClaims in the confirmed charts — state is externalised to PostgreSQL.

Prometheus scraping is wired via optional `ServiceMonitor` CRDs (Prometheus Operator pattern) in at least the esignet chart.

## Where to read deeper

- [`raw/repos/openg2p-deployment/README.md`](https://github.com/OpenG2P/openg2p-deployment/blob/main/README.md) — automation tier overview
- [`raw/repos/openg2p-deployment/charts/esignet/values.yaml`](https://github.com/OpenG2P/openg2p-deployment/blob/main/charts/esignet/values.yaml) — full esignet config surface including Istio, Spring config, OIDC UI toggles
- [`raw/repos/openg2p-deployment/charts/esignet/questions.yaml`](https://github.com/OpenG2P/openg2p-deployment/blob/main/charts/esignet/questions.yaml) — Rancher-facing config surface (what an operator is asked to supply)
- [`raw/repos/openg2p-deployment/charts/idgenerator/values.yaml`](https://github.com/OpenG2P/openg2p-deployment/blob/main/charts/idgenerator/values.yaml) — Spring Cloud Config sidecar pattern
- [`raw/repos/openg2p-deployment/charts/artifactory/templates/configmap-share.yaml`](https://github.com/OpenG2P/openg2p-deployment/blob/main/charts/artifactory/templates/configmap-share.yaml) — the cross-chart env var sharing mechanism
- `raw/repos/openg2p-deployment/automation/production/README.md` — production 3-node setup detail (not extracted in this ingest; worth reading)
