---
title: Metadata-Driven Extensibility
type: concept
slug: concept-metadata-driven-extensibility
sources:
  - raw/gitbook/products/registry/registry-features/metadata-driven-extensibility.md
  - raw/gitbook/products/registry/registry-design/meta-data-seeding.md
  - raw/gitbook/products/registry/registry-concepts.md
  - raw/repos/farmer-registry/README.md
  - raw/repos/national-social-registry/README.md
  - raw/gitbook/products/registry/versions/registry-release-notes-v4-0-0.md
  - raw/gitbook/products/registry/registry-developer-zone/building-a-registry/readme.md
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-ui-widgets
  - source-gitbook-products-registry-registry-features-metadata-driven-extensibility
  - source-gitbook-products-registry-registry-design-meta-data-seeding
  - source-gitbook-products-registry-registry-concepts
  - source-gitbook-products-registry-registry-versions-registry-release-notes-v4-0-0
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-readme
  - concept-dynamic-ui-rendering
  - concept-functional-id-generation
  - concept-change-management
  - concept-ingestion-pipeline
  - comparison-registry-domain-implementations
  - comparison-registry-gen2-platform-architecture
tags:
  - extensibility
  - metadata
  - registry
  - domain-agnostic
  - architecture
  - seed-sql
created: 2026-05-02
updated: 2026-05-02
confidence: high
---

## Definition

The OpenG2P Registry achieves domain agnosticism through a metadata-driven design: all domain-specific behaviour — register definitions, UI tab and section layouts, JSON-based field schemas, lookup attribute tables, data-model configurations, verifiable-credential configs, and ID-type mappings — is stored in platform database tables at install time rather than compiled into the platform code. New domain registries contribute only an ORM extension package (SQLAlchemy models, Pydantic schemas) and seed SQL; no modifications to the core platform are required. Registry v4.0.0 explicitly names domain agnosticism as its core architectural principle, with domain-specific behaviour layered on via metadata seeding at deployment time.

## Where it appears

- [[entity-farmer-registry]] — the `farmer-extension` Python package adds SQLAlchemy models and seed SQL for farmer, household, land, crop, livestock, and farm-input entities; no platform code is modified
- [[entity-national-social-registry]] — the `nsr-extension` package adds SQLAlchemy models and seed SQL for individual and household entities using the identical pattern
- [[entity-openg2p-registry-gen2-core]] — the ingestion pipeline is driven by metadata tables: `IncomingModelSignaturePatterns`, `IncomingModelSemanticPatterns`, `IncomingTemplate`, and `IncomingPayloadEnricher` determine routing, enrichment, and transformation without code changes
- [[entity-openg2p-registry-gen2-ui-widgets]] — form rendering is fully specified by JSON `SectionConfig` / `PanelConfig` / `WidgetConfig` objects stored in metadata; the widget library renders whatever the schema declares
- [[source-gitbook-products-registry-registry-features-metadata-driven-extensibility]] — feature documentation naming and defining this pattern explicitly
- [[source-gitbook-products-registry-registry-design-meta-data-seeding]] — specifies the full set of metadata that must be seeded before a registry deployment is operational: register definitions, UI layouts, lookup attributes, data-model definitions, VC configs, and message templates
- [[source-gitbook-products-registry-registry-concepts]] — defines the three register classification types (`REGISTER`, `TABLE`, `PROGRAM_REGISTER`) that determine which platform features apply to each entity

## Variants and decisions

**Seed SQL vs. admin API configuration** — Domain extensions ship seed SQL applied by a post-install Kubernetes Job. The Staff Portal UI also exposes some configuration surfaces at runtime, but initial domain setup is SQL-driven. There is no documented migration tool for converting between the two approaches.

**Extension package vs. chart fork** — Domain registries add a Python extension package and a thin Helm wrapper chart; they do not fork the base `openg2p-registry` chart. Infrastructure changes in the base chart are therefore inherited automatically. The tradeoff is tight coupling: base chart upgrades must be applied in lockstep, as both [[entity-farmer-registry]] and [[entity-national-social-registry]] declare `openg2p-registry` at `version: 0.0.0-develop` with no pinned release version.

**Register type classification** — Implementers must classify each domain entity as `REGISTER` (receives a functional ID, subject to change management), `TABLE` (peripheral reference data, no functional ID), or `PROGRAM_REGISTER` (programme-scoped enrolment). This classification is set at seed time and activates downstream features. Reclassifying a register after data is loaded is not documented as a supported operation.

**What gets seeded vs. what gets implemented in code** — Behaviour that cannot be expressed through the metadata schema (complex domain rules, custom validations, computed fields) requires code in the extension package. The boundary between "configure in metadata" and "implement in code" is the key design decision for each domain registry.

## Related concepts

- [[concept-dynamic-ui-rendering]] — the UI rendering engine reads the JSON schemas stored in metadata
- [[concept-functional-id-generation]] — ID types and digit patterns are part of the metadata seed
- [[concept-change-management]] — the change request workflow is activated per register by the `REGISTER` classification
- [[concept-ingestion-pipeline]] — routing, enrichment, and transformation in the ingestion pipeline are all metadata-table-driven
