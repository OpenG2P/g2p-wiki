---
title: OpenG2P Registry Gen2 Architecture
type: concept
slug: concept-registry-gen2-architecture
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
  - source-gitbook-products-registry-registry-design-readme
related:
  - comparison-registry-gen2-components
  - concept-registry-thin-wrapper-pattern
  - concept-ingestion-pipeline
  - concept-change-management
  - concept-registry-data-model
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-staff-portal-ui
  - entity-openg2p-registry-gen2-standards
  - entity-openg2p-registry-gen2-ui-widgets
tags:
  - registry
  - gen2
  - architecture
  - polyrepo
  - fastapi
  - celery
  - helm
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
  - null
---
## Definition

Registry Gen2 is a polyrepo cluster of seven purpose-specific repositories that collectively implement the OpenG2P social registry platform. The split follows a strict separation of concerns: data ingestion pipeline (`gen2-core`), API surfaces by audience (`gen2-apis`), async processing (`gen2-celery`), Kubernetes deployment (`gen2-deployment`), operator UI (`gen2-staff-portal-ui`), payload standard templates (`gen2-standards`), and shared UI component library (`gen2-ui-widgets`). Domain-specific registries (Farmer Registry, NSR) extend this cluster via the thin-wrapper pattern — a separate repo with a Python extension package and a Helm wrapper chart. The design contract is that each repo has a single, well-defined responsibility; coordinated versioning is achieved by pinning dependency versions across repos rather than through a monorepo tag. All business logic lives in `gen2-core`; all HTTP surfaces in `gen2-apis` are stateless translators that delegate to `gen2-core` services.

## Where it appears

- [[entity-openg2p-registry-gen2-core]] — ingestion pipeline: raw → classified → enriched → template-transformed → change request; owns staging tables; no HTTP surface beyond the Partner ingest endpoint
- [[entity-openg2p-registry-gen2-apis]] — four API surfaces (Staff Portal, Partner, Beneficiary Portal, Agency App) as a single monorepo; all business logic delegated to `gen2-core`; RPC-over-POST pattern with `G2PRequest`/`G2PResponse` envelope
- [[entity-openg2p-registry-gen2-celery]] — Celery Beat + Workers for background/async jobs; deployed as two process types; no HTTP surface
- [[entity-openg2p-registry-gen2-deployment]] — umbrella Helm chart for the full stack; six deployable components, all independently toggleable; ORM auto-migrate on startup; db-seed job for configuration SQL
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — Next.js 16 / React 19 operator interface; consumes the Staff Portal API; includes client-side VC verification via INJI SDK
- [[entity-openg2p-registry-gen2-standards]] — Jinja template library for standardised outbound payload formats (G2P Connect, DCI); not a service; packaged into other images at build time
- [[entity-openg2p-registry-gen2-ui-widgets]] — `@openg2p/registry-widgets` npm package; JSON-schema-driven React forms; consumed by the Staff Portal UI
- [[entity-farmer-registry]] and [[entity-national-social-registry]] — domain-specific wrappers; add a Python extension package (`farmer-extension/` / `nsr-extension/`) and a Helm wrapper chart to the base platform

## Variants and decisions

- **Polyrepo rather than monorepo** — enables independent versioning, separate CI pipelines, and separate domain extension repos. The trade-off is that cross-repo version coordination requires explicit pinning in `Chart.yaml` and `pyproject.toml` files.
- **RPC-over-POST API shape** — all Staff Portal API operations use POST regardless of read/mutate intent. This trades REST ergonomics for a uniform `G2PRequest`/`G2PResponse` envelope that carries `request_id` and structured error codes on every response.
- **Monorepo for APIs** — unlike the split across other concerns, all four API surfaces (staff, partner, bene portal, agency app) live in one repository. The rationale is coordinated versioning of surfaces that share `openg2p_registry_core` domain objects.
- **ORM auto-migrate** — database tables are created by API services on startup, not by Helm hooks. This means the db-seed job must wait for API `/ping` endpoints before loading SQL scripts. See [[entity-openg2p-registry-gen2-deployment]] for the init-container wait chain.

## Related concepts

- [[comparison-registry-gen2-components]] — side-by-side view of all nine components with their distinctions
- [[concept-registry-thin-wrapper-pattern]] — how domain-specific registries extend this cluster
- [[concept-ingestion-pipeline]] — the core data flow through `gen2-core`
- [[concept-change-management]] — the mutation staging model across `gen2-core` and `gen2-apis`
- [[concept-registry-data-model]] — the abstract base model hierarchy the Gen2 platform is built on
