---
title: OpenG2P Registry Gen 2 Platform Architecture
type: comparison
slug: comparison-registry-gen2-platform-architecture
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-celery/README.md
  - raw/repos/openg2p-registry-gen2-standards/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/gitbook/products/registry/registry-concepts.md
  - raw/gitbook/products/registry/registry-design/README.md
  - raw/gitbook/products/registry/registry-deployment/helm-chart-4-x.md
  - raw/gitbook/products/registry/registry-developer-zone/api-documentation/README.md
  - raw/gitbook/platform/architecture/registry-tech-architecture.md
related:
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-staff-portal-ui
  - entity-openg2p-registry-gen2-standards
  - entity-openg2p-registry-gen2-ui-widgets
  - source-gitbook-products-registry-registry-concepts
  - source-gitbook-products-registry-registry-design-readme
  - source-gitbook-products-registry-registry-deployment-helm-chart-4-x
  - source-gitbook-platform-architecture-registry-tech-architecture
  - source-gitbook-products-registry-registry-developer-zone-api-documentation-readme
tags:
  - registry
  - architecture
  - gen2
  - platform
created: 2026-05-05
updated: 2026-05-05
confidence: medium
---

## Purpose

This comparison describes how the seven repositories that make up the OpenG2P Registry Generation 2 (Gen2) platform fit together — which repo owns which layer, how data flows between them, and where the single deployment boundary sits.

## Cluster

- [[entity-openg2p-registry-gen2-core]] — Multi-stage async ingestion engine: accepts partner payloads, validates partner signatures, classifies and optionally enriches the payload, template-transforms it, then calls the Changerequest Controller to persist the result.
- [[entity-openg2p-registry-gen2-apis]] — Three FastAPI service packages (Staff Portal API, Partner API, Beneficiary Portal API) that expose all HTTP surfaces; delegate business logic to core controller services.
- [[entity-openg2p-registry-gen2-celery]] — Celery Beat scheduler and Worker processes that execute background and periodic tasks asynchronously, decoupled from the synchronous API tier.
- [[entity-openg2p-registry-gen2-deployment]] — Helm chart (`openg2p-registry`) that bundles all six application workloads plus conditional sub-charts for PostgreSQL init, Redis, ID Generator, and Keycloak realm setup into a single installable unit.
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — Next.js 16 / React 19 staff-facing web application; consumes the Staff Portal API; renders all data-entry forms via the `@openg2p/registry-widgets` library.
- [[entity-openg2p-registry-gen2-standards]] — Jinja payload template library that defines standardised message shapes for Registry Gen2 integrations; consumed by other tooling or services at build or integration time.
- [[entity-openg2p-registry-gen2-ui-widgets]] — TypeScript React widget library (`@openg2p/registry-widgets`) that renders dynamic forms from JSON UI schema configurations; published to npm; peer-depended upon by the Staff Portal UI.

## How they fit together

The platform divides into five logical layers:

**1. Frontend layer**
The Staff Portal UI ([[entity-openg2p-registry-gen2-staff-portal-ui]]) is a server-rendered Next.js application. All data-entry and display forms are driven by JSON UI schema objects processed at runtime by the `@openg2p/registry-widgets` library ([[entity-openg2p-registry-gen2-ui-widgets]]). The UI owns no data; it reads and writes exclusively through the Staff Portal API. Authentication is delegated to Keycloak via OIDC.

**2. API layer**
Three FastAPI service packages ([[entity-openg2p-registry-gen2-apis]]) serve distinct audiences:
- The **Staff Portal API** (`/registry-config`, `/data-model`, `/ingestion-config`, `/change-requests-core-data`, `/intake-form-data`, `/documents`, `/completion-score`, and others) is the full administrative surface for registry staff.
- The **Partner API** (`/partner/ingest_data`, `/dci/registry/sync/search`) accepts bulk data from external partner systems and provides a DCI-compliant synchronous registry search endpoint.
- The **Beneficiary Portal API** (`/beneficiary_portal/get_register`, `/beneficiary_portal/get_all_registers`, `/beneficiary_portal/get_register_sections`) provides self-service lookups for registered individuals; stubbed application endpoints exist but are not yet implemented.

