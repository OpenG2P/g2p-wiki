---
title: Registry Gen 2 Architecture
type: concept
slug: concept-registry-gen2-architecture
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - raw/repos/openg2p-registry-gen2-celery/README.md
  - raw/repos/openg2p-registry-gen2-deployment/README.md
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - raw/repos/openg2p-registry-gen2-standards/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
related:
  - concept-openg2p-modules
  - concept-openg2p-stack
  - concept-partner-ingest-pipeline
  - concept-registry-extension-pattern
  - comparison-registry-gen2-components
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-staff-portal-ui
  - entity-openg2p-registry-gen2-ui-widgets
  - entity-openg2p-registry-gen2-standards
tags:
  - registry
  - gen2
  - architecture
  - polyrepo
  - ingest
  - api
  - async
  - ui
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
    https://github.com/OpenG2P/openg2p-registry-gen2-ui-widgets/blob/5d73b90b841d9a658b8534d4f3fe582bc9ff8c34/README.md
---
## Definition

The OpenG2P Registry Gen 2 is a modular polyrepo system for managing beneficiary data at national scale. It is organised as seven repositories with distinct concerns: a shared domain logic and ingest engine (`openg2p-registry-gen2-core`), a monorepo of four HTTP API surfaces (`openg2p-registry-gen2-apis`), an async processing layer (`openg2p-registry-gen2-celery`), a standards-based payload template library (`openg2p-registry-gen2-standards`), a Next.js staff portal (`openg2p-registry-gen2-staff-portal-ui`), a JSON-schema-driven form rendering library (`openg2p-registry-gen2-ui-widgets`), and a Helm umbrella deployment chart (`openg2p-registry-gen2-deployment`). Domain-specific registries (Farmer Registry, NSR) extend the system by contributing only a Python domain package and a Helm wrapper chart, with all infrastructure concerns provided by the base platform unchanged.

## Where it appears

- [[entity-openg2p-registry-gen2-core]] — raw ingest → classification → enrichment → template transform → Changerequest Controller; two sequential async state machines
- [[entity-openg2p-registry-gen2-apis]] — four API surfaces (Staff Portal, Partner, Beneficiary Portal, Agency App) as thin controllers over `openg2p_registry_core`; RPC-over-POST envelope pattern
- [[entity-openg2p-registry-gen2-celery]] — Celery Beat scheduler and Worker pool for the two-stage async ingest pipeline and scheduled registry jobs
- [[entity-openg2p-registry-gen2-deployment]] — Helm umbrella chart; ORM auto-migrate on startup; db-seed job sequencing; HPA and Istio VirtualServices
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — Next.js 16 / React 19 portal; DCI-VC partner import; INJI wallet VP verification; `@openg2p/registry-widgets` for form rendering
- [[entity-openg2p-registry-gen2-ui-widgets]] — `@openg2p/registry-widgets` React library; SectionConfig JSON schema contract; Section Builder authoring tool; Redux-based form state
- [[entity-openg2p-registry-gen2-standards]] — Jinja template library for G2P Connect, DCI, and other standardised payload formats; independently versioned
- [[source-gitbook-platform-architecture-registry-tech-architecture]] — Registry tech architecture diagram (visual only)
- [[source-gitbook-blogs-dynamic-registry-a-foundation-for-effective-g2p-delivery]] — conceptual framing: registries as change-managed, interoperable data stores, not static databases

## Variants and decisions

- **Polyrepo over monorepo**: Seven repositories rather than one. Each repository has a distinct deployment lifecycle — the UI can release independently of the core engine, and the standards library can be versioned independently of the API surface.
- **Core as shared dependency**: `openg2p_registry_core` is the domain logic library imported by all four API surface packages. APIs are thin controller layers. Adding a new audience (e.g., Agency App) requires only a new thin wrapper package, not changes to core logic.
- **RPC-over-POST envelope**: All staff portal endpoints use `POST` with a `G2PRequest`/`G2PResponse` envelope. This is a deliberate design choice — see [[entity-openg2p-registry-gen2-apis]] Rationale section — trading REST ergonomics for uniform error handling and audit tracing.
- **JSON-schema-driven form layouts**: Registry form layouts (sections, panels, widgets) are stored as JSON configurations and rendered at runtime by the widgets library. Registry administrators can modify form layouts without deploying frontend code. The Section Builder tool ships inside the library to enable in-place authoring.
- **Asynchronous ingest pipeline**: External partner data enters via a write-and-forget Partner API call. Heavy classification, enrichment, and template processing runs in a two-stage Celery pipeline, keeping the API tier thin and responsive.

## Related concepts

- [[concept-partner-ingest-pipeline]] — the async ingest pipeline in detail
- [[concept-registry-extension-pattern]] — how Farmer Registry and NSR extend this base architecture
- [[concept-openg2p-stack]] — the technology stack underlying the architecture
- [[comparison-registry-gen2-components]] — side-by-side map of all seven components
