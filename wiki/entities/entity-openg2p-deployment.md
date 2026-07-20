---
title: OpenG2P Deployment
type: entity
slug: entity-openg2p-deployment
commit_sha: 46b654bfd6c3efe9a09c33d9e09556a3bdb89679
sources:
  - raw/repos/openg2p-deployment/README.md
  - raw/repos/openg2p-deployment/charts/artifactory/Chart.yaml
  - raw/repos/openg2p-deployment/charts/artifactory/values.yaml
  - >-
    raw/repos/openg2p-deployment/charts/artifactory/templates/configmap-share.yaml
  - raw/repos/openg2p-deployment/charts/esignet/Chart.yaml
  - raw/repos/openg2p-deployment/charts/esignet/values.yaml
  - raw/repos/openg2p-deployment/charts/esignet/questions.yaml
  - raw/repos/openg2p-deployment/charts/esignet/templates/deployment.yaml
  - raw/repos/openg2p-deployment/charts/esignet/templates/virtualservice.yaml
  - raw/repos/openg2p-deployment/charts/esignet/templates/servicemonitor.yaml
  - raw/repos/openg2p-deployment/charts/g2p-bridge/Chart.yaml
  - raw/repos/openg2p-deployment/charts/g2p-bridge/Chart.lock
  - raw/repos/openg2p-deployment/charts/g2p-bridge/README.md
related:
  - entity-g2p-bridge
  - entity-keycloak-init
tags:
  - deployment
  - helm
  - kubernetes
  - infrastructure
  - mosip
  - esignet
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/46b654bfd6c3efe9a09c33d9e09556a3bdb89679/README.md
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/46b654bfd6c3efe9a09c33d9e09556a3bdb89679/charts/artifactory/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/46b654bfd6c3efe9a09c33d9e09556a3bdb89679/charts/artifactory/values.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/46b654bfd6c3efe9a09c33d9e09556a3bdb89679/charts/artifactory/templates/configmap-share.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/46b654bfd6c3efe9a09c33d9e09556a3bdb89679/charts/esignet/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/46b654bfd6c3efe9a09c33d9e09556a3bdb89679/charts/esignet/values.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/46b654bfd6c3efe9a09c33d9e09556a3bdb89679/charts/esignet/questions.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/46b654bfd6c3efe9a09c33d9e09556a3bdb89679/charts/esignet/templates/deployment.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/46b654bfd6c3efe9a09c33d9e09556a3bdb89679/charts/esignet/templates/virtualservice.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/46b654bfd6c3efe9a09c33d9e09556a3bdb89679/charts/esignet/templates/servicemonitor.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/46b654bfd6c3efe9a09c33d9e09556a3bdb89679/charts/g2p-bridge/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/46b654bfd6c3efe9a09c33d9e09556a3bdb89679/charts/g2p-bridge/Chart.lock
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/46b654bfd6c3efe9a09c33d9e09556a3bdb89679/charts/g2p-bridge/README.md
---
## Purpose

`openg2p-deployment` is the Kubernetes packaging layer for the OpenG2P stack. It ships as a collection of Helm charts that deploy both OpenG2P's own services (G2P Bridge) and the MOSIP-ecosystem components those services depend on (eSignet, Artifactory). The repository is not application code — it is the operator-facing artefact that translates the OpenG2P service graph into runnable Kubernetes resources. Operators apply these charts to stand up a complete environment; developers rarely touch this repo unless adding a new service to the fleet.

## Public surface

The public interface of this repository is its set of Helm chart `values.yaml` files. Each chart under `charts/` is independently packageable and installable. The charts visible in the structural files are:

- **`artifactory`** (v12.0.3, MOSIP Artifactory 1.2.0.2) — serves binary artefacts (IAM adapters, HSM client ZIPs, antivirus scanners) as a plain HTTP file server. It publishes a `ConfigMap` (`<name>-share`) that other pods mount to discover artefact URLs as environment variables — an indirect coupling mechanism rather than a service mesh call.
- **`esignet`** (v1.4.3, eSignet 1.4.1) — MOSIP's OIDC/authentication server. The chart deploys two separable components: the Spring Boot backend and an optional OIDC UI (nginx frontend). Spring configuration can be sourced from a Git repository or supplied inline as `springConfig.rawConfig`. An optional `postgresInit` Job handles schema initialisation. Prometheus `ServiceMonitor` is opt-in. Istio `Gateway` + `VirtualService` resources are generated when `istio.enabled=true`.
- **`g2p-bridge`** (v0.1.0) — the OpenG2P payment bridge service. Bundles PostgreSQL 15.x and Redis 18.x as subchart dependencies via Bitnami OCI charts, meaning a single `helm install` provisions the bridge's data stores alongside the application.

All charts share a common Helm library dependency (`openg2p-helm/common` at `https://openg2p.github.io/openg2p-helm`), which provides shared template helpers (`common.images.image`, `common.labels.standard`, `common.affinities.*`, etc.).

Full values interfaces are in each chart's `values.yaml` under `raw/repos/openg2p-deployment/charts/<name>/`.

## Data model

