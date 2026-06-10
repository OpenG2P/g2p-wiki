---
title: OpenG2P Deployment
type: entity
slug: entity-openg2p-deployment
commit_sha: 540d8c2c329c3d887fdd198a8f85a48f111b0d4f
sources:
  - raw/repos/openg2p-deployment/README.md
  - raw/repos/openg2p-deployment/charts/artifactory/Chart.yaml
  - raw/repos/openg2p-deployment/charts/artifactory/values.yaml
  - raw/repos/openg2p-deployment/charts/esignet/Chart.yaml
  - raw/repos/openg2p-deployment/charts/esignet/values.yaml
  - raw/repos/openg2p-deployment/charts/esignet/questions.yaml
  - raw/repos/openg2p-deployment/charts/esignet/templates/deployment.yaml
  - raw/repos/openg2p-deployment/charts/esignet/templates/gateway.yaml
  - raw/repos/openg2p-deployment/charts/esignet/templates/virtualservice.yaml
  - >-
    raw/repos/openg2p-deployment/charts/esignet/templates/oidc-ui/deployment.yaml
  - raw/repos/openg2p-deployment/charts/esignet/templates/postgresInit/job.yaml
  - raw/repos/openg2p-deployment/charts/esignet/templates/servicemonitor.yaml
  - raw/repos/openg2p-deployment/charts/g2p-bridge/Chart.yaml
  - raw/repos/openg2p-deployment/charts/g2p-bridge/Chart.lock
related: []
tags:
  - deployment
  - helm
  - kubernetes
  - infrastructure
  - esignet
  - g2p-bridge
  - mosip
created: 2026-06-10T00:00:00.000Z
updated: 2026-06-10T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/540d8c2c329c3d887fdd198a8f85a48f111b0d4f/README.md
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/540d8c2c329c3d887fdd198a8f85a48f111b0d4f/charts/artifactory/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/540d8c2c329c3d887fdd198a8f85a48f111b0d4f/charts/artifactory/values.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/540d8c2c329c3d887fdd198a8f85a48f111b0d4f/charts/esignet/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/540d8c2c329c3d887fdd198a8f85a48f111b0d4f/charts/esignet/values.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/540d8c2c329c3d887fdd198a8f85a48f111b0d4f/charts/esignet/questions.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/540d8c2c329c3d887fdd198a8f85a48f111b0d4f/charts/esignet/templates/deployment.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/540d8c2c329c3d887fdd198a8f85a48f111b0d4f/charts/esignet/templates/gateway.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/540d8c2c329c3d887fdd198a8f85a48f111b0d4f/charts/esignet/templates/virtualservice.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/540d8c2c329c3d887fdd198a8f85a48f111b0d4f/charts/esignet/templates/oidc-ui/deployment.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/540d8c2c329c3d887fdd198a8f85a48f111b0d4f/charts/esignet/templates/postgresInit/job.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/540d8c2c329c3d887fdd198a8f85a48f111b0d4f/charts/esignet/templates/servicemonitor.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/540d8c2c329c3d887fdd198a8f85a48f111b0d4f/charts/g2p-bridge/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/540d8c2c329c3d887fdd198a8f85a48f111b0d4f/charts/g2p-bridge/Chart.lock
---
## Purpose

`openg2p-deployment` is the Helm chart repository for running the OpenG2P stack on Kubernetes. It is not an application in its own right; it is the packaging and configuration surface that operators use to deploy OpenG2P services into a cluster. The repository bundles charts for infrastructure components shared across OpenG2P deployments — notably the MOSIP Artifactory artifact server, the eSignet OIDC provider (with its paired OIDC UI frontend), and the G2P Bridge payment-disbursement service. It serves as the single operator-facing artefact for standing up a working OpenG2P environment.

## Public surface

This repository exposes no HTTP or API surface of its own. Its interface to operators is a set of Helm charts, each with a `values.yaml` that defines the tunable configuration surface. The eSignet chart additionally ships a `questions.yaml` that drives a Rancher-style UI installer wizard, making hostname, Spring config mode, captcha, and Keycloak URL the primary operator-facing knobs.

All charts build on the `common` library from `https://openg2p.github.io/openg2p-helm` (version 2.30.0), which standardises image resolution, label generation, affinity helpers, and pull secret handling. This means operators interact with a consistent values structure across charts rather than per-chart bespoke schemas.

Charts currently present:
- **artifactory** — MOSIP Artifactory file-server; serves runtime JARs, IAM adapters, antivirus wrappers, and HSM client zips that other Spring services fetch at boot.
- **esignet** — MOSIP eSignet OIDC provider; two-component chart (Spring Boot backend + nginx-served OIDC UI frontend).
- **g2p-bridge** — G2P Bridge disbursement service; bundles PostgreSQL and Redis as optional subcharts.

## Data model

