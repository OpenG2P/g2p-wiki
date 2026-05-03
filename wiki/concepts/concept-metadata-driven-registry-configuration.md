---
title: Metadata-Driven Registry Configuration
type: concept
slug: concept-metadata-driven-registry-configuration
sources:
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/db-seed/job.yaml
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/docs/section-builder-design.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
related:
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-ui-widgets
  - entity-farmer-registry
  - entity-national-social-registry
  - source-gitbook-products-registry-registry-design-meta-data-seeding
  - source-gitbook-products-registry-registry-design-data-model
  - source-gitbook-products-registry-registry-concepts
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-readme
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisterdefinition
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisterschema
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregistersection
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisteruitab
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-configuration-g2pregistryconfiguration
  - source-gitbook-products-registry-registry-design-ui-engineering-design-registry-ui-widget-library
  - source-gitbook-products-registry-registry-design-intake-forms
  - comparison-registry-product-instantiations
  - comparison-registry-gen2-architecture
tags:
  - registry
  - metadata
  - configuration
  - data-model
  - concept
created: 2026-05-03
updated: 2026-05-03
confidence: high
---

## Definition

The OpenG2P Registry Gen 2 is built on the principle that all registry behaviour — register identity, UI layout, data-model shape, lookup attribute values, ingestion configuration, scoring configuration, and verifiable-credential configuration — is stored as metadata in database tables rather than hardcoded in application code. A Registry instance and its constituent Registers are rows in `g2p_register_definitions` (see [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisterdefinition]]). UI tabs are rows in `g2p_register_ui_tabs` (see [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisteruitab]]) and UI sections are rows in `g2p_register_sections` (see [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregistersection]]). JSON form-rendering schemas are stored in `G2PRegisterSchema` (see [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisterschema]]). Ingestion templates, semantic patterns, and key-path mappings consumed by the pipeline described in [[entity-openg2p-registry-gen2-core]] are also database records. This metadata-first design enables runtime customisation — adding a new register, extending a UI, reconfiguring ingestion — without rebuilding Docker images or restarting services. The design principle is documented in [[source-gitbook-products-registry-registry-design-meta-data-seeding]] and the vocabulary is established in [[source-gitbook-products-registry-registry-concepts]].

## Where it appears

- [[entity-openg2p-registry-gen2-core]] — the ingestion pipeline is entirely template-driven: `IncomingModelSignaturePatterns`, `IncomingModelSemanticPatterns`, `IncomingPayloadEnricher`, and `IncomingTemplate` are all database-backed metadata tables that determine how a payload is classified, enriched, and transformed, without touching application code.
- [[entity-openg2p-registry-gen2-apis]] — the Staff Portal API exposes CRUD endpoints for data-model definitions (`/data-model/`), ingestion configuration templates and patterns (`/ingestion-config/`), and registry-level configuration (`/registry-config/`); all of these are metadata operations against the tables above, not schema migrations.
- [[entity-openg2p-registry-gen2-deployment]] — the post-install DB Seed Job (`db-seed`) is the mechanism that loads register definitions, schemas, UI tabs, sections, and attribute lookup tables as the first operational step before any application traffic is served; `LOAD_SAMPLE_DATA` additionally inserts demo registrant records.
- [[entity-openg2p-registry-gen2-ui-widgets]] — the `@openg2p/registry-widgets` library renders forms from `SectionConfig` JSON objects fetched from the API at runtime; the `SectionBuilder` component lets operators visually author and edit these JSON schemas without any code change, with two-way sync between a JSON editor panel and a visual tree editor.
- [[entity-farmer-registry]] — the farmer domain extension seeds farmer-domain register definitions, tabs, sections, and attribute lookups; the `loadSampleData` flag inserts demo households, farmers, lands, crops, livestock, and farm inputs (dev/test only).
- [[entity-national-social-registry]] — the NSR extension follows the same seeding pattern for individual/household register metadata and optional demo records.
- [[source-gitbook-products-registry-registry-design-intake-forms]] — introduces a new junction table (`g2p_register_ui_tab_sections`) that decouples sections from tabs, allowing a section to appear under multiple tabs; this is itself a metadata schema extension rather than a UI code change.

## Variants and decisions

**Seed SQL vs. API-driven configuration:** Register metadata can be loaded at install time via the DB Seed Kubernetes Job (SQL, reproducible, version-controlled as part of the domain extension package) or created post-install via Staff Portal API CRUD calls (interactive, per-change auditable). Domain-specific registries (Farmer, NSR) use the seed-SQL path to guarantee a reproducible initial state. The API-driven path suits runtime iteration after initial deployment. The tradeoff is auditability-via-version-control vs. operational flexibility without a redeployment cycle.

**Static JSON schemas vs. SectionBuilder authoring:** `G2PRegisterSchema` records drive the UI widget library. They can be hand-authored JSON (precise, diff-able in source control) or produced with the `SectionBuilder` visual editor (lower barrier, output lives in the database). Teams with DevOps discipline will prefer JSON committed to the domain extension package; teams optimising for rapid iteration will use `SectionBuilder` and export/import the result.

**Extension package vs. fully API-driven:** Domain registries package all metadata in a Python extension with seed SQL, co-located with domain code in version control. An alternative — configuring everything via the Staff Portal API after deployment — makes configuration harder to reproduce, audit, or roll back across environments.

**Tab / section hierarchy:** The `g2p_register_ui_tabs` and `g2p_register_sections` models define a tabs-then-sections hierarchy. The intake forms design (see [[source-gitbook-products-registry-registry-design-intake-forms]]) decouples sections from tabs via the junction table `g2p_register_ui_tab_sections`, allowing a section to appear in multiple tabs and supporting a standalone intake-form lifecycle distinct from change requests.

## Related concepts

- [[concept-registry-change-management]]
- [[concept-functional-id-generation]]
