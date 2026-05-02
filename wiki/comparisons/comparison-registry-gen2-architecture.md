---
title: "OpenG2P Registry Gen2: System Architecture"
type: comparison
slug: comparison-registry-gen2-architecture
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-celery/README.md
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/db-seed/job.yaml
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/repos/openg2p-registry-gen2-standards/README.md
  - raw/repos/farmer-registry/README.md
  - raw/repos/national-social-registry/README.md
  - raw/gitbook/products/registry/registry-design/readme.md
  - raw/gitbook/products/registry/registry-developer-zone/organization-of-codebase.md
related:
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-staff-portal-ui
  - entity-openg2p-registry-gen2-ui-widgets
  - entity-openg2p-registry-gen2-standards
  - entity-farmer-registry
  - entity-national-social-registry
  - source-gitbook-products-registry-registry-design-readme
  - source-gitbook-products-registry-registry-developer-zone-organization-of-codebase
  - source-gitbook-products-registry-registry-features-cloud-native-deployment-and-scaling
  - concept-ingestion-pipeline
  - concept-metadata-driven-extensibility
  - concept-dynamic-ui-rendering
  - concept-functional-id-generation
  - concept-change-management
  - comparison-farmer-registry-vs-nsr
  - comparison-registry-api-surfaces
tags:
  - architecture
  - registry
  - gen2
  - comparison
created: 2026-05-02
updated: 2026-05-02
confidence: medium
---

## Purpose

This comparison answers: what are the distinct repositories that make up the OpenG2P Registry Gen2 system, what role does each play, and how do they compose into a working deployment?

## Cluster

- [[entity-openg2p-registry-gen2-core]] — Multi-stage asynchronous ingestion engine: receives raw partner payloads via an HTTP endpoint, validates partner signatures, classifies and optionally enriches payloads, transforms them via per-register Jinja templates, and forwards results to the Changerequest Controller Service for persistence.
- [[entity-openg2p-registry-gen2-apis]] — Python/FastAPI monorepo containing three distinct HTTP API packages: Staff Portal API (full administrative surface), Partner API (partner bulk ingest and DCI-compliant search), and Beneficiary Portal API (registrant self-service reads). All three delegate business logic to shared controller services.
- [[entity-openg2p-registry-gen2-celery]] — Dedicated Celery Beat scheduler and Celery worker processes that offload background and periodic jobs from the synchronous API layer; drives the two pipeline stages of the ingestion engine.
- [[entity-openg2p-registry-gen2-deployment]] — The canonical Helm chart (`openg2p-registry`) that packages all six application workloads, manages optional sub-charts for PostgreSQL initialisation, Redis, the OpenG2P ID Generator, and Keycloak realm/client setup, and provides the single Kubernetes installation surface for a complete Gen2 environment.
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — Next.js 16 / React 19 staff-facing web application; renders dynamic forms via the `@openg2p/registry-widgets` library and consumes the Staff Portal API for all data operations. Authentication delegated to Keycloak; in-app notifications via Novu.
- [[entity-openg2p-registry-gen2-ui-widgets]] — TypeScript React widget library (`@openg2p/registry-widgets`) that renders dynamic forms from JSON UI-schema configurations; ships 20 pre-built widgets, Redux-backed state management, Zod validation, and a dual-panel SectionBuilder for authoring schemas.
- [[entity-openg2p-registry-gen2-standards]] — Jinja payload template library providing standardised message and payload shapes for Registry Gen2 integrations; ensures producers and consumers share a schema contract rather than negotiating formats ad hoc.
- [[entity-farmer-registry]] — Thin Helm wrapper chart plus `farmer-extension` Python package (SQLAlchemy models, Pydantic schemas, seed SQL); specialises the base registry for agricultural programmes covering Farmer, Household, Land, Crop, Livestock, Farm Input, and Membership entities.
- [[entity-national-social-registry]] — Thin Helm wrapper chart plus `nsr-extension` Python package; specialises the base registry for national social protection programmes covering Individual and Household entities.

## How they fit together

**Three-tier layered architecture:**

**Data layer** — PostgreSQL is the primary relational store. Redis is the Celery message broker. Both are provisioned or pointed to by the Helm chart in [[entity-openg2p-registry-gen2-deployment]].

**Core platform layer** — [[entity-openg2p-registry-gen2-core]] implements the ingestion pipeline logic. [[entity-openg2p-registry-gen2-apis]] wraps registry operations behind REST endpoints and enforces authentication and fine-grained permissions. [[entity-openg2p-registry-gen2-celery]] provides the async execution fabric (Beat scheduler + workers) that drives both pipeline stages. The deployment chart assembles these into six Kubernetes Deployments (Staff Portal API, Staff Portal UI, Partner API, Beneficiary Portal API, Celery Beat Producer, Celery Worker) plus a post-install DB Seed Job.

**Presentation layer** — [[entity-openg2p-registry-gen2-staff-portal-ui]] consumes the Staff Portal API. It renders all data-entry and search views through [[entity-openg2p-registry-gen2-ui-widgets]], which interprets JSON `SectionConfig` schemas stored in the database.

