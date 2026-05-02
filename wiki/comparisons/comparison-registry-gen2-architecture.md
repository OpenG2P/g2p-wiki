---
title: "Registry Gen2 System Architecture"
type: comparison
slug: comparison-registry-gen2-architecture
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-celery/README.md
  - raw/repos/openg2p-registry-gen2-standards/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/package.json
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/docs/section-builder-design.md
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - raw/repos/farmer-registry/README.md
  - raw/repos/national-social-registry/README.md
  - raw/gitbook/products/registry/registry/design/README.md
  - raw/gitbook/products/registry/registry/design/registry-tech-architecture.md
  - raw/gitbook/products/registry/registry/deployment/helm-chart-4.x.md
  - raw/gitbook/products/registry/registry/developer-zone/api-documentation/README.md
  - raw/gitbook/products/registry/registry/developer-zone/organization-of-codebase.md
related:
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-staff-portal-ui
  - entity-openg2p-registry-gen2-ui-widgets
  - entity-openg2p-registry-gen2-standards
  - entity-openg2p-registry-gen2-deployment
  - entity-farmer-registry
  - entity-national-social-registry
  - source-gitbook-products-registry-registry-design-readme
  - source-gitbook-products-registry-registry-design-registry-tech-architecture
  - source-gitbook-products-registry-registry-deployment-helm-chart-4-x
  - source-gitbook-products-registry-registry-developer-zone-api-documentation-readme
  - comparison-registry-gen2-products
  - concept-ingestion-pipeline
  - concept-registry-vs-register
  - concept-change-management
  - concept-functional-id-generation
  - concept-json-driven-dynamic-forms
tags:
  - registry
  - gen2
  - architecture
  - comparison
  - deployment
created: 2026-05-02
updated: 2026-05-02
confidence: medium
---

## Purpose

This page maps the nine OpenG2P Registry Generation 2 repositories to their architectural roles and documents how they connect into a single working system. It answers: which repo does what, and how do data and control flow between them?

## Cluster

- **[[entity-openg2p-registry-gen2-core]]** — Multi-stage asynchronous ingestion pipeline: validates partner signatures, classifies and optionally enriches incoming payloads, transforms them via per-register templates, and forwards results to the Changerequest Controller for persistence.
- **[[entity-openg2p-registry-gen2-apis]]** — Python monorepo containing three FastAPI service packages (Staff Portal API, Partner API, Beneficiary Portal API) that expose all HTTP API surfaces and delegate business logic to `openg2p-registry-core` controller services.
- **[[entity-openg2p-registry-gen2-celery]]** — Celery Beat scheduler and Celery Worker pair that execute background and periodic tasks, including the multi-stage ingestion pipeline stages driven by gen2-core.
- **[[entity-openg2p-registry-gen2-staff-portal-ui]]** — Next.js 16 / React 19 web application for registry staff; consumes the Staff Portal API and uses the UI Widgets library to render all dynamic forms.
- **[[entity-openg2p-registry-gen2-ui-widgets]]** — TypeScript React library (`@openg2p/registry-widgets`) that renders dynamic forms from JSON `SectionConfig` schemas; consumed by the Staff Portal UI as a peer dependency.
- **[[entity-openg2p-registry-gen2-standards]]** — Library of Jinja payload templates defining standardised message shapes for Registry Gen2 integrations; consumed by the ingestion pipeline's template transformation step.
- **[[entity-openg2p-registry-gen2-deployment]]** — Helm chart (`openg2p-registry`) that packages and orchestrates all six application workloads plus sub-charts for PostgreSQL init, Redis, ID Generator, and Keycloak realm setup into a single installable unit.
- **[[entity-farmer-registry]]** — Domain extension for agricultural programmes: a `farmer-extension` Python package (SQLAlchemy models, Pydantic schemas, domain services, seed SQL) plus a thin Helm wrapper that overrides the `openg2p-registry` base chart with Farmer Registry images and ID types.
- **[[entity-national-social-registry]]** — Domain extension for national social protection: an `nsr-extension` Python package plus a thin Helm wrapper on the same `openg2p-registry` base chart, targeting poor and vulnerable individuals and households.

## How they fit together

The Gen2 system has four runtime data paths and one build-time artefact layer.

**Ingestion path (data in):** External partners POST to the Partner API (`/partner/ingest_data` with optional `?data_model=` parameter). The Partner API validates authentication and hands off to gen2-core, which matches the payload against `IncomingModelSignaturePatterns`, validates the partner signature, and writes a header record to `IncomingRawData`. The Celery Beat scheduler then drives two async stages: Stage 1 classifies the payload using `IncomingModelSemanticPatterns` and optionally enriches it via `IncomingPayloadEnricher`; Stage 2 transforms the classified payload using an `IncomingTemplate` and calls the Changerequest Controller Service to persist the result. See [[concept-ingestion-pipeline]] for the full pipeline detail.

