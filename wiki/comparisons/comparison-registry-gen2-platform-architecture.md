---
title: OpenG2P Registry Gen 2 Platform Architecture
type: comparison
slug: comparison-registry-gen2-platform-architecture
sources:
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/questions.yaml
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-celery/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/repos/openg2p-registry-gen2-standards/README.md
related:
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-staff-portal-ui
  - entity-openg2p-registry-gen2-ui-widgets
  - entity-openg2p-registry-gen2-standards
  - entity-farmer-registry
  - entity-national-social-registry
  - concept-registry-extension-pattern
  - concept-registry-data-ingestion-pipeline
tags: [registry, gen2, architecture, platform]
created: 2026-05-01
updated: 2026-05-01
confidence: medium
---

## Purpose

This comparison answers: which repositories together constitute the OpenG2P Registry Generation 2 platform, what role each plays, and how they connect at runtime to form a working registry system.

## Cluster

- [[entity-openg2p-registry-gen2-deployment]] — Helm chart that is the single installation surface for the entire platform; orchestrates all workloads and optional sub-charts (PostgreSQL, Redis, Keycloak, ID Generator).
- [[entity-openg2p-registry-gen2-apis]] — Python monorepo containing three FastAPI services: Staff Portal API (administrative surface), Partner API (bulk ingestion + DCI search), and Beneficiary Portal API (self-service beneficiary queries).
- [[entity-openg2p-registry-gen2-core]] — Multi-stage async ingestion engine; validates partner signatures, classifies, optionally enriches, then template-transforms incoming payloads before forwarding to the Changerequest Controller for persistence.
- [[entity-openg2p-registry-gen2-celery]] — Celery Beat scheduler and worker processes that execute the background stages of the Core ingestion pipeline and other periodic registry tasks.
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — Next.js 16 / React 19 web application consumed by registry staff; renders dynamic forms via the UI Widgets library; authenticates through Keycloak.
- [[entity-openg2p-registry-gen2-ui-widgets]] — Reusable TypeScript React library (`@openg2p/registry-widgets`) that renders dynamic forms from JSON `SectionConfig`/`WidgetConfig` schemas; consumed by the Staff Portal UI.
- [[entity-openg2p-registry-gen2-standards]] — Jinja payload template library that standardises partner-facing payload shapes; a design-time artefact, not a running service.

Domain-specific extensions (not part of the platform itself but built on it):
- [[entity-farmer-registry]] and [[entity-national-social-registry]] — thin extension layers that inherit the full platform via the registry extension pattern (see [[concept-registry-extension-pattern]]).

## How they fit together

**Install path.** The deployment chart ([[entity-openg2p-registry-gen2-deployment]]) is the single entry point. It renders Kubernetes Deployments for all six application workloads, provisions a Redis broker sub-chart, runs a `postgres-init` sub-chart, provisions Keycloak realm and client via a `keycloak-init` sub-chart, and optionally deploys the OpenG2P ID Generator. A `db-seed` Job runs post-install to populate register schemas, tabs, sections, and attribute lookups.

**Data ingestion path.** External partners POST payloads to the Partner API ([[entity-openg2p-registry-gen2-apis]], `/partner/ingest_data`). The Partner API writes to the Core ingestion tables (`IncomingRawData`, `IncomingRawDataPayload`). The Celery Beat scheduler ([[entity-openg2p-registry-gen2-celery]]) polls pending records and dispatches Stage 1 (classify + enrich) and Stage 2 (template transform) tasks to the Celery Worker. After Stage 2 the Worker calls the Changerequest Controller Service to persist the transformed record. Payload shapes for partners are governed by Jinja templates in [[entity-openg2p-registry-gen2-standards]]. See [[concept-registry-data-ingestion-pipeline]] for a full description.

**Staff interaction path.** Registry operators open the Staff Portal UI ([[entity-openg2p-registry-gen2-staff-portal-ui]]) in a browser. The UI authenticates via Keycloak, then calls the Staff Portal API ([[entity-openg2p-registry-gen2-apis]]) for registry data, ingestion configuration, change requests, documents, completion scores, and VC configuration. Form rendering in the UI is powered by the `@openg2p/registry-widgets` library ([[entity-openg2p-registry-gen2-ui-widgets]]), which resolves JSON `SectionConfig` definitions into React form components backed by a Redux store.

**Beneficiary self-service path.** The Beneficiary Portal API (part of [[entity-openg2p-registry-gen2-apis]]) exposes a smaller surface — get register, get all registers, get register sections — for authenticated beneficiaries; it is disabled by default in the deployment chart and in known domain extensions.

**Message broker.** The deployment chart ships Redis as a conditional sub-chart (v19.6.4). The Celery entity mentions RabbitMQ as a potential broker; the deployment chart default is Redis. Both the Celery Beat Producer and Celery Worker deployments share the broker URL via environment variables rendered by the base chart.

## Distinctions

| Repo | Layer | Has HTTP surface | Has DB schema ownership | Runs as a service |
|---|---|---|---|---|
| `openg2p-registry-gen2-deployment` | Orchestration | No | No | No (Helm chart) |
| `openg2p-registry-gen2-apis` | API / HTTP surface | Yes | Shared with Core | Yes (3 FastAPI processes) |
| `openg2p-registry-gen2-core` | Ingestion engine | Minimal (IngestData POST) | Yes (ingestion tables) | Yes (API + Beat + Worker) |
| `openg2p-registry-gen2-celery` | Async execution | No | No (reads Core's DB) | Yes (Beat + Worker) |
| `openg2p-registry-gen2-staff-portal-ui` | Frontend | No (consumer only) | No | Yes (Next.js server) |
| `openg2p-registry-gen2-ui-widgets` | Frontend library | No | No | No (npm package) |
| `openg2p-registry-gen2-standards` | Template library | No | No | No (design-time artefact) |

The split between `openg2p-registry-gen2-core` and `openg2p-registry-gen2-apis` is not fully clear from available sources: Core defines the ingestion pipeline and tables, while the APIs entity describes a Partner API with an `ingest_data` endpoint. Whether the Partner API _is_ Core's HTTP tier or a separate service that calls Core is not determinable from available structural files.

## Open questions

- The relationship between `openg2p-registry-gen2-core` (which describes an IngestData POST endpoint) and the Partner API in `openg2p-registry-gen2-apis` (which also describes `/partner/ingest_data`) is ambiguous — they may be the same codebase, a layered call, or separate services deployed in parallel.
- The "Changerequest Controller Service" called by Stage 2 of the ingestion pipeline is referenced in the Core entity but does not map to any of the other seven entities explicitly; it may live inside the Staff Portal API or be a distinct internal service.
- The `openg2p-registry-gen2-celery` entity has a sparse source snapshot (README only); whether it is the same Celery deployment as the one defined in the deployment chart, or a separate older module, is unclear.
- The Jinja templates in `openg2p-registry-gen2-standards` were not included in the structural snapshot, so their exact role in partner onboarding is unconfirmed.
- A DCI-compliant synchronous search endpoint (`/dci/registry/sync/search`) is exposed by the Partner API; its relationship to DCI standards and any certification status is not documented in the available sources.