This repository owns no application data model. The g2p-bridge chart provisions a PostgreSQL instance whose schema is managed by the `openg2p-g2p-bridge` application; the esignet chart provisions a postgres-init Job that applies eSignet's schema. Neither schema is defined here — this repo only wires up the infrastructure.

The non-obvious structural relationship is the `artifactory` ConfigMap pattern: Artifactory's base URL and per-artefact paths are written into a shared `ConfigMap` (`<name>-share`) at deploy time. Other pods in the same namespace reference this ConfigMap to resolve download URLs, creating an implicit deploy-time coupling between the Artifactory chart and any chart that consumes IAM adapters or HSM client ZIPs.

## Rationale

The decision to bundle MOSIP components (Artifactory, eSignet) alongside OpenG2P charts in one repository reflects the operational reality that a working OpenG2P deployment requires these MOSIP services to be present. Keeping them here means operators have a single repository to clone for a full environment, rather than orchestrating chart installs from multiple upstream sources. The tradeoff is that MOSIP chart versions are pinned here and must be manually updated when MOSIP ships new releases.

The g2p-bridge chart's choice to embed PostgreSQL and Redis as subcharts (rather than requiring externally-managed instances) trades operational simplicity (fewer pre-requisites for a dev/sandbox install) against production flexibility (operators running managed databases must override `postgresql.enabled=false` and supply external connection strings). This pattern matches OpenG2P's sandbox-first deployment philosophy.

Sources are largely silent on additional rationale; confidence is medium.

## State and lifecycle

Not applicable — this repository contains no lifecycle state machines. Lifecycle state (payment batches, beneficiary records) lives in the application services this repo deploys.

## Dependencies

**Internal (OpenG2P/MOSIP ecosystem):**
- `openg2p-helm` common library chart — shared Helm template helpers used by all charts in this repo
- G2P Bridge application image (`openg2p-g2p-bridge`) — deployed by the g2p-bridge chart
- MOSIP eSignet image (`mosipid/esignet:1.4.1`) — deployed by the esignet chart
- MOSIP Artifactory image (`mosipid/artifactory-server:1.2.0.2`) — deployed by the artifactory chart

**External infrastructure:**
- Kubernetes cluster (target runtime)
- Bitnami OCI registry (`registry-1.docker.io/bitnamicharts`) — source of PostgreSQL 15.4.1 and Redis 18.19.4 subcharts
- Keycloak — required by eSignet for API auth validation (`global.keycloakBaseUrl`)
- Istio service mesh — optional but natively supported via Gateway/VirtualService templates in esignet
- Prometheus operator — optional ServiceMonitor support in esignet

## Cross-layer flows

- The g2p-bridge chart provisions the infrastructure (PostgreSQL + Redis) on which the G2P Bridge service operates, enabling bridge payment disbursement flows. [[flow-bridge-spar-resolution]] — Bridge → SPAR Address Resolution Flow runs atop the infrastructure deployed by this chart.
- Artifactory artefact-serving flow — Artifactory's `ConfigMap` is consumed by MOSIP components (registration processor, biometric SDK) to download IAM adapters and HSM client ZIPs at container startup — no flow page exists yet.
- eSignet OIDC authentication flow — the esignet chart deploys the service that issues OIDC tokens consumed by OpenG2P beneficiary-facing portals and staff portals — no flow page exists yet.

## Deployment shape

Each chart under `charts/` deploys independently to a Kubernetes namespace. Typical shape per chart:

- **artifactory**: 1 Deployment (1 replica by default), 1 Service (ClusterIP), 1 ConfigMap (shared artefact URL map), 1 ServiceAccount. Stateless; persistence disabled by default.
- **esignet**: 1–2 Deployments (esignet backend + optional oidcUi), 1–2 Services, optional Istio Gateway + VirtualService pair, optional PostgreSQL init Job, optional ServiceMonitor. Spring config injected via ConfigMap or Git-sourced secret.
- **g2p-bridge**: 1 Application Deployment + bundled PostgreSQL StatefulSet + Redis StatefulSet (when subcharts enabled). The heaviest chart in the repository in terms of resource footprint.

Config surface is values-file-driven. Operators override `values.yaml` defaults per environment (sandbox vs. production) by supplying a `-f overrides.yaml` at install time. Helm chart installation instructions point to `https://docs.openg2p.org/v/1.1`.

## Where to read deeper

- `raw/repos/openg2p-deployment/charts/g2p-bridge/Chart.yaml` — bridge chart metadata and subchart dependency versions
- `raw/repos/openg2p-deployment/charts/g2p-bridge/Chart.lock` — pinned PostgreSQL and Redis subchart SHAs
- `raw/repos/openg2p-deployment/charts/esignet/values.yaml` — full esignet configuration surface including Spring config, Istio, OIDC UI, and Postgres init toggles
- `raw/repos/openg2p-deployment/charts/esignet/questions.yaml` — operator-facing install prompts; the canonical list of what an operator must supply to run eSignet
- `raw/repos/openg2p-deployment/charts/artifactory/templates/configmap-share.yaml` — the artefact URL broadcast pattern
- `raw/repos/openg2p-deployment/charts/artifactory/values.yaml` — resource limits and artefact path configuration for Artifactory
