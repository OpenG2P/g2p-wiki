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
  - >-
    raw/repos/openg2p-iam-service-deployment/charts/openg2p-iam-service/templates/iam-staff-portal-api/hpa.yaml
  - >-
    raw/repos/openg2p-iam-service-deployment/charts/openg2p-iam-service/templates/iam-staff-portal-api/service.yaml
related: []
tags:
  - helm
  - deployment
  - iam
  - keycloak
  - kubernetes
  - istio
  - staff-portal
  - authentication
created: 2026-06-10T00:00:00.000Z
updated: 2026-06-10T00:00:00.000Z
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
  - >-
    https://github.com/OpenG2P/openg2p-iam-service-deployment/blob/f2b425098dc833a72d1d5a561fd591275b5da4b8/charts/openg2p-iam-service/templates/iam-staff-portal-api/hpa.yaml
  - >-
    https://github.com/OpenG2P/openg2p-iam-service-deployment/blob/f2b425098dc833a72d1d5a561fd591275b5da4b8/charts/openg2p-iam-service/templates/iam-staff-portal-api/service.yaml
---
## Purpose

This repository is the Helm packaging for the OpenG2P IAM Staff Portal API — the authentication and session-management backend for the OpenG2P staff portal. It does not contain application code; the runtime image (`openg2p/iam-staff-portal-api`) lives in a separate source repository. The chart's job is to wire the service into a Kubernetes cluster: injecting Keycloak credentials, configuring OAuth login providers, connecting to PostgreSQL and Redis, and routing traffic through Istio. It is the operator-facing artefact for deploying staff portal authentication in an OpenG2P environment.

## Public surface

This is a deployment-only repository; it exposes no API of its own. The service it deploys (the IAM Staff Portal API container) listens on port 8000 and exposes a `/ping` health endpoint used by all three Kubernetes probes (startup, liveness, readiness). Traffic reaches the pod via an Istio VirtualService routed through the `internal` gateway by default; an optional standalone Istio Gateway is also templated for environments that need one.

The Rancher/Helm UI surface is defined in `questions.yaml`: nine configurable parameters across General (hostname, PostgreSQL host, Keycloak base URL, postgres-init toggle, component enable/disable), Image (repository, tag), and Scaling (replica count, HPA enable) groups.

## Data model

The IAM service owns one PostgreSQL database (name derived from the Helm release name). The schema itself is managed by the application at startup, not by the chart — no migration files are present in this repository. The chart creates the database and user via the `postgres-init` sub-chart job before the main pod starts.

One notable data artefact: the `login_providers` table (referenced by env var `IAM_STAFF_LOGIN_PROVIDERS_TABLE_NAME`). Rows in this table describe OAuth/OIDC login providers — Keycloak realm, client credentials, scopes, PKCE settings. The chart pre-populates this table indirectly: login provider definitions in `values.yaml` are rendered at deploy time into a Kubernetes Secret (`login-providers-secret.yaml`), which is then volume-mounted into the container at `/opt/iam-staff-portal-data/login_providers.json`. The env var `IAM_STAFF_LOGIN_PROVIDERS_TABLE_ENABLED: true` indicates the application reads from this file on startup to seed or reconcile the DB table.

Redis is used as the session/transaction-store backend (`IAM_STAFF_AUTH_TRANSACTION_STORE_BACKEND: redis`), not for persistent data.

## Rationale

Two design choices stand out:

**Login providers as a Helm-rendered secret, not a separate config step.** Keycloak OIDC endpoint URLs (authorization, token, userinfo, JWKS, well-known) are auto-constructed inside `login-providers-secret.yaml` by concatenating `keycloakBaseUrl + /realms/<realm>`. Operators supply only the base URL and realm name; the template handles the endpoint derivation. This reduces the chance of misconfiguration and means provider configuration is declarative in the Helm values — auditable, version-controlled, and repeatable across environments.

**Istio-native ingress with no Ingress resource.** The chart provisions a VirtualService (and optionally a Gateway) rather than a Kubernetes Ingress object. This matches the broader OpenG2P platform pattern, where Istio is the standard ingress mechanism. The VirtualService injects `x-forwarded-host` and `x-forwarded-proto` headers and defaults to routing via the shared `internal` gateway, meaning most deployments do not need the per-service Gateway template.

Why these choices exist at the deployment level (rather than being baked into the image) is not documented in the sources; the rationale above is inferred from the template structure.

## State and lifecycle

The chart orchestrates a startup ordering constraint: the `postgres-checker` init container loops until the database is reachable before the main container starts. The `postgres-init` sub-chart (when enabled) runs a Kubernetes Job to create the database and user — this must complete before the pod can succeed. There is no documented shutdown or migration lifecycle in the chart itself.

## Dependencies

**Internal (other OpenG2P components):**
- OpenG2P common Helm library (`openg2p/common` v2.30.0) — shared label, name, affinity, and image helpers
- OpenG2P `postgres-init` chart (develop) — database provisioning job
- The `openg2p/iam-staff-portal-api` container image (application source repository not identified in these files)

**External infrastructure:**
- PostgreSQL — primary persistent store; expected at `commons-postgresql` by default
- Redis — session and auth transaction store; expected at `commons-redis-master:6379`
- Keycloak — OIDC/OAuth2 provider; URL pattern `keycloak.<namespace>.openg2p.org`, realm `staff` by default
- Istio service mesh — required for ingress routing; `internal` gateway assumed present in the cluster

## Cross-layer flows

- Staff portal login (Keycloak OAuth callback → IAM service session creation → cookie issue to browser) — no flow page exists yet
- Operator install flow (Helm install → postgres-init job → postgres-checker init container → main pod start) — no flow page exists yet

## Deployment shape

Single deployable component (`iamStaffPortalApi`, enabled by default), one pod by default with HPA support (1–10 replicas on CPU/memory thresholds). The component runs as a ClusterIP service; external access is via Istio VirtualService on the hostname `staff-<iamHostname>`. Auth cookies are set with domain `.release-namespace.openg2p.org` for subdomain sharing across staff portal and related services. CORS allows origins for the registry application URL and the staff portal redirect URI, configured via `IAM_STAFF_CORS_ALLOW_ORIGINS`.

Config surface is moderate: ~10 global values (hostnames, DB coordinates, Keycloak URL, Redis install name, cookie domain) plus per-component env vars for the service itself. Secrets (DB password, Keycloak client secret) are pulled from existing Kubernetes Secrets by reference — not generated by this chart.

See `charts/openg2p-iam-service/values.yaml` for the full default values and `charts/openg2p-iam-service/questions.yaml` for the operator-facing config surface.

## Where to read deeper

- `raw/repos/openg2p-iam-service-deployment/charts/openg2p-iam-service/values.yaml` — canonical default config and all env var mappings
- `raw/repos/openg2p-iam-service-deployment/charts/openg2p-iam-service/templates/iam-staff-portal-api/login-providers-secret.yaml` — login provider rendering logic; shows how Keycloak endpoints are derived from base URL and realm
- `raw/repos/openg2p-iam-service-deployment/charts/openg2p-iam-service/templates/iam-staff-portal-api/deployment.yaml` — init container ordering, volume mounts, probe configuration
- `raw/repos/openg2p-iam-service-deployment/charts/openg2p-iam-service/Chart.yaml` — chart version and sub-chart dependencies
