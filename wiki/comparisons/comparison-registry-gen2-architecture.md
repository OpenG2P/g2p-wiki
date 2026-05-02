---
title: "OpenG2P Registry Gen2: Component Architecture"
type: comparison
slug: comparison-registry-gen2-architecture
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/repos/openg2p-registry-gen2-standards/README.md
  - raw/repos/openg2p-registry-gen2-celery/README.md
  - raw/gitbook/products/registry/registry-design/readme.md
  - raw/gitbook/products/registry/registry-deployment/helm-chart-4-x.md
  - raw/gitbook/products/registry/registry-concepts.md
  - raw/gitbook/products/registry/registry-developer-zone/api-documentation/readme.md
related:
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-staff-portal-ui
  - entity-openg2p-registry-gen2-ui-widgets
  - entity-openg2p-registry-gen2-standards
  - concept-registry-ingestion-pipeline
  - concept-change-management
  - concept-functional-id-generation
  - comparison-registry-products-farmer-vs-nsr
tags:
  - registry
  - gen2
  - architecture
  - helm
  - fastapi
  - nextjs
  - celery
created: 2026-05-02
updated: 2026-05-02
confidence: medium
---

## Purpose

This page answers how the seven OpenG2P Registry Generation 2 repositories fit together into a coherent system: what each component owns, how data flows between them, and what each component does not own.

## Cluster

- [[entity-openg2p-registry-gen2-core]] — asynchronous multi-stage ingestion engine that accepts partner payloads, validates partner signatures, classifies and enriches data, applies per-register Jinja templates, and calls the Changerequest Controller Service for persistence.
- [[entity-openg2p-registry-gen2-apis]] — three FastAPI packages serving three distinct audiences: the Staff Portal API (full administrative surface), the Partner API (bulk ingestion and DCI-compliant synchronous search), and the Beneficiary Portal API (self-service registrant queries).
- [[entity-openg2p-registry-gen2-celery]] — Celery Beat scheduler and worker processes that execute background and periodic tasks for the Registry; shares the registry database and a message broker with the API tier.
- [[entity-openg2p-registry-gen2-deployment]] — Helm chart (`openg2p-registry`) that packages all six application workloads plus optional sub-charts (PostgreSQL init, Redis, OpenG2P ID Generator, Keycloak init) into a single installable release.
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — Next.js 16 / React 19 staff-facing web application; consumes the Staff Portal API, a master-data service, a partner registry, and a verification service; delegates authentication to Keycloak via IAM.
- [[entity-openg2p-registry-gen2-ui-widgets]] — `@openg2p/registry-widgets` TypeScript React library that renders dynamic forms from JSON UI schema configurations; consumed by the Staff Portal UI and by domain-specific registry UIs.
- [[entity-openg2p-registry-gen2-standards]] — Jinja-based payload template library providing standardised message and payload shapes for Registry Gen2 integrations; not a running service.

## How they fit together

**Ingestion path (data in).** External partner systems POST payloads to the Partner API (`/partner/ingest_data`). [[entity-openg2p-registry-gen2-core]] runs a three-phase async pipeline driven by [[entity-openg2p-registry-gen2-celery]]: (1) the API tier writes a raw record to `IncomingRawData` after signature validation; (2) the Beat scheduler emits task IDs for Stage 1 (classify against `IncomingModelSemanticPatterns`, optionally enrich via `IncomingPayloadEnricher`); (3) the Worker executes Stage 2 (template-transform via `IncomingTemplate`, then forward the result to the Changerequest Controller Service). The Partner API also exposes a synchronous DCI-envelope search endpoint (`/dci/registry/sync/search`) that does not pass through the ingestion pipeline.

**Administrative path (staff operations).** Registry operators use [[entity-openg2p-registry-gen2-staff-portal-ui]], which calls the Staff Portal API across controller groups: `/registry-config`, `/data-model`, `/ingestion-config`, `/ingestion-data`, `/change-requests-core-data`, `/intake-form-data`, `/completion-score`, `/documents`, and `/attributes`. The Staff Portal UI renders all data-entry forms using [[entity-openg2p-registry-gen2-ui-widgets]], which derives form layout, validation, and state from JSON UI schema configurations stored in registry metadata tables.

**Self-service path (beneficiaries).** The Beneficiary Portal API (`/beneficiary_portal/get_register`, `/get_all_registers`, `/get_register_sections`) is defined in [[entity-openg2p-registry-gen2-apis]] but is disabled by default in the domain-product Helm wrappers (see [[comparison-registry-products-farmer-vs-nsr]]).

**Packaging and infrastructure.** [[entity-openg2p-registry-gen2-deployment]] bundles all six application components plus Redis (Celery broker), the OpenG2P ID Generator, and Keycloak realm/client initialisation. [[source-gitbook-products-registry-registry-design-readme]] confirms the platform's backing stores: PostgreSQL, Redis, MinIO, and Keycloak, with Celery handling all async processing. [[source-gitbook-products-registry-registry-deployment-helm-chart-4-x]] documents chart version 4.0.0 (released 21 Apr 2026) as the current packaging.

**Payload standards.** [[entity-openg2p-registry-gen2-standards]] provides Jinja templates that govern the shapes of messages and payloads flowing between components. The specific consumers (Core, APIs, or both) are not documented in available sources.

## Distinctions

| Component | Owns | Does not own |
|---|---|---|
| Core | Ingestion pipeline logic; raw/classified/enriched payload tables; template application logic | HTTP routing, authentication, UI, change request persistence |
| APIs | HTTP surface (three packages, three audiences); permission enforcement via IAM | Pipeline orchestration, frontend rendering, data persistence |
| Celery | Async task scheduling and worker execution | Pipeline business logic (reads/writes Core's tables); HTTP serving |
| Deployment | Kubernetes manifests, sub-chart wiring, configuration surface | Business logic, data schema, migration |
| Staff Portal UI | Browser-rendered staff interface; Redux state via UI Widgets | Backend logic, data persistence |
| UI Widgets | JSON-schema-driven form rendering, Zod validation, Redux slice, SectionBuilder tool | Backend APIs, data persistence, authentication |
| Standards | Standardised payload shape templates (Jinja) | Runtime HTTP execution, deployment artefacts |

The Standards repository is the least-connected component in available sources — no runtime consumer relationship is documented, and its structural snapshot contains only README and LICENSE. It may be vendored at build or integration time rather than deployed as a service.

## Open questions

- Whether [[entity-openg2p-registry-gen2-apis]] calls [[entity-openg2p-registry-gen2-core]] as an imported library or as a separate HTTP service is not confirmed; available sources do not show an HTTP client call from the APIs to Core.
- Celery task signatures and queue names for [[entity-openg2p-registry-gen2-celery]] are absent from all ingested sources; the full set of scheduled and triggered tasks is unknown.
- The consumers of [[entity-openg2p-registry-gen2-standards]] Jinja templates are not identified; it is unclear whether Core, the APIs, or an external build step renders them.
- MinIO is listed as a backing store in [[source-gitbook-products-registry-registry-design-readme]] but does not appear in the [[entity-openg2p-registry-gen2-deployment]] Helm chart's sub-charts or values; its role (document storage?) and deployment path are not explained in available sources.
