---
title: Registry Gen2 Platform Architecture
type: comparison
slug: comparison-registry-gen2-platform-architecture
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/questions.yaml
  - raw/gitbook/products/registry/registry-developer-zone/organization-of-codebase.md
  - raw/gitbook/products/registry/registry-design/readme.md
  - raw/gitbook/products/registry/versions/registry-release-notes-v4-0-0.md
  - raw/gitbook/products/registry/registry-features/readme.md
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
  - source-gitbook-products-registry-registry-developer-zone-organization-of-codebase
  - source-gitbook-products-registry-registry-design-readme
  - source-gitbook-products-registry-registry-versions-registry-release-notes-v4-0-0
  - source-gitbook-products-registry-registry-features-readme
  - source-gitbook-products-registry-registry-deployment-helm-chart-4-x
  - source-gitbook-products-registry-registry-features-cloud-native-deployment-and-scaling
  - concept-metadata-driven-extensibility
  - concept-ingestion-pipeline
  - concept-change-management
  - concept-dynamic-ui-rendering
  - concept-functional-id-generation
tags:
  - architecture
  - platform
  - registry-gen2
  - microservices
  - kubernetes
  - helm
created: 2026-05-02
updated: 2026-05-02
confidence: high
---

## Purpose

This page answers: what are the constituent components of the OpenG2P Registry Gen 2 platform, how do they divide responsibility, and how do they connect at runtime? It spans all nine entities in the registry cluster and correlates them with the design documentation and feature catalogue.

## Cluster

- [[entity-openg2p-registry-gen2-apis]] — three FastAPI service packages (Staff Portal API, Partner API, Beneficiary Portal API) that expose the HTTP API layer; all delegate business logic to core controller services
- [[entity-openg2p-registry-gen2-core]] — the ingestion engine: multi-stage asynchronous pipeline that validates, classifies, enriches, transforms, and forwards incoming payloads as change requests
- [[entity-openg2p-registry-gen2-celery]] — Celery Beat scheduler and Worker processes that execute the asynchronous pipeline stages; no HTTP surface
- [[entity-openg2p-registry-gen2-deployment]] — the `openg2p-registry` Helm chart (v0.0.0-develop) that packages and orchestrates all six application workloads plus optional sub-charts for PostgreSQL init, Redis, ID Generator, and Keycloak realm setup
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — Next.js 16 / React 19 web application for staff operators; consumes the Staff Portal API and the widget library
- [[entity-openg2p-registry-gen2-ui-widgets]] — `@openg2p/registry-widgets` npm package; renders dynamic forms from JSON schemas; consumed by the Staff Portal UI
- [[entity-openg2p-registry-gen2-standards]] — Jinja payload template library providing `IncomingTemplate` definitions for ingestion pipeline Stage 2 transformation; not a deployable service
- [[entity-farmer-registry]] — domain registry built on the platform: adds `farmer-extension` package and thin Helm wrapper; deploys farmer and household registers
- [[entity-national-social-registry]] — domain registry built on the platform: adds `nsr-extension` package and thin Helm wrapper; deploys individual and household registers

## How they fit together

**Data ingest path (external → registry):**

1. An external partner system posts a payload to `POST /partner/ingest_data` on [[entity-openg2p-registry-gen2-apis]] (Partner API).
2. The Partner API validates the request against `IncomingModelSignaturePatterns` in [[entity-openg2p-registry-gen2-core]] and stores the raw event as `IncomingRawData` + `IncomingRawDataPayload`.
3. [[entity-openg2p-registry-gen2-celery]] Beat detects the `PENDING` raw data record and emits a Stage 1 task to the Worker queue.
4. The Worker executes Stage 1: classifies the payload using `IncomingModelSemanticPatterns`, optionally enriches it via `IncomingPayloadEnricher`, and produces `IncomingClassifiedData`.
5. Beat detects the `PENDING` classified record and emits a Stage 2 task.
6. The Worker executes Stage 2: applies the `IncomingTemplate` (from [[entity-openg2p-registry-gen2-standards]]) to produce a transformed payload, then calls the Changerequest Controller Service to persist it.

**Staff portal path (staff operator → registry):**

