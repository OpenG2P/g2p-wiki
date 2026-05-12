---
title: Registry Gen2 Architecture — Cluster Comparison
type: comparison
slug: comparison-registry-gen2-architecture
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
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-staff-portal-ui
  - entity-openg2p-registry-gen2-standards
  - entity-openg2p-registry-gen2-ui-widgets
  - entity-farmer-registry
  - entity-national-social-registry
  - concept-registry-thin-wrapper-pattern
  - concept-openg2p-platform
tags:
  - registry
  - gen2
  - architecture
  - comparison
created: 2026-05-12T00:00:00.000Z
updated: 2026-05-12T00:00:00.000Z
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

This comparison answers: what repositories make up the OpenG2P Registry Gen2 platform, what does each one do, and how do they fit together as a deployable system? It also covers the two domain-specific thin wrappers (Farmer Registry and NSR) that sit on top of the base platform.

## Cluster

- [[entity-openg2p-registry-gen2-core]] — Partner-data ingestion pipeline. Receives raw payloads from partner systems, classifies and enriches them, transforms them via Jinja templates, and delivers them to the Changerequest Controller. Owns staging tables (raw → classified → enriched). Two async Beat+Worker pipeline stages.
- [[entity-openg2p-registry-gen2-apis]] — Four FastAPI API surfaces in one monorepo: Staff Portal API (~50+ POST endpoints for back-office operators), Partner API (ingest + DCI sync-search), Beneficiary Portal API (read-only self-service), Agency App API (mentioned but not yet surfaced). All are thin controller layers delegating to `openg2p_registry_core`.
- [[entity-openg2p-registry-gen2-celery]] — Celery Beat scheduler and Worker pool for async and background tasks. No HTTP surface; communicates via message broker. Sparse source — only a one-line README ingested.
- [[entity-openg2p-registry-gen2-deployment]] — Helm umbrella chart (`openg2p-registry`) coordinating all Registry services into one installable release. Manages startup sequencing, conditional sub-charts (Redis, ID Generator, postgres-init, keycloak-init), Istio ingress, and Banzai Cloud logging.
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — Next.js 16 / React 19 browser app for registry operators. Covers record management, partner import/export, master data, and verifiable credential (VC) verification. Consumes the `@openg2p/registry-widgets` component library.
- [[entity-openg2p-registry-gen2-standards]] — Jinja2 template library for generating protocol-compliant wire payloads (G2P Connect, DCI). Not a running service; templates are packaged into service images at build time. Sparse source.
- [[entity-openg2p-registry-gen2-ui-widgets]] — `@openg2p/registry-widgets` npm package. Declarative JSON-schema-driven React form renderer with Redux state management, validation, conditional logic, and a design-time SectionBuilder tool. Consumed by the Staff Portal UI.
- [[entity-farmer-registry]] — Thin-wrapper chart + Python `farmer-extension` package. Adds the agricultural domain model (farmers, households, land, crops, livestock, farm inputs). Identical 5-service topology to the base chart.
- [[entity-national-social-registry]] — Thin-wrapper chart + Python `nsr-extension` package. Domain: individuals and households. Described as the "prototype" of the thin-wrapper pattern.

## How they fit together

The Registry Gen2 system is a vertically integrated stack with clear layer boundaries:

**Ingestion layer** — [[entity-openg2p-registry-gen2-core]] receives partner data via its Partner API. Two async pipeline stages (classification, then enrichment + template transformation) run via [[entity-openg2p-registry-gen2-celery]] workers. The pipeline terminus calls the Changerequest Controller to write into the registry.

**API gateway layer** — [[entity-openg2p-registry-gen2-apis]] exposes four API surfaces to different audiences. All four delegate to `openg2p_registry_core` controller services; the APIs themselves own no business logic or data. The Staff Portal API and Beneficiary Portal API serve human users; the Partner API serves external data providers and DCI protocol consumers.

**Frontend layer** — [[entity-openg2p-registry-gen2-staff-portal-ui]] is the operator-facing browser app, built on form components from [[entity-openg2p-registry-gen2-ui-widgets]]. The UI calls the Staff Portal API for all data operations.

**Standards layer** — [[entity-openg2p-registry-gen2-standards]] provides Jinja templates consumed by the API and core layers when producing externally-standardised payloads (DCI search envelopes, G2P Connect messages).

**Deployment layer** — [[entity-openg2p-registry-gen2-deployment]] bundles all layers into a single Helm release. Domain wrappers ([[entity-farmer-registry]], [[entity-national-social-registry]]) sit above the deployment layer: a thin Python extension package slots into the same running process, and a wrapper Helm chart overrides only image references and ID-type configuration.

## Distinctions

| Entity | Distinctive characteristic |
|---|---|
| `gen2-core` | Only component that owns staging tables and writes to the registry via Changerequest Controller |
| `gen2-apis` | Thin HTTP translation layer; no state; four audiences with four distinct auth models |
| `gen2-celery` | Purely async; no HTTP surface; sparse documentation — task signatures not yet ingested |
| `gen2-deployment` | Only place infrastructure configuration lives; owns startup sequencing and sub-chart wiring |
| `gen2-staff-portal-ui` | Only component with client-side credential decode (SD-JWT, INJI SDK) — browser acts as relying party |
| `gen2-standards` | Not a running service; a build-time library consumed by other images |
| `gen2-ui-widgets` | Distributed as an npm package, not a Docker image; the only component with a public npm surface |
| Farmer Registry / NSR | Not original implementations; thin wrappers that add only a domain Python package and image overrides |

## Open questions

- **gen2-celery task signatures**: the only ingested source is a one-line README. Specific task names, queues, beat schedules, and retry policies are unknown.
- **gen2-standards template coverage**: the template directory structure has not been ingested. Which standards (G2P Connect, DCI, SPAR) are covered and at what completeness is unknown.
- **Agency App API**: mentioned in the gen2-apis README as a fourth surface but not surfaced in structural files. Status unknown.
- **openg2p_registry_core**: the core controller services that gen2-apis delegates to are in a separate repository not yet ingested as an entity. The domain data model and business logic are opaque without it.
- **Changerequest Controller**: gen2-core calls a "Changerequest Controller" at the end of its pipeline; the specific service, endpoint, and contract are unconfirmed from available sources.