**Ingest data flow:**

```
Partner system
  → POST /partner/ingest_data  (Partner API — entity-openg2p-registry-gen2-apis)
    → IncomingRawData record written to PostgreSQL
      → Celery Beat polls PENDING IncomingRawData
        → Worker Stage 1: classify via IncomingModelSemanticPatterns
                          + optionally enrich via IncomingPayloadEnricher
          → IncomingClassifiedData written
            → Celery Beat polls PENDING IncomingClassifiedData
              → Worker Stage 2: transform via IncomingTemplate
                → Changerequest Controller Service persists to master register table
```

**Staff operations flow:**

```
Staff Portal UI (Next.js)  [entity-openg2p-registry-gen2-staff-portal-ui]
  → renders forms from JSON SectionConfig via @openg2p/registry-widgets
    → calls Staff Portal API endpoints  [entity-openg2p-registry-gen2-apis]
      → controller services read/write PostgreSQL via shared ORM models
```

**Domain product instances** ([[entity-farmer-registry]], [[entity-national-social-registry]]) sit above the platform layer. Each adds a domain-specific Python extension package (ORM models, Pydantic schemas, seed SQL for register definitions and UI layout) and overrides Docker images in the base chart. No Kubernetes infrastructure templates are redefined — all ingress, messaging, auth, and helper-job wiring is inherited from [[entity-openg2p-registry-gen2-deployment]].

**Payload standards** — [[entity-openg2p-registry-gen2-standards]] supplies Jinja templates that govern payload shape for partner integrations, enforcing a shared schema contract. The ingestion pipeline references these templates during the Stage 2 transform step.

**ID generation** — the `openg2p-id-generator` sub-chart (deployed conditionally by [[entity-openg2p-registry-gen2-deployment]]) issues domain-specific foundational IDs to register records after a change request is approved: 12-digit person IDs and 10-digit household IDs by default, configurable per domain.

**Identity and access** — Keycloak provides OIDC authentication for all API and UI components. A `keycloak-init` sub-chart provisions the realm and OIDC client at install time. Fine-grained permissions (e.g., `changeRequest:approve`, `dataModel:create`) are enforced per endpoint in the Staff Portal API.

## Distinctions

| Repository | Role | Boundary |
|---|---|---|
| `openg2p-registry-gen2-core` | Ingestion pipeline logic | Accepts raw partner payloads; owns signature validation, classification, enrichment, template transform |
| `openg2p-registry-gen2-apis` | HTTP API surface | Presents registry data and pipeline behind REST endpoints; enforces auth and permissions |
| `openg2p-registry-gen2-celery` | Async execution fabric | Beat scheduler + workers; no HTTP surface; drives pipeline stages |
| `openg2p-registry-gen2-deployment` | Kubernetes packaging | Assembles all components; owns infrastructure config and sub-chart wiring |
| `openg2p-registry-gen2-staff-portal-ui` | Staff browser application | Next.js frontend; no business logic; consumes Staff Portal API |
| `openg2p-registry-gen2-ui-widgets` | Form widget library | npm package; no server process; consumed by Staff Portal UI |
| `openg2p-registry-gen2-standards` | Payload templates | Jinja library; no runtime service; consumed by ingestion pipeline |
| `farmer-registry` | Agricultural domain product | Thin extension + image overrides atop base chart |
| `national-social-registry` | Social protection domain product | Thin extension + image overrides atop base chart |

The ingestion pipeline (`openg2p-registry-gen2-core`) and the HTTP API layer (`openg2p-registry-gen2-apis`) are distinct repositories even though the Partner API is the HTTP entry point for ingest: the API tier validates and persists raw data, while the core pipeline processes it asynchronously via Celery workers.

The GitBook documentation ([[source-gitbook-products-registry-registry-developer-zone-organization-of-codebase]]) names five deployable Docker-image runtimes spanning three repositories (`openg2p-registry-apis`, `openg2p-registry-celery`, and one more). The entity-page count of nine repositories reflects the full scope including domain product repos and the UI widget library, which may not all have been separately counted in that source.

## Open questions

- The exact boundary between `openg2p-registry-gen2-core` and `openg2p-registry-gen2-apis` is not fully confirmed: whether the Partner API directly imports core library functions or whether the two repos communicate only via shared database tables is not determinable from available sources.
- `openg2p-registry-gen2-celery` has minimal structural documentation (README only); it is not confirmed whether this is the same Celery component deployed by the base Helm chart or a separately versioned deployment unit.
- `openg2p-registry-gen2-standards` template content was not present in the ingested structural files, so the payload schema contract it enforces cannot be characterised from current sources.
- The Changerequest Controller Service referenced by [[entity-openg2p-registry-gen2-core]] is not represented as a separate entity page; its repository location is not confirmed from available sources.
- The GitBook documentation references an `openg2p-registry-staff-portal-ui` GitHub repository in [[source-gitbook-products-registry-registry-developer-zone-developer-install-openg2p-registry-staff-portal-ui]], which may be a separately tracked repo from the entity page [[entity-openg2p-registry-gen2-staff-portal-ui]]; the naming discrepancy has not been resolved.
