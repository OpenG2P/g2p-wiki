---
title: OpenG2P Registry Gen 2 — System Architecture
type: comparison
slug: comparison-registry-gen2-architecture
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/questions.yaml
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/db-seed/job.yaml
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/package.json
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/docs/section-builder-design.md
  - raw/repos/openg2p-registry-gen2-celery/README.md
  - raw/repos/openg2p-registry-gen2-standards/README.md
related:
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-staff-portal-ui
  - entity-openg2p-registry-gen2-standards
  - entity-openg2p-registry-gen2-ui-widgets
  - source-gitbook-products-registry-registry-design-readme
  - source-gitbook-products-registry-registry-deployment-helm-chart-4-x
  - source-gitbook-products-registry-registry-developer-zone-api-documentation-partner-api
  - source-gitbook-products-registry-registry-developer-zone-api-documentation-staff-portal-api
  - source-gitbook-platform-architecture-registry-tech-architecture
  - source-gitbook-platform-architecture-async-processes-tech-architecture
  - source-gitbook-products-registry-registry-design-ingestion-pipeline
tags:
  - registry
  - architecture
  - gen2
  - comparison
created: 2026-05-03
updated: 2026-05-03
confidence: medium
---

## Purpose

Answers: which repositories constitute the OpenG2P Registry Generation 2 system, what role does each play, and how do they connect at runtime and at deployment time?

## Cluster

- [[entity-openg2p-registry-gen2-core]] — multi-stage asynchronous ingestion pipeline: receives partner payloads, validates signatures, classifies and optionally enriches the incoming data, transforms it via a per-register template, then calls the Changerequest Controller Service to persist the result.
- [[entity-openg2p-registry-gen2-apis]] — Python monorepo housing three FastAPI service packages: Staff Portal API (full administrative surface), Partner API (bulk ingestion + DCI-compliant synchronous search), and Beneficiary Portal API (self-service registrant queries).
- [[entity-openg2p-registry-gen2-celery]] — Celery Beat scheduler and Worker processes that execute background and periodic tasks for the registry, decoupled from the synchronous API tier.
- [[entity-openg2p-registry-gen2-deployment]] — Helm chart (`openg2p-registry`) that packages all six application workloads plus PostgreSQL-init, Redis, ID Generator, and Keycloak-init sub-charts into a single installable Kubernetes release.
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — Next.js 16 / React 19 web application (staff-facing frontend) that consumes the Staff Portal API and uses the `@openg2p/registry-widgets` library for dynamic form rendering.
- [[entity-openg2p-registry-gen2-ui-widgets]] — TypeScript React npm package (`@openg2p/registry-widgets`) that renders dynamic forms from JSON UI schema configurations; provides `WidgetProvider`, `WidgetRenderer`, `SectionBuilder`, and 20 pre-built widgets.
- [[entity-openg2p-registry-gen2-standards]] — Jinja payload template library that defines the shared message-schema contract for Registry Gen2 integrations; consumed at build or integration time, not at runtime as a running service.

## How they fit together

The [[entity-openg2p-registry-gen2-deployment]] chart is the top-level orchestrator. It renders six Kubernetes Deployments — Staff Portal API, Staff Portal UI, Partner API, Beneficiary Portal API, Celery Beat Producer, and Celery Worker — and wires them to external services: PostgreSQL (primary data store), Redis (Celery message broker, via sub-chart), Keycloak (OIDC auth, via keycloak-init sub-chart), and the OpenG2P ID Generator (functional ID issuance, via sub-chart). All six application workloads are implemented in [[entity-openg2p-registry-gen2-apis]] and [[entity-openg2p-registry-gen2-celery]]; the deployment chart contributes only Kubernetes manifests.

**Inbound data flow (partner ingestion):**
1. External partners POST payloads to the **Partner API** (`/partner/ingest_data`, with `?data_model=` query param). The API validates the partner signature against `IncomingModelSignaturePatterns` and writes to `IncomingRawData` / `IncomingRawDataPayload`.
2. The **Celery Beat Producer** polls `IncomingRawData` for PENDING records and dispatches Stage-1 task IDs to the **Celery Worker**.
3. Stage-1 Worker classifies the payload (maps data-model ID to register + operation via `IncomingModelSemanticPatterns`), optionally enriches it (via `IncomingPayloadEnricher`), and writes `IncomingClassifiedData`.
4. Beat polls `IncomingClassifiedData` for PENDING records and dispatches Stage-2 tasks.
5. Stage-2 Worker transforms the payload using `IncomingTemplate` (keyed on `data_model × register × operation`) and calls the **Changerequest Controller Service** to persist the result as a staged change request.

