---
title: OpenG2P Registry Gen2 Deployment
type: entity
slug: entity-openg2p-registry-gen2-deployment
commit_sha: a535f89e8ec52b9d62fcc5fca40b91d42a814a4c
sources:
  - raw/repos/openg2p-registry-gen2-deployment/README.md
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/questions.yaml
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/_helpers.tpl
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/db-seed/job.yaml
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/logging/flow.yaml
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/staff-portal-api/deployment.yaml
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/partner-api/deployment.yaml
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/bene-portal-api/deployment.yaml
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/celery-beat-producer/deployment.yaml
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/celery-worker/deployment.yaml
related: []
tags:
  - helm
  - kubernetes
  - registry
  - gen2
  - deployment
  - infrastructure
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Purpose

`openg2p-registry-gen2-deployment` is the Helm chart repository that packages and orchestrates the Kubernetes deployment of the OpenG2P Registry Gen2 system. It bundles six application workloads — Staff Portal API, Staff Portal UI, Partner API, Beneficiary Portal API, Celery Beat Producer, and Celery Worker — into a single installable chart named `openg2p-registry`. The chart also manages optional sub-charts for PostgreSQL initialisation, Redis, the OpenG2P ID Generator, and Keycloak realm/client setup, providing a single installation surface for a complete Registry Gen2 environment.

## Public surface

This is a deployment repository; it does not expose HTTP endpoints itself. It templates and wires the following services into the cluster:

- **Staff Portal API** — Kubernetes Service (HTTP); exposed via Istio Gateway + VirtualService when `staffPortalApi.enabled: true`. Liveness probed at `/ping`.
- **Staff Portal UI** — Kubernetes Service (HTTP); exposed via Istio when `staffPortalUi.enabled: true`. Liveness probed at `/`.
- **Partner API** — Kubernetes Service (HTTP); exposed via Istio Gateway + VirtualService when `partnerApi.enabled: true`. Liveness probed at `/ping`.
- **Beneficiary Portal API** — Kubernetes Service (HTTP); exposed via Istio Gateway + VirtualService when `benePortalApi.enabled: true`. Liveness probed at `/ping`.
- **Celery Beat Producer** — no HTTP endpoint; Kubernetes Deployment only.
- **Celery Worker** — no HTTP endpoint; Kubernetes Deployment only.

Each HTTP-facing component generates an Istio `Gateway` (ports 8080/HTTP2 and 8443/HTTPS) and a `VirtualService` with configurable URI prefix and rewrite rules. HPA is supported for Staff Portal API, Partner API, and Beneficiary Portal API.

The chart exposes a `questions.yaml` configuration surface (Rancher UI compatible) organised into groups: General, Images, Logging, DB Seed, ID Generator, and Audit Manager.

## Data model

This repository contains no database migrations. Schema ownership lies in the application repos (Staff Portal API, Partner API, Beneficiary Portal API). The chart ships a post-install/post-upgrade Kubernetes `Job` (`db-seed`) that:

1. Waits for PostgreSQL readiness via `pg_isready`.
2. Waits for all enabled API pods to respond on their `/ping` endpoints.
3. Runs a DB seed container (image configurable via `dbSeed.image`) with `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, and `PGPASSWORD` (sourced from a Kubernetes Secret named by `global.registryDBSecret`). The `LOAD_SAMPLE_DATA` flag controls whether sample/demo data is also loaded.

Canonical reference: `raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/db-seed/job.yaml`.

## Dependencies

**Internal (other OpenG2P entities):**
- OpenG2P Staff Portal API (application container image; chart deploys and health-checks it)
- OpenG2P Partner API (application container image)
- OpenG2P Beneficiary Portal API (application container image)
- OpenG2P ID Generator — deployed as a sub-chart (`openg2p-id-generator` v1.0.0, alias `idgenerator`; conditional on `idgenerator.enabled`)
- OpenG2P Audit Manager — integrated via `global.auditEnabled` + `global.auditManagerUrl`; available from Staff Portal API 1.1.x

**External:**
- PostgreSQL — external database server; host configured via `global.postgresqlHost`. Initialised by the `postgres-init` sub-chart (v1.1.0, conditional).
- Redis — message broker for Celery; deployed as a sub-chart (`redis` v19.6.4, conditional on `redis.enabled`).
- Keycloak — OIDC identity provider; realm and client provisioned by the `keycloak-init` sub-chart (v1.1.0-develop, conditional). Base URL configured via `global.keycloakBaseUrl`.
- Istio — service mesh; Gateway and VirtualService resources are rendered per component when `istio.enabled: true`.
- Logging operator (Banzai/Fluentd) — a `Flow` CRD is emitted when `logging.enabled: true`, routing JSON pod logs to a named Fluent `Output` resource created by a commons-base chart.

## Deployment shape

The chart (`openg2p-registry` v0.0.0-develop) renders the following Kubernetes workloads:

| Workload | Kind | Conditional flag |
|---|---|---|
| staff-portal-api | Deployment | `staffPortalApi.enabled` |
| staff-portal-ui | Deployment | `staffPortalUi.enabled` |
| partner-api | Deployment | `partnerApi.enabled` |
| bene-portal-api | Deployment | `benePortalApi.enabled` |
| celery-beat-producer | Deployment | `celeryBeatProducer.enabled` |
| celery-worker | Deployment | `celeryWorker.enabled` |
| db-seed | Job (post-install/post-upgrade, backoffLimit 3) | `dbSeed.enabled` |
| postgres-init | Job (sub-chart) | `postgres-init.enabled` |
| redis | StatefulSet (sub-chart) | `redis.enabled` |
| idgenerator | Deployment (sub-chart) | `idgenerator.enabled` |
| keycloak-init | Job (sub-chart) | `keycloak-init.enabled` |

All API Deployments include an optional `postgres-checker` init container that blocks startup until the database port is reachable. Each component has its own ServiceAccount, Service, and optional HPA. Global config is threaded through `global.*` values; per-component env vars are rendered via the `baseEnvVars` / `envVars` Helm helpers defined in `_helpers.tpl`.

Logging uses a single namespace-scoped Banzai `Flow` resource that selects pods by `app.kubernetes.io/instance` label and configured container names, parses JSON logs, and routes them to the output reference named in `logging.outputRef`.

## Where to read deeper

- Chart metadata and sub-chart versions: `raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml`
- Full configurable parameter surface (Rancher UI questions): `raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/questions.yaml`
- DB seed sequencing logic: `raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/db-seed/job.yaml`
- Env-var rendering helpers: `raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/_helpers.tpl`
- Logging flow: `raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/logging/flow.yaml`
