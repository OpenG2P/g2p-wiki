---
title: OpenG2P IAM Service Deployment
type: entity
slug: entity-openg2p-iam-service-deployment
commit_sha: f2b425098dc833a72d1d5a561fd591275b5da4b8
sources:
  - raw/repos/openg2p-iam-service-deployment/README.md
  - >-
    raw/repos/openg2p-iam-service-deployment/charts/openg2p-iam-service/Chart.yaml
  - >-
    raw/repos/openg2p-iam-service-deployment/charts/openg2p-iam-service/values.yaml
  - >-
    raw/repos/openg2p-iam-service-deployment/charts/openg2p-iam-service/questions.yaml
  - >-
    raw/repos/openg2p-iam-service-deployment/charts/openg2p-iam-service/templates/iam-staff-portal-api/deployment.yaml
  - >-
    raw/repos/openg2p-iam-service-deployment/charts/openg2p-iam-service/templates/iam-staff-portal-api/login-providers-secret.yaml
  - >-
    raw/repos/openg2p-iam-service-deployment/charts/openg2p-iam-service/templates/iam-staff-portal-api/virtualservice.yaml
  - >-
    raw/repos/openg2p-iam-service-deployment/charts/openg2p-iam-service/templates/iam-staff-portal-api/gateway.yaml
related:
  - entity-openg2p-iam-service
  - entity-keycloak-init
  - entity-openg2p-helm
tags:
  - iam
  - deployment
  - helm
  - authentication
  - staff-portal
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-iam-service-deployment/blob/f2b425098dc833a72d1d5a561fd591275b5da4b8/README.md
  - >-
    https://github.com/OpenG2P/openg2p-iam-service-deployment/blob/f2b425098dc833a72d1d5a561fd591275b5da4b8/charts/openg2p-iam-service/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-iam-service-deployment/blob/f2b425098dc833a72d1d5a561fd591275b5da4b8/charts/openg2p-iam-service/values.yaml
  - >-
    https://github.com/OpenG2P/openg2p-iam-service-deployment/blob/f2b425098dc833a72d1d5a561fd591275b5da4b8/charts/openg2p-iam-service/questions.yaml
  - >-
    https://github.com/OpenG2P/openg2p-iam-service-deployment/blob/f2b425098dc833a72d1d5a561fd591275b5da4b8/charts/openg2p-iam-service/templates/iam-staff-portal-api/deployment.yaml
  - >-
    https://github.com/OpenG2P/openg2p-iam-service-deployment/blob/f2b425098dc833a72d1d5a561fd591275b5da4b8/charts/openg2p-iam-service/templates/iam-staff-portal-api/login-providers-secret.yaml
  - >-
    https://github.com/OpenG2P/openg2p-iam-service-deployment/blob/f2b425098dc833a72d1d5a561fd591275b5da4b8/charts/openg2p-iam-service/templates/iam-staff-portal-api/virtualservice.yaml
  - >-
    https://github.com/OpenG2P/openg2p-iam-service-deployment/blob/f2b425098dc833a72d1d5a561fd591275b5da4b8/charts/openg2p-iam-service/templates/iam-staff-portal-api/gateway.yaml
---
## Purpose

This repository holds the Helm chart (`openg2p-iam-service`) that deploys the OpenG2P IAM Staff Portal API into a Kubernetes cluster. It is the operational packaging layer for the IAM service — it does not contain application code, only the chart templates, default values, and Rancher-compatible questions that configure how the `iam-staff-portal-api` container runs, connects to its dependencies, and is exposed to staff-portal clients. The chart manages one primary Kubernetes workload, initialises its PostgreSQL schema, and seeds login-provider configuration at deploy time.

## Public surface

This is a deployment-only repository; it exposes no HTTP API itself. The chart installs the `iam-staff-portal-api` workload, which health-checks on `GET /ping`. Ingress is routed via an Istio VirtualService (with optional Gateway when edge termination is needed). The Rancher UI configuration surface is documented in `questions.yaml` and covers four groups: General (hostnames, DB host, Keycloak base URL, postgres-init toggle, service enable flag), Image (repository, tag), and Scaling (replica count, HPA toggle).

## Data model

The chart owns two persistent concerns:

