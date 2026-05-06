---
title: Registry Gen2 Components — Cluster Comparison
type: comparison
slug: comparison-registry-gen2-components
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - raw/repos/openg2p-registry-gen2-celery/README.md
  - raw/repos/openg2p-registry-gen2-deployment/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-standards/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/repos/farmer-registry/README.md
  - raw/repos/national-social-registry/README.md
related:
  - concept-registry-gen2-architecture
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-staff-portal-ui
  - entity-openg2p-registry-gen2-standards
  - entity-openg2p-registry-gen2-ui-widgets
  - entity-farmer-registry
  - entity-national-social-registry
tags:
  - registry
  - gen2
  - comparison
  - architecture
  - cluster
created: 2026-05-06T00:00:00.000Z
updated: 2026-05-06T00:00:00.000Z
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
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-standards/blob/61df448e32ee2d63f8b16fd3fcaefd135ffce90e/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-ui-widgets/blob/5d73b90b841d9a658b8534d4f3fe582bc9ff8c34/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/README.md
---
## Purpose

This page answers: *what are the nine Registry Gen2 repositories, what does each one do, and how do they fit together as a system?*

## Cluster

- [[entity-openg2p-registry-gen2-core]] — ingestion engine and data pipeline; owns staging tables; all business logic and Changerequest Controller calls
- [[entity-openg2p-registry-gen2-apis]] — HTTP translation layer for four audiences (staff, partner, beneficiary, agency); stateless; delegates all logic to `gen2-core`; owns OpenAPI specs
- [[entity-openg2p-registry-gen2-celery]] — asynchronous background task infrastructure; Celery Beat (scheduler) + Workers; no HTTP surface
- [[entity-openg2p-registry-gen2-deployment]] — Kubernetes deployment artefact; single Helm umbrella chart for the full stack; no application logic
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — Next.js browser application for registry operators; stateless; consumes staff portal API
- [[entity-openg2p-registry-gen2-standards]] — Jinja payload template library for standardised external protocols (G2P Connect, DCI); not a service; packaged into other images at build time
- [[entity-openg2p-registry-gen2-ui-widgets]] — `@openg2p/registry-widgets` React component library; JSON-schema-driven dynamic forms; npm package consumed by the Staff Portal UI
- [[entity-farmer-registry]] — domain wrapper for agricultural registries; Python extension + Helm wrapper chart; contributes farmer/household data model
- [[entity-national-social-registry]] — domain wrapper for national socioeconomic registries; Python extension + Helm wrapper chart; contributes individual/household data model

## How they fit together

The system is layered:

**Data plane** — `gen2-core` is the authoritative data processor. It owns the staging tables (`IncomingRawData` → `IncomingClassifiedData` → `IncomingEnrichedDataPayload`) and terminates at the Changerequest Controller. `gen2-celery` provides the async execution environment that drives `gen2-core`'s pipeline stages.

**API plane** — `gen2-apis` sits in front of `gen2-core` as a stateless HTTP facade. All four surfaces (staff portal, partner, beneficiary portal, agency app) delegate to the same `gen2-core` controller services. The monorepo structure keeps all surfaces versioned together against a single `gen2-core` dependency pin.

**Frontend plane** — `gen2-staff-portal-ui` consumes the staff portal API surface from `gen2-apis`. `gen2-ui-widgets` is a build-time dependency of the staff portal UI — it renders form sections whose layout is defined by metadata stored in `gen2-core`'s database. `gen2-standards` templates are loaded into `gen2-core` and `gen2-apis` images at build time for outbound payload serialisation.

**Deployment plane** — `gen2-deployment` packages all of the above into a single Helm release. The six deployable components (staff portal API, staff portal UI, partner API, bene portal API, Celery beat, Celery worker) are independently toggleable within the one chart.

**Domain extension plane** — `farmer-registry` and `national-social-registry` sit above the deployment plane. They declare `gen2-deployment`'s chart as a Helm dependency and supply domain-specific images (built on top of `gen2-apis` and `gen2-core` images with domain Python packages baked in) plus ID-type configuration.

## Distinctions

| Component | Has HTTP surface | Has DB schema | Is a service | Is a library/template |
|---|---|---|---|---|
| `gen2-core` | Partner ingest endpoint | Yes (staging tables) | Yes | No |
| `gen2-apis` | Yes (4 surfaces, 50+ endpoints) | No | Yes | No |
| `gen2-celery` | No | No | Yes | No |
| `gen2-deployment` | No | No | No (Helm chart) | No |
| `gen2-staff-portal-ui` | No (browser app) | No | Yes (Next.js server) | No |
| `gen2-standards` | No | No | No | Yes (Jinja templates) |
| `gen2-ui-widgets` | No | No | No | Yes (npm package) |
| `farmer-registry` | Inherited from base | Extension only | No (wrapper) | No |
| `national-social-registry` | Inherited from base | Extension only | No (wrapper) | No |

The key architectural principle: only `gen2-core` owns data. Every other component is either stateless (APIs, UI), infrastructure (deployment, Celery), or a build-time artefact (standards, widgets, wrappers).

## Open questions

- **Agency App API** — mentioned in the `gen2-apis` README as one of the four surfaces but no structural files were present in the ingestion. Its scope (field staff use cases) and implementation status are unclear.
- **`gen2-standards` consumers** — the exact set of services that import and render the Jinja templates is not confirmed. Likely `gen2-apis` and `gen2-core`, but the consuming import references have not been ingested.
- **Gen1 vs Gen2 transition rationale** — why Gen2 was introduced over Gen1 (Odoo-based) is not documented in available sources. The structural difference is clear (FastAPI vs Odoo), but the design decision record has not been ingested.
- **Outgestion pipeline** — the design stub exists ([[source-gitbook-products-registry-registry-design-outgestion-pipeline]]) but contains no substantive content. How registry data is pushed to external partners is not documented.
- **Deduplication engine** — a design placeholder exists ([[source-gitbook-products-registry-registry-design-deduplication]]) with no content. Deduplication strategy, trigram search, and integration with change management are gaps.
