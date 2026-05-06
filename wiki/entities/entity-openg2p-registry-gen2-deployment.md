---
title: OpenG2P Registry Gen2 Deployment
type: entity
slug: entity-openg2p-registry-gen2-deployment
commit_sha: a535f89e8ec52b9d62fcc5fca40b91d42a814a4c
sources:
  - raw/repos/openg2p-registry-gen2-deployment/README.md
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/questions.yaml
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/db-seed/job.yaml
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/logging/flow.yaml
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/_helpers.tpl
related:
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-core
tags:
  - registry
  - helm
  - deployment
  - kubernetes
  - gen2
created: 2026-05-05T00:00:00.000Z
updated: 2026-05-05T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/questions.yaml
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/templates/db-seed/job.yaml
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/templates/logging/flow.yaml
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/templates/_helpers.tpl
---
## Purpose

This repository is the Kubernetes deployment artefact for OpenG2P Registry Gen2. It contains a single Helm umbrella chart (`openg2p-registry`) that coordinates the full Registry stack — Staff Portal API, Staff Portal UI, Partner API, Beneficiary Portal API, Celery Beat Producer, and Celery Worker — as one installable unit. Operators configure and install one chart to get the entire Registry; each component is independently toggleable. The chart is listed in the Rancher catalog (`catalog.cattle.io/display-name: "OpenG2P Registry"`) and uses `questions.yaml` to expose a structured installer UI.

## Public surface

This repository exposes no HTTP surface of its own — it is a deployment specification, not a service. Its public interface is the Helm values surface: around 30 configurable variables grouped into General, Images, Logging, DB Seed, ID Generator, and Audit Manager. Global settings (`global.registryHostname`, `global.postgresqlHost`, `global.keycloakBaseUrl`) are shared across all components. Full values schema is in `charts/openg2p-registry/questions.yaml`.

Notable config points:
- `global.auditEnabled` + `global.auditManagerUrl` — master switch for emitting audit events to OpenG2P Audit Manager; available from staff-portal-api 1.1.x only
- `dbSeed.loadSampleData` — controls whether demo/sample data is loaded; off by default
- `idgenerator.idGenerator.appConfig.idTypes` — configures ID type definitions (e.g. farmer 12-digit, household 10-digit) via the bundled ID Generator sub-chart

## Data model

No data model is owned by this repository. It provisions the infrastructure for the Registry application services that own the schema. The `db-seed` job loads configuration SQL scripts post-install, but the database tables themselves are created by the API services on startup (ORM auto-migrate pattern, not Helm-managed migrations).

## Rationale

The umbrella chart pattern was chosen so operators have a single install target for the entire Registry stack. A split into per-service charts would force operators to coordinate multiple releases with matching configuration. The trade-off is that the chart is larger, but `enabled` flags on every component let deployers install only what they need (e.g., partner-API-only, or APIs without the UI).

Redis and the ID Generator are sub-charts with `condition` guards — this allows using an external Redis or an external ID generator without overriding values, just by setting the flag to false.

The DB Seed job explicitly waits for all API `/ping` endpoints before running SQL scripts. This is required because the Registry APIs create their tables via ORM on startup; the seed job cannot run against a schema that doesn't exist yet. Celery Beat and Celery Worker are excluded from the health check loop (they expose no HTTP endpoint) and are assumed ready once the APIs are up.

## State and lifecycle

Helm-managed deployment lifecycle:

1. `postgres-init` sub-chart runs (if enabled) to create the database and user.
2. `keycloak-init` sub-chart runs (if enabled) to create the Keycloak realm and OIDC client.
3. API and UI Deployments start; each waits for PostgreSQL via a `postgres-checker` init container.
4. APIs run ORM auto-migrate on startup — tables are created at this point.
5. `db-seed` post-install/post-upgrade Job fires (hook weight 10): waits for DB reachability, polls each enabled API's `/ping`, then loads configuration SQL and optionally sample data.

## Dependencies

**Internal (OpenG2P)**:
- OpenG2P Registry Gen2 APIs (staff-portal-api, partner-api, bene-portal-api images)
- OpenG2P Registry Gen2 Celery (celery-beat-producer, celery-worker images)
- OpenG2P Staff Portal UI (staff-portal-ui image)
- `openg2p-id-generator` sub-chart (v1.0.0, conditional)
- OpenG2P Audit Manager — optional external service, wired via `global.auditManagerUrl`

**External**:
- PostgreSQL — external; host configured via `global.postgresqlHost`
- Redis — in-cluster via sub-chart (v19.6.4) or external; conditional
- Keycloak — external; `global.keycloakBaseUrl` required
- Istio service mesh — Gateways and VirtualServices are generated for staff-portal-api, partner-api, and bene-portal-api; required for ingress
- Banzai Cloud Logging Operator — optional; a `Flow` resource is created when `logging.enabled=true`, routing JSON pod logs to a pre-existing `Output` resource (created by commons-base)

## Cross-layer flows

No flow pages exist yet. This chart participates in the partner ingest flow and the staff portal registry management flow at the infrastructure layer.

## Deployment shape

Single Helm release produces:
- Up to 6 Kubernetes Deployments (staff-portal-api, staff-portal-ui, partner-api, bene-portal-api, celery-beat-producer, celery-worker) — all independently toggleable
- 1 post-install/post-upgrade Job (db-seed) — conditional
- Optional in-cluster Redis Deployment (sub-chart)
- Optional postgres-init Job (sub-chart)
- Optional keycloak-init Job (sub-chart)
- Optional ID Generator Deployment (sub-chart)
- Istio Gateway + VirtualService pairs for the three HTTP API components
- Banzai Cloud Logging `Flow` resource (conditional)
- HPA resources for staff-portal-api, partner-api, and bene-portal-api (conditional)

Each API Deployment includes a `postgres-checker` init container to gate startup on database availability.

## Where to read deeper

- `raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml` — sub-chart dependencies and versions
- `raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/questions.yaml` — full operator-facing config surface
- `raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/db-seed/job.yaml` — db-seed startup sequencing logic (init container wait chain)
- `raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/logging/flow.yaml` — Banzai Cloud logging integration
