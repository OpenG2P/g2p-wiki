---
title: "OpenG2P Registry Gen 2 — Platform Architecture"
type: comparison
slug: comparison-registry-gen2-architecture
sources:
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/questions.yaml
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/db-seed/job.yaml
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-celery/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/package.json
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/repos/openg2p-registry-gen2-standards/README.md
related:
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-staff-portal-ui
  - entity-openg2p-registry-gen2-ui-widgets
  - entity-openg2p-registry-gen2-standards
  - concept-registry-ingestion-pipeline
  - concept-json-driven-dynamic-forms
  - comparison-registry-domain-deployments
tags: [registry, gen2, architecture, platform, comparison]
created: 2026-05-01
updated: 2026-05-01
confidence: medium
---

## Purpose

This page answers: what are the distinct software components that make up the OpenG2P Registry Gen 2 platform, and how do they connect at runtime?

## Cluster

- [[entity-openg2p-registry-gen2-deployment]] — Helm chart (`openg2p-registry`) that packages all six application workloads and optional sub-charts for PostgreSQL, Redis, ID Generator, and Keycloak into a single Kubernetes installation surface.
- [[entity-openg2p-registry-gen2-apis]] — Python monorepo of three FastAPI service packages: Staff Portal API (full admin surface), Partner API (bulk ingestion + DCI-compliant search), and Beneficiary Portal API (self-service read layer for beneficiaries).
- [[entity-openg2p-registry-gen2-core]] — Multi-stage asynchronous ingestion engine that validates partner signatures, classifies and enriches incoming payloads, applies per-register template transformations, and forwards results to the Changerequest Controller Service.
- [[entity-openg2p-registry-gen2-celery]] — Celery Beat scheduler and Worker processes that drive the two asynchronous stages of the ingestion pipeline.
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — Next.js 16 / React 19 web application providing the browser-based interface for registry operators; consumes the Staff Portal API.
- [[entity-openg2p-registry-gen2-ui-widgets]] — `@openg2p/registry-widgets` npm library supplying 20 pre-built, JSON-schema-driven React form widgets consumed by the Staff Portal UI.
- [[entity-openg2p-registry-gen2-standards]] — Jinja template library defining standardised payload shapes for Registry Gen 2 integrations.

## How they fit together

The Registry Gen 2 platform handles two distinct request paths that converge on a shared PostgreSQL data store.

**Synchronous HTTP path (staff and beneficiaries)**
The Staff Portal UI runs in the browser and calls the Staff Portal API for all administrative operations: registry configuration, data model management, change request handling, completion scoring, document upload, and ingestion configuration. The Beneficiary Portal API serves a narrower self-service read surface. Both API services authenticate requests via Keycloak (OIDC) through the shared `openg2p-fastapi-auth` library. Form views in the Staff Portal UI are rendered through the [[concept-json-driven-dynamic-forms]] layer: the Staff Portal API returns `SectionConfig` JSON, and the `@openg2p/registry-widgets` library resolves and renders each widget declaratively.

**Asynchronous ingestion path (partner data)**
The Partner API receives bulk data submissions via `POST /partner/ingest_data`. It validates the payload against `IncomingModelSignaturePatterns`, writes a raw record to `IncomingRawData` / `IncomingRawDataPayload`, and returns synchronously. Celery Beat then polls `IncomingRawData` (PENDING) and emits task IDs to the Celery Worker, which executes Stage 1 (classify + optional enrich → `IncomingClassifiedData`). Beat polls `IncomingClassifiedData` (PENDING) next; the Worker executes Stage 2 (apply an `IncomingTemplate` transformation → call the Changerequest Controller Service to persist into OpenG2P). The Partner API also exposes `POST /dci/registry/sync/search` for DCI-compliant point-in-time queries.

**Infrastructure layer**
The `openg2p-registry` Helm chart renders six application Deployments plus a post-install `db-seed` Job, and conditionally includes sub-charts for PostgreSQL initialisation, Redis (Celery broker), the OpenG2P ID Generator, and Keycloak realm/client setup. Istio Gateway and VirtualService resources are emitted per HTTP-facing component; a Banzai/Fluentd `Flow` CRD routes JSON pod logs to a configured output. The `db-seed` Job waits for all enabled API pods to respond on `/ping` before seeding register definitions and attribute lookups.

**Standards layer**
[[entity-openg2p-registry-gen2-standards]] supplies Jinja templates that define canonical payload shapes for Registry Gen 2 integrations. Its relationship to the `IncomingTemplate` rows consumed by Stage 2 of the ingestion pipeline is not confirmed by available sources.

## Distinctions

| Component | Audience | Interaction mode | Schema ownership |
|---|---|---|---|
| Staff Portal API | Registry operators | Sync HTTP | Shared with Core |
| Partner API | External partner systems | Sync accept → async process | Delegates to Core |
| Beneficiary Portal API | Registered beneficiaries | Sync HTTP read | Shared |
| Registry Gen 2 Core | Internal (pipeline stages) | Async (Beat + Worker driven) | Yes (`IncomingRawData`, `IncomingTemplate`, etc.) |
| Celery (Beat + Worker) | Internal (task execution) | Async consumer | None |
| Staff Portal UI | Human operators | Browser | None |
| UI Widgets | Host applications | npm (build-time + runtime) | Client-side config schema only |
| Standards | Integration consumers | Jinja render time | Template shapes |
| Deployment | Operators | Helm install / upgrade | None |

## Open questions

- Is `openg2p-registry-gen2-core` a Python package imported by the API services, or a separately deployed service? The APIs entity names `openg2p-registry-core` as a dependency; whether this is the same artefact as the `openg2p-registry-gen2-core` repository is not confirmed.
- What Celery task signatures does the Worker expose? No task definitions were present in the ingested files for `openg2p-registry-gen2-celery`.
- How do the Jinja templates in `openg2p-registry-gen2-standards` relate to the `IncomingTemplate` rows in the Core pipeline? The templates may be the canonical source for those rows, but this is not confirmed.
- The `openg2p-registry-gen2-celery` entity is based on a single-line README; actual broker URL, beat schedule interval, and worker concurrency are unknown.