1. A staff operator loads the portal in [[entity-openg2p-registry-gen2-staff-portal-ui]].
2. The UI fetches register and section metadata from the Staff Portal API (`POST /registry-config/get_registry_configuration`, `POST /intake-form-data/*`).
3. Form rendering is delegated to [[entity-openg2p-registry-gen2-ui-widgets]], which reads `SectionConfig` / `WidgetConfig` JSON and renders the appropriate widget components.
4. Staff submit changes, which are posted to `POST /change-requests-core-data/create_change_request_for_core_data` on the Staff Portal API.
5. A supervisor or second operator approves via `approve_change_request_for_core_data`; the change propagates to the master table.

**Deployment assembly:**

[[entity-openg2p-registry-gen2-deployment]] renders all six application Deployments (Staff Portal API, Staff Portal UI, Partner API, Beneficiary Portal API, Celery Beat, Celery Worker) plus conditional sub-charts for PostgreSQL initialisation, Redis (Celery broker), the ID Generator, and Keycloak realm provisioning. Domain deployments ([[entity-farmer-registry]], [[entity-national-social-registry]]) wrap this base chart, overriding only Docker image references and ID-type configurations.

**Shared infrastructure:**

All API services share PostgreSQL as the primary data store. Redis serves as the Celery message broker. Keycloak provides OIDC authentication for all API and UI components. The ID Generator is a separate service issued HTTP calls by the core pipeline when functional IDs are requested. Istio provides ingress routing when enabled; Banzai/Fluentd provides structured log shipping.

## Distinctions

| Component | Owns HTTP surface? | Owns DB schema? | Owns async processing? | Notes |
|---|---|---|---|---|
| [[entity-openg2p-registry-gen2-apis]] | Yes — three distinct API packages | No — delegates to core | No | Entry points for all actor types |
| [[entity-openg2p-registry-gen2-core]] | Yes — IngestData endpoint | Yes — pipeline state tables | Indirectly (via Celery task IDs) | The pipeline brain |
| [[entity-openg2p-registry-gen2-celery]] | No | No | Yes — Beat + Worker | Execution layer only |
| [[entity-openg2p-registry-gen2-deployment]] | No (Helm chart) | No | No | Orchestration only |
| [[entity-openg2p-registry-gen2-staff-portal-ui]] | No (consumer) | No | No | Frontend only |
| [[entity-openg2p-registry-gen2-ui-widgets]] | No (npm library) | No | No | Frontend library only |
| [[entity-openg2p-registry-gen2-standards]] | No (template library) | No | No | Build/integration artefact |
| [[entity-farmer-registry]] | Inherited from base | Yes — farmer-extension models | Inherited | Domain layer |
| [[entity-national-social-registry]] | Inherited from base | Yes — nsr-extension models | Inherited | Domain layer |

**Key architectural seam:** The split between [[entity-openg2p-registry-gen2-apis]] (HTTP surface) and [[entity-openg2p-registry-gen2-core]] (pipeline logic) means the ingestion engine is callable both directly through the Partner API and potentially through other surfaces. The Changerequest Controller Service sits between the pipeline and the master data store and is the single write gate for all data.

**Source vs. entity coverage gap:** [[entity-openg2p-registry-gen2-celery]] has very sparse documentation — the only ingested structural file is the README with a one-line description. The actual task definitions and queue configuration are not captured in the wiki. Similarly, [[entity-openg2p-registry-gen2-standards]] has only README and LICENSE ingested; the Jinja template tree (the primary artefact) is absent from the wiki.

## Open questions

- What is the exact interface between the Changerequest Controller Service and the master data tables? The service is referenced as a dependency of the pipeline but does not appear as a named entity with its own repository.
- How does the Beneficiary Portal API differ from the Staff Portal API in permission scope? Both are in [[entity-openg2p-registry-gen2-apis]] but the Beneficiary Portal's endpoints are stubbed in the current commit.
- What is the outgestion pipeline? Both [[source-gitbook-products-registry-registry-design-outgestion-pipeline]] and [[source-gitbook-products-registry-registry-features-outgestion-pipeline]] are stubs; no entity for outgestion exists in the current wiki.
- How does the Consent Management microservice (referenced in [[source-gitbook-products-registry-registry-design-consent-management]] and [[source-gitbook-products-registry-registry-features-consent-aware-data-sharing]]) integrate at runtime? No entity exists for it in the current wiki.
- What is the deduplication implementation? [[source-gitbook-products-registry-registry-design-deduplication]] and [[source-gitbook-products-registry-registry-features-deduplication]] are both stubs.
