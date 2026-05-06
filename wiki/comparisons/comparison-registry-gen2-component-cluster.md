---
title: Registry Gen2 Component Cluster
type: comparison
slug: comparison-registry-gen2-component-cluster
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - raw/repos/openg2p-registry-gen2-celery/README.md
  - raw/repos/openg2p-registry-gen2-deployment/README.md
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/questions.yaml
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-standards/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/repos/farmer-registry/README.md
  - raw/repos/national-social-registry/README.md
related:
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-staff-portal-ui
  - entity-openg2p-registry-gen2-standards
  - entity-openg2p-registry-gen2-ui-widgets
  - entity-farmer-registry
  - entity-national-social-registry
  - comparison-registry-domain-instantiation
  - concept-registry-domain-extension
  - concept-partner-data-ingestion
  - concept-registry-async-processing
  - concept-declarative-form-rendering
  - concept-functional-id-generation
  - source-gitbook-products-registry-registry-design-readme
  - source-gitbook-products-registry-registry-concepts
  - source-gitbook-products-registry-registry-deployment-helm-chart-4-x
tags:
  - registry
  - gen2
  - architecture
  - comparison
  - cluster
created: 2026-05-05T00:00:00.000Z
updated: 2026-05-05T00:00:00.000Z
confidence: medium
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
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/questions.yaml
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

What repositories make up the OpenG2P Registry Gen2 stack, how do they divide responsibility across data, API, async, UI, and deployment layers, and how do domain instantiations (Farmer Registry, NSR) relate to the base platform?

## Cluster

- **[[entity-openg2p-registry-gen2-core]]** — the ingestion engine: receives raw partner payloads, classifies and enriches them through a staged pipeline, and hands the transformed record to the Change Request Controller for persistence. Owns the staging tables and the internal Beat+Worker processing chain.
- **[[entity-openg2p-registry-gen2-apis]]** — a monorepo of four audience-scoped HTTP API surfaces (Staff Portal, Partner, Beneficiary Portal, Agency App), each a stateless controller layer delegating all business logic to `openg2p_registry_core`. No database, no models of its own.
- **[[entity-openg2p-registry-gen2-celery]]** — the Celery Beat scheduler and Worker pool for general-purpose async and periodic registry tasks (bulk imports, scheduled sync, notifications). Separate from the ingestion pipeline's own Beat workers.
- **[[entity-openg2p-registry-gen2-deployment]]** — the Helm umbrella chart that deploys the complete Registry stack as a single installable unit. Domain wrapper charts depend on it as a published sub-chart dependency.
- **[[entity-openg2p-registry-gen2-staff-portal-ui]]** — the Next.js operator browser application; renders registry management screens using [[entity-openg2p-registry-gen2-ui-widgets]] and calls the Staff Portal API.
- **[[entity-openg2p-registry-gen2-standards]]** — a Jinja template library for serialising internal registry data to standards-compliant wire payloads (G2P Connect, DCI). A library, not a service; consumed at the serialisation boundary of the pipeline.
- **[[entity-openg2p-registry-gen2-ui-widgets]]** — the `@openg2p/registry-widgets` React component library for JSON-schema-driven dynamic forms; shared across Gen2 frontends, published as an npm package.
- **[[entity-farmer-registry]]** — domain instantiation for agricultural programmes; adds the farmer/household/land/crop/livestock domain model as a Python extension package, plus a Helm wrapper chart over the base deployment chart.
- **[[entity-national-social-registry]]** — domain instantiation for national social protection; adds individual/household domain model; documented as the canonical reference implementation of the thin-wrapper pattern.

See also: [[source-gitbook-products-registry-registry-design-readme]], [[source-gitbook-products-registry-registry-concepts]], [[source-gitbook-products-registry-registry-deployment-helm-chart-4-x]].

## How they fit together

The cluster organises into five layers plus a domain extension tier above them:

**Platform / domain layer.** `openg2p_registry_core` — a Python package referenced by the APIs but not appearing as a standalone repo in this ingest batch — owns domain models, persistent registry data, and change request mechanics. All four API surfaces in [[entity-openg2p-registry-gen2-apis]] delegate to its controller services; it is the single source of truth for registry business logic. [[entity-openg2p-registry-gen2-core]] sits alongside it as the ingestion pipeline: partner intake only, not to be confused with the core Python package.

