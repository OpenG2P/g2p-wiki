---
title: OpenG2P Deployment
type: entity
slug: entity-openg2p-deployment
commit_sha: dbb76052166f0acf6e81551712c12b2628571194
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
  - raw/repos/openg2p-deployment/charts/g2p-bridge/Chart.yaml
  - raw/repos/openg2p-deployment/charts/g2p-bridge/Chart.lock
related:
  - entity-openg2p-commons-deployment
  - entity-keycloak-init
tags:
  - deployment
  - helm
  - kubernetes
  - infrastructure
  - mosip
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/dbb76052166f0acf6e81551712c12b2628571194/README.md
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/dbb76052166f0acf6e81551712c12b2628571194/charts/artifactory/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/dbb76052166f0acf6e81551712c12b2628571194/charts/artifactory/values.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/dbb76052166f0acf6e81551712c12b2628571194/charts/artifactory/templates/configmap-share.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/dbb76052166f0acf6e81551712c12b2628571194/charts/esignet/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/dbb76052166f0acf6e81551712c12b2628571194/charts/esignet/values.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/dbb76052166f0acf6e81551712c12b2628571194/charts/esignet/questions.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/dbb76052166f0acf6e81551712c12b2628571194/charts/esignet/templates/deployment.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/dbb76052166f0acf6e81551712c12b2628571194/charts/g2p-bridge/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/dbb76052166f0acf6e81551712c12b2628571194/charts/g2p-bridge/Chart.lock
---
## Purpose

`openg2p-deployment` is the central Helm chart monorepo for deploying the OpenG2P platform and its upstream MOSIP dependencies on Kubernetes. It does not contain application code; its artefact is a collection of Helm charts, each wrapping one service, that operators install into a cluster. The repo covers both OpenG2P-native services (G2P Bridge) and MOSIP-origin services that OpenG2P deployments depend on (Artifactory, eSignet), packaged under the OpenG2P Helm registry so they can be versioned and deployed consistently together.

## Public surface

This repository has no HTTP API surface. Its interface is the Helm values schema of each chart — operators interact with it by overriding `values.yaml` defaults at install time. Notable configuration surfaces across charts:

- **Artifactory**: exposes a single `artifactory_url_env` shared via a ConfigMap consumed by other MOSIP pods; operators configure artifact paths for IAM adapter, HSM client zip, virus scanner, cache provider, and preregistration bundles. Full path list in `charts/artifactory/templates/configmap-share.yaml`.
- **eSignet**: exposes a `questions.yaml` Rancher/Helm UI questionnaire covering hostname, Keycloak base URL, Spring Config source (Git repo vs raw configmap), and optional captcha configuration. Operators choose between Git-sourced Spring Config and an inline `application.properties` blob.
- **G2P Bridge**: bundles PostgreSQL and Redis as chart dependencies; operators enable or disable them via `postgresql.enabled` / `redis.enabled` to swap in external instances.

Istio Gateway and VirtualService templates are included in eSignet and other charts but are off by default; enabling them is the mechanism for external HTTPS ingress rather than traditional Ingress objects.

## Data model

Not applicable — this repository manages Kubernetes manifests, not a database schema. Each chart renders Kubernetes objects (Deployment, Service, ConfigMap, Job, ServiceMonitor, ServiceAccount, and optionally Gateway/VirtualService) but owns no persistent data model of its own. State lives in the cluster and in the applications these charts deploy.

## Rationale

The monorepo chart structure reflects OpenG2P's approach of owning the full deployment surface for partner integrations: rather than pointing operators at upstream MOSIP Helm repos directly, OpenG2P forks and re-publishes charts under `https://openg2p.github.io/openg2p-helm`. This allows version pinning and patching (e.g., the Artifactory chart comment notes the image version is "a slightly modified version of 1.1.5 to make it compatible with biosdk 'develop' version") without waiting on upstream MOSIP releases.