This pipeline is described at a conceptual level in [[entity-openg2p-registry-gen2-core]] and confirmed in [[source-gitbook-products-registry-registry-design-ingestion-pipeline]].

**Staff-side data flow:**
The **Staff Portal UI** ([[entity-openg2p-registry-gen2-staff-portal-ui]]) communicates directly with the **Staff Portal API** via `BACKEND_API_URL`. It renders all registry management views using `@openg2p/registry-widgets` ([[entity-openg2p-registry-gen2-ui-widgets]]); JSON form schemas are fetched from the API and passed to `WidgetRenderer` at runtime — the UI has no hardcoded form layouts.

**DCI search path:**
Partners may also query the registry synchronously via the **Partner API** DCI endpoint (`POST /dci/registry/sync/search`), accepting a `DciSearchRequestEnvelope` and returning a `DciSearchResponseEnvelope`. This is a distinct, read-only path entirely separate from the ingestion pipeline.

**Payload standards:**
[[entity-openg2p-registry-gen2-standards]] provides the Jinja templates that partners and internal tooling use to construct conformant payloads. It operates at build/integration time and has no runtime process in the Kubernetes cluster.

## Distinctions

| Dimension | gen2-core | gen2-apis | gen2-celery | gen2-deployment | gen2-staff-portal-ui | gen2-ui-widgets | gen2-standards |
|---|---|---|---|---|---|---|---|
| Artefact type | Pipeline design + source | Python monorepo (3 FastAPI services) | Python Celery app | Helm chart | Next.js web app | npm package | Jinja templates |
| Runtime process? | Unclear (see Open questions) | Yes — 3 API processes | Yes — Beat + Worker | No — deploy-time only | Yes — 1 web server | No — client-side library | No — build-time only |
| Primary audience | Internal pipeline stages | Partners, staff, beneficiaries | Background task queue | Kubernetes operators | Registry staff | Frontend developers | Integration engineers |
| HTTP surface? | Unconfirmed `POST` ingest endpoint | Yes — 3 distinct surfaces | None | None | None (consumer only) | None | None |
| Deployment target | Not visible in chart | Yes (6 workloads in chart) | Yes (2 workloads in chart) | — | Yes (1 workload in chart) | No | No |

**Key ambiguity:** The relationship between [[entity-openg2p-registry-gen2-core]] and [[entity-openg2p-registry-gen2-apis]] is not fully resolved. Gen2-core describes the ingestion logic in its README as a standalone pipeline; gen2-apis is the Python monorepo containing the Partner API. The [[entity-openg2p-registry-gen2-deployment]] chart deploys only the six workloads defined in gen2-apis — gen2-core does not appear as a distinct deployment target in the Helm chart. Gen2-core may describe logic that is implemented within gen2-apis, or it may be a separate service whose Helm packaging is not yet captured.

## Open questions

- Is [[entity-openg2p-registry-gen2-core]] a separately deployable service, or does it describe ingestion logic implemented within [[entity-openg2p-registry-gen2-apis]]? The deployment chart has no workload named for gen2-core.
- [[entity-openg2p-registry-gen2-celery]] and [[entity-openg2p-registry-gen2-standards]] were each ingested with only a one-line README. Celery task signatures and Jinja template files were not captured; these entity pages should be regenerated once full structural extraction is available.
- The DCI search endpoint schema (`DciSearchRequestEnvelope` / `DciSearchResponseEnvelope`) is referenced in [[source-gitbook-products-registry-registry-developer-zone-api-documentation-partner-api]] but full request/response shapes are not derivable from the current structural snapshot. Ingesting the OpenAPI spec from gen2-apis would resolve this.
- [[source-gitbook-platform-architecture-registry-tech-architecture]] and [[source-gitbook-platform-architecture-async-processes-tech-architecture]] contain architecture diagrams with no textual description; they could confirm or refute the pipeline interpretation above once the image content is interpreted.