All three packages delegate business logic to core controller services and enforce Keycloak-backed OIDC authentication.

**3. Ingestion pipeline layer**
Partner data submitted via `/partner/ingest_data` enters the ingestion engine ([[entity-openg2p-registry-gen2-core]]). The pipeline runs in three stages: (a) signature validation and raw payload storage into `IncomingRawData`/`IncomingRawDataPayload`; (b) Beat-scheduled classification and optional enrichment (Stage 1 Worker); (c) template transformation and Changerequest Controller call (Stage 2 Worker). The Jinja payload templates ([[entity-openg2p-registry-gen2-standards]]) govern the payload shapes that conforming partners must produce.

**4. Async task layer**
Celery Beat and Worker processes ([[entity-openg2p-registry-gen2-celery]]) execute the pipeline's two background stages and any other scheduled registry operations. The Beat scheduler polls `IncomingRawData` and `IncomingClassifiedData` tables for PENDING records and emits task IDs to the Worker.

**5. Deployment layer**
The Helm chart ([[entity-openg2p-registry-gen2-deployment]]) is the single installation unit. Chart version 4.0.0 (released 21 April 2026, per [[source-gitbook-products-registry-registry-deployment-helm-chart-4-x]]) renders six application Deployments (Staff Portal API, Staff Portal UI, Partner API, Beneficiary Portal API, Celery Beat Producer, Celery Worker), a DB Seed Job, and conditional sub-charts for PostgreSQL init, Redis, ID Generator, and Keycloak init. Per-component enable/disable toggles allow partial deployments.

**Shared data stores**
PostgreSQL (primary relational store for all registry data) and Redis (Celery message broker) are the two shared data stores, both provisioned via the deployment chart. Keycloak provides OIDC auth and permission scopes across all API and UI components.

## Distinctions

| Repository | Primary artefact | Runtime role |
|---|---|---|
| `registry-gen2-core` | Python ingestion engine library | Ingestion pipeline (sync API entry + async Workers) |
| `registry-gen2-apis` | Three FastAPI service packages | HTTP API servers |
| `registry-gen2-celery` | Celery Beat + Worker | Async task execution |
| `registry-gen2-deployment` | Helm chart | Deployment orchestration only; no runtime logic |
| `registry-gen2-staff-portal-ui` | Next.js web application | Browser-based staff UI; no backend data ownership |
| `registry-gen2-standards` | Jinja template library | Payload schema contract; consumed at build/integration time |
| `registry-gen2-ui-widgets` | npm React library | Dynamic form rendering; runs in the browser |

The API packages and the core ingestion engine are the only components that write to PostgreSQL at runtime. The deployment chart and the standards library have no runtime role. The widget library runs exclusively in the browser.

The GitBook architecture diagram at [[source-gitbook-platform-architecture-registry-tech-architecture]] provides a visual representation; however, it exists only as an embedded image with no textual annotation, so it cannot be directly cited for specific relationships.

## Open questions

- The exact import relationship between `registry-gen2-standards` Jinja templates and the services that consume them is not confirmed by available sources; the standards repo snapshot was extremely sparse (README and LICENSE only).
- Whether `registry-gen2-celery` ships as a standalone container image or is co-packaged with one of the API images is not determinable — no Dockerfile was ingested for the Celery repo.
- The Beneficiary Portal API's application endpoints (`get_my_applications`, `get_application`, `submit_application`) are stubbed in code but not implemented as of the ingested commit; no timeline is given in available sources.
- The full HTTP path signatures for `/partner/ingest_data` are documented in [[source-gitbook-products-registry-registry-developer-zone-api-documentation-partner-api]] but are not in the entity's structural files — a potential version skew between GitBook docs and the current code state.