All charts depend on a shared `common` library chart (version 2.30.0) from the OpenG2P Helm registry, which provides standardised helpers for image resolution, label generation, affinity presets, and pull secret management. This is the Bitnami common-chart pattern adapted for OpenG2P's registry.

The choice of Istio Gateway/VirtualService over standard Kubernetes Ingress is notable: all external routing is modelled in Istio objects, reflecting that target cluster environments are expected to run Istio as the service mesh.

The postgres-init Job pattern (visible in the eSignet chart) separates database schema initialisation from application startup — the Job runs once at install time rather than embedding migration logic in the application container's entrypoint, which avoids race conditions on rolling upgrades.

## State and lifecycle

Not applicable — Helm charts themselves carry no application lifecycle state. Deployed resources transition through Kubernetes object states (Pending → Running), and the postgres-init Job runs to Completion once and is not retried by default.

## Dependencies

**Internal (OpenG2P ecosystem):**
- G2P Bridge application image (deployed via `charts/g2p-bridge`)
- Keycloak (referenced in eSignet values as `global.keycloakBaseUrl`) — no flow page exists yet

**External:**
- Kubernetes (target platform, assumed ≥ v1.19 based on `apiVersion` capability helpers)
- Istio (service mesh; Gateway/VirtualService API `networking.istio.io/v1beta1` and `v1alpha3`)
- Bitnami PostgreSQL chart (15.x) and Redis chart (18.x) — consumed as subchart dependencies in g2p-bridge
- MOSIP container images: `mosipid/artifactory-server:1.2.0.2`, `mosipid/esignet:1.4.1`
- Prometheus Operator (`monitoring.coreos.com/v1` ServiceMonitor in eSignet)
- OpenG2P Helm common library (`https://openg2p.github.io/openg2p-helm`, version 2.30.0)

## Cross-layer flows

- Cluster bootstrap / service wiring flow — operators install charts from this repo in sequence to stand up the OpenG2P platform; Artifactory must be healthy before eSignet OIDC UI starts (the OIDC UI init command curl-retries the artifactory URL before launching nginx) — no flow page exists yet.

## Deployment shape

Each chart deploys independently into a Kubernetes namespace. Observed chart inventory:

- `charts/artifactory` — single Deployment, ClusterIP Service, no persistent storage by default; serves binary artifacts to other MOSIP pods over HTTP.
- `charts/esignet` — two Deployments (Spring Boot backend + nginx OIDC UI), one postgres-init Job, optional ServiceMonitor; Spring Config sourced from Git or inline ConfigMap.
- `charts/g2p-bridge` — Deployment with bundled PostgreSQL (StatefulSet) and Redis (StatefulSet) subcharts; all three can be externalized.

Persistence is disabled by default in all charts (`persistence.enabled: false`), with placeholders for `storageClass` and `accessModes` when operators need persistent volumes.

All charts use rolling update strategy by default. Resource requests/limits are provided as defaults in Artifactory (`200m` CPU, `1500Mi` memory limit) but left to operator discretion in eSignet.

## Where to read deeper

- `raw/repos/openg2p-deployment/charts/artifactory/values.yaml` — full Artifactory configuration surface including artifact path defaults
- `raw/repos/openg2p-deployment/charts/artifactory/templates/configmap-share.yaml` — the ConfigMap shared across MOSIP pods, mapping service URLs
- `raw/repos/openg2p-deployment/charts/esignet/values.yaml` — full eSignet values including OIDC UI, Istio, Prometheus, postgres-init sub-sections
- `raw/repos/openg2p-deployment/charts/esignet/questions.yaml` — operator-facing install questionnaire (Rancher UI)
- `raw/repos/openg2p-deployment/charts/g2p-bridge/Chart.yaml` and `Chart.lock` — dependency pinning for postgresql and redis subcharts
- Deployment guide: `https://docs.openg2p.org/v/1.1` (referenced in README; not mirrored in raw/)