This repository owns no data model of its own. Each chart that bundles data stores (g2p-bridge bundles PostgreSQL 15.x and Redis 18.x as conditional subcharts) delegates schema ownership to the application image. The eSignet chart runs a one-shot Kubernetes Job (`postgresInit`) at install time to initialise its database schema before the main Spring Boot pod starts — the job is a separate container, not a migration framework.

The Artifactory chart serves static file content and carries no relational store.

## Rationale

The choice of Helm over plain manifests reflects OpenG2P's multi-environment deployment reality: the same chart must run on a developer sandbox, a national pilot, and a production cluster, with different resource sizing, hostnames, and config sources. The `common` library dependency avoids copy-paste drift of boilerplate across charts.

The decision to support two Spring config modes (git-backed vs inline ConfigMap) is visible in the eSignet chart's `questions.yaml` and values: git-backed config (`springConfig.gitRepo.enabled: true`) is the flexible multi-environment path; raw ConfigMap config is the quick-start path for evaluators who don't want to stand up a Spring Cloud Config Server. Both are first-class.

Istio service-mesh integration (Gateway + VirtualService) appears in esignet for both the backend and OIDC UI, enabling path-based routing, TLS termination, and header injection without touching application code. The OIDC UI's startup command explicitly waits for the Artifactory service to be reachable before starting nginx — a boot-ordering dependency encoded in the container command rather than Kubernetes init containers, likely for compatibility with the common chart structure.

The artifactory chart carries labels from the `mosip` group (`app.kubernetes.io/group: mosip`), indicating these components are upstream MOSIP infrastructure packaged here for OpenG2P's convenience rather than built by OpenG2P.

## State and lifecycle

Not applicable — this repository contains deployment configuration, not runtime state machines. Boot-ordering is the only lifecycle concern: the eSignet OIDC UI blocks startup until Artifactory is reachable, and the `postgresInit` Job must complete before the eSignet backend passes readiness.

## Dependencies

**Internal (other OpenG2P components):**
- openg2p-helm `common` library (chart library, version 2.30.0) — used by all charts for shared templating helpers.

**External (infrastructure):**
- Kubernetes — target runtime for all charts.
- Istio — service mesh; used by esignet for Gateway and VirtualService resources. Without Istio, `istio.enabled: false` falls back to cluster-internal ClusterIP services.
- Keycloak — required by esignet for API auth validation; configured via `global.keycloakBaseUrl`.
- Spring Cloud Config Server (optional, external) — if git-backed config is enabled, eSignet fetches `application.properties` from a remote git repo at startup.
- PostgreSQL 15.x — bundled as a Bitnami subchart in g2p-bridge; can be replaced with an external instance.
- Redis 18.x — bundled as a Bitnami subchart in g2p-bridge; can be replaced with an external instance.
- MOSIP container images (`mosipid/artifactory-server`, `mosipid/esignet`) — pulled from Docker Hub.

## Cross-layer flows

No flow pages exist yet. Flows involving this repository would include:

- eSignet OIDC authentication flow (browser → OIDC UI → eSignet backend → MOSIP IDA) — no flow page exists yet.
- G2P Bridge disbursement flow (benefit programme → bridge → payment rail) — no flow page exists yet.
- Artifactory boot-dependency flow (eSignet OIDC UI waits for Artifactory before serving traffic) — no flow page exists yet.

## Deployment shape

Each chart deploys as one or more Kubernetes Deployments behind a ClusterIP Service, exposed externally via Istio VirtualService/Gateway when Istio is enabled. The Artifactory chart runs as a single replica (stateless file server). The eSignet chart runs two Deployments — the Spring Boot backend and the OIDC UI nginx container — sharing a ServiceAccount and optionally Prometheus metrics via a ServiceMonitor. The G2P Bridge chart runs one Deployment with conditionally embedded PostgreSQL and Redis StatefulSets.

Resource requests and limits are left unset by default in most charts (a conscious choice noted in the values comments), requiring operators to tune based on environment. Java heap size is a separate `javaOpts` knob.

See individual chart templates and values files under `raw/repos/openg2p-deployment/charts/`.

## Where to read deeper

- `raw/repos/openg2p-deployment/charts/esignet/values.yaml` — full eSignet configuration surface including Istio, Spring config, OIDC UI, and metrics options.
- `raw/repos/openg2p-deployment/charts/esignet/questions.yaml` — operator-facing installer questions; the shortest path to understanding the minimum required configuration.
- `raw/repos/openg2p-deployment/charts/esignet/templates/deployment.yaml` and `oidc-ui/deployment.yaml` — shows the two-component structure and how Spring config is mounted.
- `raw/repos/openg2p-deployment/charts/g2p-bridge/Chart.yaml` and `Chart.lock` — g2p-bridge subchart dependency pinning (PostgreSQL 15.4.1, Redis 18.19.4).
- `raw/repos/openg2p-deployment/charts/artifactory/templates/configmap-share.yaml` — shows the URL injection pattern that other services use to locate Artifactory at runtime.
