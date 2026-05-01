---
title: Metadata-Driven Extensibility
type: concept
slug: concept-metadata-driven-extensibility
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/docs/section-builder-design.md
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-ui-widgets
  - comparison-registry-gen2-architecture
  - comparison-registry-domain-extensions
  - concept-dynamic-ui-rendering
  - concept-ingestion-pipeline
  - concept-functional-id-generation
  - concept-change-management-and-audit
  - source-gitbook-products-registry-registry-features-metadata-driven-extensibility
  - source-gitbook-products-registry-registry-concepts
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-deployment
  - source-gitbook-products-registry-registry-design-meta-data-seeding
  - source-gitbook-products-registry-registry-design-data-model
  - source-gitbook-products-registry-registry-features-unified-registry-model
  - source-gitbook-products-registry-registry-features-dynamic-ui-rendering
  - source-gitbook-products-registry-registry-versions-registry-release-notes-v4-0-0
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-r
tags: [registry, gen2, metadata, extensibility, domain-agnostic, architecture]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Definition

Metadata-driven extensibility is the core architectural principle of the OpenG2P Registry Gen 2 platform. A single deployed registry instance can host multiple domain-specific Registers — farmers, individuals, vehicles, land parcels, or any other entity type — without modifying the registry application code. All domain-specific behaviour (field definitions, UI layouts, validation rules, ID types, scoring weights, lookup tables, VC schemas) is expressed as configuration data stored in the database and loaded at startup via the DB Seed mechanism. This separates the registry *engine* (code) from the registry *definition* (metadata), enabling the same platform to serve radically different social-protection use cases by swapping only the seed data and a lightweight domain extension package.

The principle is the stated design goal in [[source-gitbook-products-registry-registry-features-metadata-driven-extensibility]] and underpins the "Registry vs Register" terminology defined in [[source-gitbook-products-registry-registry-concepts]]: a **Registry** is a deployed instance (the engine plus its loaded metadata), while a **Register** is a single governed data store within that instance defined by its metadata record.

## Where it appears

- [[entity-farmer-registry]] — the extension Python package and DB Seed Job load farmer-domain register definitions, UI schemas, tabs, sections, attribute lookups, and sample data. No base Helm chart templates are modified; domain behaviour is entirely seeded.
- [[entity-national-social-registry]] — identical mechanism for the individual/household domain. The NSR Helm README explicitly documents the design decision to keep all domain logic in the extension package and seed, not in chart templates.
- [[entity-openg2p-registry-gen2-core]] — `IncomingModelSemanticPatterns` and `IncomingTemplate` are the ingestion pipeline's metadata tables: they map partner data-model IDs to registers and operations and supply per-register transformation templates, all configurable without code changes.
- [[entity-openg2p-registry-gen2-ui-widgets]] — the `SectionConfig → PanelConfig → WidgetConfig` JSON schema hierarchy is the metadata contract for UI forms. The widget library reads these configs at runtime and renders the appropriate React components; the `SectionBuilder` tool lets administrators author or edit these schemas without writing code.
- [[entity-openg2p-registry-gen2-deployment]] — the DB Seed Job is the deployment-time delivery mechanism for metadata. The optional `LOAD_SAMPLE_DATA` flag controls whether demo records are also inserted. The metadata seeding design is documented in [[source-gitbook-products-registry-registry-design-meta-data-seeding]].
- [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-deployment]] — describes how a developer creates a domain-specific registry by forking the extensions repository and defining ORM models for Registers and Tables, building on the `G2PRegisterBase` and `G2PTableBase` abstract base classes defined in the data model ([[source-gitbook-products-registry-registry-design-data-model]]).
- [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-r]] — formally defines the three register type enumerations: `REGISTER` (primary governed data), `TABLE` (reference/lookup data), `PROGRAMME_REGISTER` (programme-scoped view over a register). The type is part of the metadata, not the code.

## Variants and decisions

**Database-first vs file-first metadata**
Metadata is stored in PostgreSQL and seeded at deploy time via a Kubernetes Job. A file-based approach (YAML/JSON config files baked into the container image) would be simpler to version-control but would require an image rebuild and redeployment for any schema change. The database-first approach allows runtime updates without redeployment, at the cost of making the database the canonical source of truth for schema rather than a code repository.

**Extension package vs direct SQL only**
Domain registries provide both a Python extension package (ORM models, Pydantic schemas, business logic) and seed SQL. A purely SQL-driven approach would work for simple register shapes but loses the ability to add domain-specific service logic (custom validation, derived fields, domain events). The current design requires a Python package per domain, which adds a build and publish step for each new domain.

**JSON UI schema in DB vs compiled into the frontend**
Form layouts are stored as JSON in the database, fetched by the Staff Portal API at page load, and rendered at runtime by the widget library. This enables UI schema updates by reseeding without rebuilding or redeploying the frontend image. The tradeoff is that malformed JSON schemas cause runtime rendering errors that cannot be caught at build time.

**Three register types**
The platform distinguishes `REGISTER`, `TABLE`, and `PROGRAMME_REGISTER`. This three-way split enables the same platform to host reference/lookup data, primary registrant data, and programme-scoped enrolment views in a single deployment. The type is a metadata field on the register definition record.

## Related concepts

- [[concept-dynamic-ui-rendering]] — the runtime expression of metadata-driven extensibility in the UI layer: JSON schemas drive form rendering without frontend code changes
- [[concept-ingestion-pipeline]] — `IncomingModelSemanticPatterns` and `IncomingTemplate` are the pipeline's metadata tables, making Stage 1 classification and Stage 2 transformation domain-agnostic
- [[concept-functional-id-generation]] — ID types are metadata configured per domain in the `idTypes` values map and loaded at deploy time
- [[concept-change-management-and-audit]] — the change-request workflow applies uniformly to all registers; per-register approval depth is configurable metadata
