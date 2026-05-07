---
title: Registry Gen 2 — Component Map
type: comparison
slug: comparison-registry-gen2-components
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - raw/repos/openg2p-registry-gen2-celery/README.md
  - raw/repos/openg2p-registry-gen2-deployment/README.md
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - raw/repos/openg2p-registry-gen2-standards/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/package.json
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/package.json
related:
  - concept-registry-gen2-architecture
  - concept-partner-ingest-pipeline
  - concept-openg2p-stack
  - concept-openg2p-deployment
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-standards
  - entity-openg2p-registry-gen2-staff-portal-ui
  - entity-openg2p-registry-gen2-ui-widgets
tags:
  - registry
  - gen2
  - comparison
  - architecture
  - components
  - polyrepo
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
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
    https://github.com/OpenG2P/openg2p-registry-gen2-standards/blob/61df448e32ee2d63f8b16fd3fcaefd135ffce90e/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/package.json
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-ui-widgets/blob/5d73b90b841d9a658b8534d4f3fe582bc9ff8c34/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-ui-widgets/blob/5d73b90b841d9a658b8534d4f3fe582bc9ff8c34/package.json
---
## Purpose

This comparison answers: what are the distinct repositories that make up OpenG2P Registry Gen 2, what does each one own, and how do they fit together? The Registry Gen 2 is a polyrepo system where concerns are deliberately split across seven repositories. Understanding which repository to consult for a given concern — deployment config, ingest pipeline logic, API surface, form rendering, payload standards, staff portal — requires an explicit map.

## Cluster

- **[[entity-openg2p-registry-gen2-core]]** — shared domain logic and ingest pipeline engine; owns all staging tables, the `openg2p_registry_core` service layer, classification/enrichment state machines, and the Changerequest Controller handoff.
- **[[entity-openg2p-registry-gen2-apis]]** — four FastAPI API surfaces (Staff Portal, Partner, Beneficiary Portal, Agency App) in one monorepo; all are thin controllers delegating to `openg2p_registry_core`; the public HTTP face of the system.
- **[[entity-openg2p-registry-gen2-celery]]** — Celery Beat scheduler and Worker pool; drives the two async pipeline stages and all background registry jobs.
- **[[entity-openg2p-registry-gen2-deployment]]** — Helm umbrella chart for the entire Registry stack; the single installation artefact operators use; configures and wires all other components together.
- **[[entity-openg2p-registry-gen2-staff-portal-ui]]** — Next.js 16 / React 19 frontend for registry operators; handles partner data imports, VC verification, and registry management via the Staff Portal API.
- **[[entity-openg2p-registry-gen2-ui-widgets]]** — `@openg2p/registry-widgets` React component library; renders dynamic forms from JSON `SectionConfig` schemas; includes the Section Builder authoring tool; shared across Registry Gen 2 frontends.
- **[[entity-openg2p-registry-gen2-standards]]** — Jinja template library for G2P Connect, DCI, and other standardised payload formats; consumed at the Stage 2 transform step of the ingest pipeline; independently versioned.

## How they fit together

The system has three tiers:

**Data plane**: `openg2p-registry-gen2-core` owns all staging tables and pipeline logic. `openg2p-registry-gen2-celery` drives the two async stages (classification, enrichment+transform) against the core's tables. `openg2p-registry-gen2-standards` provides the Jinja templates that the core's Stage 2 uses to format transformed payloads.

**API plane**: `openg2p-registry-gen2-apis` exposes the core's services to four audiences over HTTP. The Staff Portal, Partner, and Beneficiary Portal services are deployed as separate FastAPI processes, each with a distinct auth model. All delegate to `openg2p_registry_core` for business logic.

**UI plane**: `openg2p-registry-gen2-staff-portal-ui` provides the operator portal, consuming `openg2p-registry-gen2-ui-widgets` for form rendering and calling the Staff Portal API for all data operations.

`openg2p-registry-gen2-deployment` is the envelope: it references Docker images from each of the above services, configures their interconnections (PostgreSQL host, Keycloak URL, RabbitMQ, Istio VirtualServices), and produces a single `helm install` target.

**Key data flows**:
- *Ingest*: Partner system → `POST /partner/ingest_data` (APIs) → `IncomingRawData` staging (core) → Beat Service 1 + Worker classifies (celery) → `IncomingClassifiedData` (core) → Beat Service 2 + Worker enriches/transforms using standards templates (celery+standards) → Changerequest Controller write (core).
- *Staff operations*: Operator → Staff Portal UI (using widgets for forms) → Staff Portal API (APIs) → core service layer → PostgreSQL.

## Distinctions

| Repository | Unique contribution | Delegates to |
|---|---|---|
| `openg2p-registry-gen2-core` | Domain logic, all data ownership, staging pipeline | Celery for scheduling; HTTP transport |
| `openg2p-registry-gen2-apis` | HTTP surface, per-audience auth model | All business logic (to core) |
| `openg2p-registry-gen2-celery` | Async execution and periodic scheduling | Task definitions (in core) |
| `openg2p-registry-gen2-deployment` | Deployment topology, operator config surface | Application logic (all other repos) |
| `openg2p-registry-gen2-staff-portal-ui` | Staff UX, VC verification flow | Form rendering (to widgets), data (to APIs) |
| `openg2p-registry-gen2-ui-widgets` | JSON-schema form rendering, Section Builder | Host application state, data persistence |
| `openg2p-registry-gen2-standards` | Standardised payload templates | Rendering (consumed by core pipeline) |

## Open questions

- The Agency App API is mentioned in the `openg2p-registry-gen2-apis` description but its controller files were not present in the ingested structural files. Is it implemented?
- The Beneficiary Portal API has a `TODO` comment for application-submission endpoints (`get_my_applications`, `submit_application`). Are these implemented in a version not yet ingested?
- `openg2p-registry-gen2-celery` has a one-line README with no detail on specific task names, queues, or schedules. Are the task definitions in the core repository, or does the celery repo define its own?
- `openg2p-registry-gen2-standards` has a one-line README. Which standards (G2P Connect version, DCI version, GovStack BBs) are covered? Ingesting the template directory would reveal the coverage.