**API layer.** [[entity-openg2p-registry-gen2-apis]] exposes four audience-isolated HTTP surfaces from one monorepo. All surfaces share the `G2PRequest`/`G2PResponse` envelope, an RPC-over-POST convention, and are deployed as separate FastAPI services. The surface is entirely stateless: no database connections, no ORM models. See [[source-gitbook-products-registry-registry-developer-zone-api-documentation-readme]] for the full breakdown.

**Async layer.** Two distinct async systems run in parallel:
- [[entity-openg2p-registry-gen2-core]]'s internal Beat+Worker stages drive the deterministic partner ingestion pipeline (`PENDING → PROCESSED` state machines on staging tables).
- [[entity-openg2p-registry-gen2-celery]] handles general-purpose periodic and background tasks.

Both use the Celery Beat+Worker topology; the deployment chart deploys them as separate Kubernetes Deployments with independently toggleable `enabled` flags.

**UI layer.** [[entity-openg2p-registry-gen2-staff-portal-ui]] is the operator application; [[entity-openg2p-registry-gen2-ui-widgets]] is the form-rendering library it depends on. The widget library is an npm package — UI changes require a build-time dependency bump, not a separate deployment step.

**Standards / serialisation layer.** [[entity-openg2p-registry-gen2-standards]] provides Jinja templates used at the payload-output boundary of the ingestion pipeline. It has no runtime process.

**Domain extension tier.** [[entity-farmer-registry]] and [[entity-national-social-registry]] each wrap the published `openg2p-registry` Helm chart (from [[entity-openg2p-registry-gen2-deployment]]) and supply a Python extension package. They inherit the full API surface, async topology, and infrastructure configuration from the base; they contribute only domain data models, ID-type configuration, and seeded metadata. See [[concept-registry-domain-extension]] for the architectural rationale.

## Distinctions

| Component | Stateful? | HTTP surface | Deployed as | Role |
|---|---|---|---|---|
| `registry-gen2-core` | Yes (staging tables) | Partner API (ingest) | Web process + Beat + Worker | Ingestion pipeline |
| `registry-gen2-apis` | No | 4 FastAPI services | 4 separate services | HTTP translation to core |
| `registry-gen2-celery` | No (result backend only) | None | Beat + Worker Deployments | General async tasks |
| `registry-gen2-deployment` | No | None | Helm chart | Deployment specification |
| `registry-gen2-staff-portal-ui` | No (browser state) | None | Next.js server | Operator browser app |
| `registry-gen2-standards` | No | None | Library (build-time) | Payload format templates |
| `registry-gen2-ui-widgets` | No | None | npm package (build-time) | Dynamic form rendering |
| `farmer-registry` | Yes (domain extension) | Inherited | Helm wrapper + images | Agricultural domain model |
| `national-social-registry` | Yes (domain extension) | Inherited | Helm wrapper + images | Social protection domain model |

**`registry-gen2-core` vs `registry-gen2-celery`**: core's Beat workers drive a deterministic pipeline with explicit staging states; celery handles general periodic tasks without a defined state machine. Whether they share a broker queue namespace is not confirmed in available sources.

**`registry-gen2-standards` vs `registry-gen2-core`**: standards provides _format_ (Jinja templates for payload shape); core provides _process_ (pipeline stages). A template from standards is rendered inside core's transformation step.

**`registry-gen2-ui-widgets` vs `registry-gen2-staff-portal-ui`**: widgets is a domain-agnostic publishable library; UI is the domain-specific deployed portal. The staff portal's `package.json` references both `@openg2p/registry-widgets` (scoped, current) and `registry-widgets` (unscoped, legacy), indicating a package-naming migration is in progress.

## Open questions

- **`openg2p_registry_core` package origin**: All four API surfaces delegate entirely to this Python package's controller services. It does not correspond to any of the nine repos in this ingest batch. It is likely published from a separate repository not yet ingested.
- **Async broker sharing**: Do `registry-gen2-core`'s Beat workers and `registry-gen2-celery`'s workers share a Celery application and broker, or are they separate Celery apps? The deployment chart deploys both as separate Deployments but does not clarify their broker relationship.
- **`registry-gen2-standards` consumers**: The README is a single line. Which services import the Jinja templates at runtime (or build time), and at which serialisation step?
- **Agency App API**: Mentioned in `registry-gen2-apis` but no structural files were present. Is it implemented or planned?
- **Change Request Controller identity**: The core ingestion pipeline's final step submits to a "Changerequest Controller". This likely maps to an endpoint or service in `openg2p_registry_core` — but the exact call path is unconfirmed.