**DCI-compliant search path:** External systems can also reach the Partner API at `/dci/registry/sync/search`, which provides a synchronous DCI-envelope search response without going through the async pipeline.

**Staff management path:** Registry staff use the Staff Portal UI (Next.js), which calls the Staff Portal API REST endpoints for register data, change requests, intake forms, ingestion configuration, documents, and scoring. The Staff Portal API delegates business logic to `openg2p-registry-core` controller services. Dynamic forms in the UI are rendered by `@openg2p/registry-widgets` using JSON `SectionConfig` schemas fetched from the backend. See [[concept-json-driven-dynamic-forms]].

**Beneficiary self-service path:** Registered beneficiaries can query registers and register sections via the Beneficiary Portal API (`/beneficiary_portal/get_register`, `get_all_registers`, `get_register_sections`). Application submission endpoints are stubbed but not yet implemented at the ingested commit.

**Async operations:** All background work — ingestion pipeline stages, functional ID assignment, score computation — runs through Celery. gen2-celery provides the Beat scheduler and Worker containers; both share broker and database configuration with the API tier. The broker is Redis (deployed as a Helm sub-chart) in the base chart, with RabbitMQ used in some product configurations.

**Build-time artefact layer:** The Jinja templates in gen2-standards define standardised payload shapes consumed during the ingestion pipeline's template transformation step (Stage 2). They are a library, not a running service.

**Domain extensions:** Farmer Registry and NSR are thin wrappers on the same base infrastructure. Each adds a domain-specific Python extension package and a Helm wrapper chart that overrides only image references and ID-type configuration on the `openg2p-registry` base chart. All Kubernetes templates, ingress definitions, and helper jobs come from the base chart. See [[comparison-registry-gen2-products]] for a side-by-side comparison.

**Infrastructure:** The Helm chart renders six application Deployments (Staff Portal API, Staff Portal UI, Partner API, Beneficiary Portal API, Celery Beat Producer, Celery Worker) plus one DB Seed Job and optional sub-charts for postgres-init, Redis, ID Generator, and keycloak-init. Traffic routing uses Istio Gateway + VirtualService per HTTP-facing component. Logging flows through a Banzai/Fluentd `Flow` CRD to an OpenSearch output reference. See [[source-gitbook-products-registry-registry-deployment-helm-chart-4-x]] for chart 4.x details.

## Distinctions

| Repo | Runtime shape | Owns HTTP surface | Owns DB schema | Primary artefact |
|---|---|---|---|---|
| gen2-core | API server + Beat + Worker | Ingestion endpoint only | Yes — `IncomingRawData` family | Python pipeline package |
| gen2-apis | 3 FastAPI servers | Yes — full surface | No (delegates to core) | Python API packages |
| gen2-celery | Beat + Worker containers | No | No | Python Celery package |
| gen2-staff-portal-ui | Next.js web server | No (consumer only) | No | Next.js application |
| gen2-ui-widgets | npm library (no server) | No | No | `@openg2p/registry-widgets` package |
| gen2-standards | No server | No | No | Jinja payload templates |
| gen2-deployment | Helm chart (no server) | No | No | `openg2p-registry` chart |
| farmer-registry | 5 workloads + 1 Job | Via base chart | Domain extension only | `farmer-extension` package + Helm wrapper |
| national-social-registry | 5 workloads + 1 Job | Via base chart | Domain extension only | `nsr-extension` package + Helm wrapper |

## Open questions

- The exact code-level relationship between [[entity-openg2p-registry-gen2-apis]] and [[entity-openg2p-registry-gen2-core]] is ambiguous: gen2-apis delegates to "`openg2p-registry-core` controller services", but the repository named `openg2p-registry-gen2-core` is described as the ingestion engine. These may be the same Python package, or `openg2p-registry-core` may be a separate core library (CRUD, change-request handling) that is distinct from the ingestion pipeline repository. Resolution requires inspecting `pyproject.toml` dependency declarations not present in the ingested structural files.
- The Jinja templates in gen2-standards were not included in the structural snapshot; where precisely the pipeline loads and renders them cannot be confirmed from available sources.
- Celery task signatures, queue names, and routing keys in gen2-celery are not visible in any source.
- Whether gen2-apis' three FastAPI packages are built as separate Docker images or co-deployed from a single image is not determinable from available sources.
