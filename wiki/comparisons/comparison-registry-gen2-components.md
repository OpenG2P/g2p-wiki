---
title: Registry Gen2 Component Architecture
type: comparison
slug: comparison-registry-gen2-components
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - raw/repos/openg2p-registry-gen2-celery/README.md
  - raw/repos/openg2p-registry-gen2-deployment/README.md
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/db-seed/job.yaml
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/package.json
  - raw/repos/openg2p-registry-gen2-standards/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/package.json
related:
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-staff-portal-ui
  - entity-openg2p-registry-gen2-standards
  - entity-openg2p-registry-gen2-ui-widgets
  - concept-registry-gen2-architecture
  - concept-openg2p-modules
tags:
  - registry
  - gen2
  - architecture
  - comparison
  - polyrepo
created: 2026-05-09T00:00:00.000Z
updated: 2026-05-09T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-core/blob/825743f3e915676030502ecfd7082f0f34ca83f6/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-celery/blob/23b159e7616d2207e976d8f79a40eac55ecdaed3/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/templates/db-seed/job.yaml
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/package.json
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-standards/blob/61df448e32ee2d63f8b16fd3fcaefd135ffce90e/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-ui-widgets/blob/5d73b90b841d9a658b8534d4f3fe582bc9ff8c34/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-ui-widgets/blob/5d73b90b841d9a658b8534d4f3fe582bc9ff8c34/package.json
---
## Purpose

This page answers: how do the seven Registry Gen2 repositories fit together, what does each one own, and where are the boundaries between them?

## Cluster

- [[entity-openg2p-registry-gen2-core]] — the ingestion pipeline engine: raw partner data intake, classification, enrichment, template transformation, and handoff to the Changerequest Controller. Owns the staging table schema.
- [[entity-openg2p-registry-gen2-apis]] — four HTTP API surfaces (Staff Portal, Partner, Beneficiary Portal, Agency App) implemented as thin controller layers delegating all business logic to `openg2p_registry_core` services. Owns no schema.
- [[entity-openg2p-registry-gen2-celery]] — asynchronous background task infrastructure: Celery Beat (scheduler) and Celery Workers operating against the registry data store. Owns no separate schema.
- [[entity-openg2p-registry-gen2-deployment]] — Kubernetes/Helm umbrella chart coordinating the full Registry stack as one install target. Owns the deployment specification; owns no data.
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — Next.js 16 / React 19 browser application for registry operators. Owns no data; all registry data fetched from the Staff Portal API.
- [[entity-openg2p-registry-gen2-standards]] — Jinja2 template library for standardised wire payload formats (G2P Connect, DCI). Not a service; consumed as a package by API and core services at payload serialisation boundaries.
- [[entity-openg2p-registry-gen2-ui-widgets]] — `@openg2p/registry-widgets` npm package: declarative JSON-schema-driven React form components with built-in Redux state, validation, and conditional logic. Consumed by the Staff Portal UI; no backend dependency.

## How they fit together

**Ingest path:**
External partner → `POST /partner/ingest_data` on [[entity-openg2p-registry-gen2-apis]] (Partner API) → writes `IncomingRawData` in [[entity-openg2p-registry-gen2-core]]'s staging schema → Beat Service 1 picks up `PENDING` raw records → Celery Worker classifies → writes `IncomingClassifiedData` → Beat Service 2 picks up → Celery Worker enriches, applies [[entity-openg2p-registry-gen2-standards]] Jinja templates → calls Changerequest Controller to persist into the registry. The `?data_model=` query parameter on the ingest endpoint selects which classification, enrichment, and template pipeline to apply.

**Staff portal path:**
Browser → [[entity-openg2p-registry-gen2-staff-portal-ui]] renders forms via [[entity-openg2p-registry-gen2-ui-widgets]] → calls Staff Portal API in [[entity-openg2p-registry-gen2-apis]] → API delegates to `openg2p_registry_core` controller services → queries PostgreSQL.

**Async processing:**
[[entity-openg2p-registry-gen2-celery]] runs Beat and Worker from the same Docker image (mode selected by env var) as separate Kubernetes Deployments. Both access the same PostgreSQL database. The staging table `PENDING` status acts as a durable inter-stage queue.

**Deployment coordination:**
[[entity-openg2p-registry-gen2-deployment]] installs all components as one Helm release: six Kubernetes Deployments (staff-portal-api, staff-portal-ui, partner-api, bene-portal-api, celery-beat-producer, celery-worker), a db-seed Job, optional in-cluster Redis sub-chart, optional ID Generator sub-chart. Each component is independently toggleable.

## Distinctions

| Repo | Layer | Owns schema? | HTTP surface? | Runtime form |
|---|---|---|---|---|
| `gen2-core` | Ingestion pipeline | Yes (staging tables) | Partner ingest endpoint | Web + Beat + Worker |
| `gen2-apis` | HTTP controller layer | No | Staff, Partner, Bene, Agency APIs | 4 separate FastAPI services |
| `gen2-celery` | Async infrastructure | No | None | Beat + Worker processes |
| `gen2-deployment` | Infra specification | No | None (Helm chart) | Kubernetes resources |
| `gen2-staff-portal-ui` | Operator frontend | No | None (browser app) | Next.js server |
| `gen2-standards` | Payload template lib | No | None (Python package) | Installed in service images |
| `gen2-ui-widgets` | UI component lib | No | None (npm package) | Bundled into frontend |

**The core/APIs split** is the key architectural boundary: `gen2-core` owns the data model and pipeline logic; `gen2-apis` owns the HTTP translation layer. This lets `gen2-apis` be stateless (no business logic, no DB) while `gen2-core` remains independently testable. The monorepo choice for `gen2-apis` (four surfaces in one repo) prevents version drift — all four surfaces always consume the same version of `openg2p_registry_core`.

**The standards/core split** extracts payload format rules from application logic, allowing standards (G2P Connect, DCI) to evolve on their own versioning cadence without touching core pipeline logic.

## Open questions

- The Agency App API is mentioned in the `gen2-apis` README but its controllers were not present in the ingested structural files. It is either not yet implemented or not yet in the ingested snapshot.
- `gen2-celery` structural files were nearly empty in the ingested snapshot; specific Celery task names, queue routing, and schedule cadences are unknown.
- `gen2-standards` structural files are sparse; which exact standard versions and payload types are templated (G2P Connect v1/v2, DCI version) is not confirmed.
- The `openg2p_registry_core` shared library (depended on by `gen2-apis`) is not yet ingested as a separate entity; its internal structure is visible only indirectly through the controller service names in `gen2-apis`.
