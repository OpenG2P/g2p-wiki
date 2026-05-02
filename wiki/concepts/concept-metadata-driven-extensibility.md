---
title: Metadata-Driven Extensibility
type: concept
slug: concept-metadata-driven-extensibility
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/national-social-registry/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-ui-widgets
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-apis
  - source-gitbook-products-registry-registry-features-metadata-driven-extensibility
  - source-gitbook-products-registry-registry-design-data-model
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-base-models
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisterdefinition
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisterschema
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisteruitab
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregistersection
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-vs-register
  - concept-dynamic-ui-rendering
  - concept-functional-id-generation
  - concept-change-management
  - concept-registry-vs-register
  - comparison-registry-gen2-architecture
  - comparison-farmer-registry-vs-nsr
tags: [architecture, extensibility, metadata, low-code, registry, platform]
created: 2026-05-02
updated: 2026-05-02
confidence: high
---

## Definition

The OpenG2P Registry platform is built around a metadata-driven, low-code extensibility model: a domain-specific registry (such as the Farmer Registry or National Social Registry) contributes only ORM model definitions, Pydantic validation schemas, seed SQL, and an ID generator configuration — all layered on top of the platform core without modifying it. At runtime, the platform reads metadata tables (`g2p_register_definitions`, `g2p_register_ui_tabs`, `g2p_register_sections`, `g2p_register_schemas`) to discover available registers, render the correct UI forms, enforce the correct validation rules, and route data to the correct tables. New domain registers can therefore be added without forking the platform or writing custom UI screens; the platform interprets the metadata and assembles the necessary behaviour dynamically from JSON configuration loaded at install time.

## Where it appears

- [[entity-farmer-registry]] — the Farmer Registry is the `farmer-extension/` Python package (ORM models, Pydantic schemas, seed SQL, ID types) deployed as a thin Helm wrapper over the `openg2p-registry` base chart. No base chart templates are redefined; all Kubernetes infrastructure is inherited.
- [[entity-national-social-registry]] — NSR follows the identical pattern: `nsr-extension/` Python package plus a thin Helm wrapper; contributes only the `Individual` and `Household` domain models with their seeding SQL.
- [[entity-openg2p-registry-gen2-ui-widgets]] — the `@openg2p/registry-widgets` library renders forms from `SectionConfig` JSON schemas stored in `g2p_register_schemas`. Adding a new form layout requires no library code change — only a new schema value in the metadata table.
- [[entity-openg2p-registry-gen2-deployment]] — the base Helm chart (`openg2p-registry`) provides all Kubernetes deployment templates; domain wrappers override only Docker images and ID type configuration, inheriting all infrastructure.
- [[source-gitbook-products-registry-registry-features-metadata-driven-extensibility]] — describes what a domain extension must contribute: ORM models, Pydantic schemas, seed SQL, and an ID generator config; no platform code changes are required.
- [[source-gitbook-products-registry-registry-design-data-model]] — specifies the abstract base classes and core metadata tables on which every domain register is built.
- [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-base-models]] — documents the three primary base ORM models (`G2PRegister`, `G2PTable`, `G2PProgramRegister`) that all domain models extend.
- [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisterdefinition]] — specifies `g2p_register_definitions` as the principal metadata store for all register types; every dataset must have a row here.
- [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisterschema]] — specifies `G2PRegisterSchema` for JSON-based configuration schemas per register; drives dynamic form rendering.
- [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisteruitab]] — specifies `G2PRegisterUITab` (backed by `g2p_register_ui_tabs`) for tab definitions in register forms.
- [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregistersection]] — specifies `g2p_register_sections` as the primary unit of modification in a register form.
- [[source-gitbook-products-registry-registry-design-meta-data-seeding]] — describes the seeding mechanism that loads all metadata before the platform is operational.

## Variants and decisions

- **Extension via Python package vs Helm override**: Domain logic (ORM models, Pydantic schemas, services) lives in a Python extension package added to the API container images. Helm-level overrides supply only the resulting Docker images and ID type configuration. Implementers must decide how much domain logic lives in ORM model methods vs. metadata seed SQL — the former is code, the latter is configuration.
- **Register vs Table vs Program Register**: Three enumerated register categories (REGISTER, TABLE, PROGRAM_REGISTER) serve distinct roles — Registers receive functional IDs, Tables are supporting lookup datasets, Program Registers link beneficiaries to programmes. Choosing the wrong category causes downstream routing failures. See [[concept-registry-vs-register]].
- **Seeding vs runtime configuration**: Metadata (register definitions, UI tabs, sections, attribute lookups) is loaded via the DB Seed job at install time. Some configuration (theme settings, OIDC client details) can be updated at runtime via the Staff Portal API without reseeding. Implementers must target the correct layer for each configuration type.
- **Attribute lookups vs hard-coded enums**: Reference data (gender, region, marital status) should be defined as attribute lookup tables seeded via SQL rather than hard-coded in ORM models. This allows operators to add new lookup values without a code release.

## Related concepts

- [[concept-dynamic-ui-rendering]] — form rendering at runtime is the execution mechanism for metadata defined in `g2p_register_schemas`.
- [[concept-functional-id-generation]] — ID types and digit lengths (per-register) are declared as part of the extension metadata.
- [[concept-change-management]] — approval-level requirements, required document labels, and section edit rules are stored in register metadata, not code.
- [[concept-registry-vs-register]] — the Registry vs Register distinction defines the categories that the metadata extension pattern works within.