- **PostgreSQL database** — initialised by the `postgres-init` dependency job. The database name and user are derived from the Helm release name at install time. No migration files are included in this repo; schema is managed by the application container itself.
- **`login_providers` table** — the chart renders the initial row(s) for this table as a Kubernetes Secret (`-login-providers`) and mounts it into the container at `dataMountPath/login_providers.json`. Keycloak OIDC endpoints (auth, token, userinfo, JWKS, metadata) are auto-derived from `keycloakBaseUrl + realm` at template render time. This means login provider configuration is a deploy-time concern, not a runtime database concern — changing a provider requires a Helm upgrade, not a DB update.

The `login_providers` secret schema is visible in `login-providers-secret.yaml`.

## Rationale

Two design decisions visible in the templates warrant attention:

**Login providers as a mounted Secret, not live DB rows.** The chart constructs the `login_providers.json` file from Helm values and mounts it read-only into the container. The application then reads this file to populate (or bootstrap) the `login_providers` table. This approach makes provider configuration declarative and version-controlled alongside the rest of the deployment, at the cost of requiring a Helm upgrade to change a provider.

**Redis as auth session store, not PostgreSQL.** Authentication transaction state is stored in Redis (`IAM_STAFF_AUTH_TRANSACTION_STORE_BACKEND: redis`), keeping the DB free of short-lived session data. Cookie expiry (`IAM_STAFF_AUTH_COOKIE_MAX_AGE: 1800` seconds) and the Redis TTL are expected to align; the chart does not enforce this explicitly.

**Istio-first ingress.** The chart defaults to Istio VirtualService ingress with `gateway: internal`, rather than a Kubernetes Ingress object. A separate Istio Gateway template exists for edge cases where the chart must own its own gateway, but it defaults to disabled.

## State and lifecycle

The chart drives a simple pod lifecycle:

1. `postgres-checker` init container polls PostgreSQL until the target database accepts connections.
2. The `postgres-init` job (conditional dependency) creates the database and user if not already present.
3. The `iam-staff-portal-api` container starts; startup probe hits `/ping` every 10 s, up to 30 failures before giving up.
4. Once passing, liveness (`/ping`, 30 s interval) and readiness (`/ping`, 10 s interval) probes take over.

Rolling update strategy is the default. HPA (CPU and memory targets) is available but disabled by default.

## Dependencies

**Internal (OpenG2P):**
- `entity-openg2p-iam-service` — the application image (`openg2p/iam-staff-portal-api`) this chart deploys.
- `entity-keycloak-init` / Keycloak — the OIDC identity provider; base URL, realm, and client secret are required values. The chart derives all OIDC endpoint URLs from these two values.
- `entity-openg2p-helm` — provides the `common` chart library (v2.30.0) for label helpers, image rendering, affinity presets, and capability detection; also provides the `postgres-init` sub-chart.

**External:**
- PostgreSQL — connection coordinates injected via `global.postgresqlHost`; password pulled from a named Kubernetes Secret.
- Redis — session/transaction store; expected at `commons-redis-master:6379`. No separate Redis chart is declared as a dependency; the release is assumed to be pre-existing in the namespace.

## Cross-layer flows

- Staff portal login flow (browser → IAM Staff Portal API → Keycloak OIDC → Redis session store → cookie set) — no flow page exists yet.
- Postgres-init database provisioning flow (Helm install → postgres-init job → PostgreSQL) — no flow page exists yet.

## Deployment shape

One Kubernetes Deployment (`iam-staff-portal-api`), one Service (ClusterIP, port 80 → container port 8000), one VirtualService, and one Secret for login providers. The `postgres-init` job runs as a Helm hook dependency. HPA is available for the main deployment. The chart is registered in the OpenG2P Rancher catalog via the `catalog.cattle.io/display-name` annotation.

See `charts/openg2p-iam-service/values.yaml` for the full configuration surface, and `charts/openg2p-iam-service/templates/` for all rendered Kubernetes manifests.

## Where to read deeper

- `raw/repos/openg2p-iam-service-deployment/charts/openg2p-iam-service/values.yaml` — canonical defaults for all configuration knobs including env vars, CORS origins, cookie settings, and login provider seed data.
- `raw/repos/openg2p-iam-service-deployment/charts/openg2p-iam-service/templates/iam-staff-portal-api/login-providers-secret.yaml` — shows exactly how Helm values are projected into the `login_providers` table row structure.
- `raw/repos/openg2p-iam-service-deployment/charts/openg2p-iam-service/templates/iam-staff-portal-api/deployment.yaml` — init container chain, volume mounts, probe definitions.
- `raw/repos/openg2p-iam-service-deployment/charts/openg2p-iam-service/questions.yaml` — Rancher UI configuration surface.
