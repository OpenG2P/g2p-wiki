---
title: Register Metadata
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-readme
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/README.md
related: []
tags:
  - registry
  - metadata
  - data-model
  - ui
  - configuration
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 7c03355a9d5bf95a8be7b37976b942f59308cc4e93731cec294eab290c190ba0
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/README.md`, part of the OpenG2P Registry developer zone documentation on building a registry.

## Summary

The OpenG2P Registry platform requires registers to be defined not only via ORM models and Pydantic schemas, but also in platform metadata tables. These metadata definitions enable the platform to dynamically discover registers, configure UI rendering, route API requests, and load appropriate service classes and domain models. The primary metadata table is `g2p_register_definitions`. Metadata can be created via database configuration scripts or through the Registry Staff UI Configuration section. Nine metadata tables exist, covering register definitions, schemas, UI sections/tabs, documents, and intake form definitions.

## Key claims

- Register metadata is distinct from ORM models (database storage) and Pydantic schemas (validation/API structures); all three are required.
- The platform uses metadata to dynamically: discover available registers, configure UI rendering, route API requests, and load appropriate service classes and domain models.
- The Registry UI layer uses metadata definitions to dynamically render register interfaces and workflows.
- The primary metadata table is `g2p_register_definitions`.
- Metadata can be seeded via SQL scripts or configured through the Registry Staff UI.
- Nine metadata tables are defined: `G2PRegisterDefinition`, `G2PRegisterSchema`, `G2PRegisterSection`, `G2PRegisterUITab`, `G2PRegisterUITabSection`, `G2PRegistryDocument`, `G2PIntakeFormDefinition`, `G2PIntakeFormUITab`, `G2PIntakeFormUITabSection`.
- `G2PRegisterDefinition` serves as the central catalog holding hierarchy, dedup, and ID flags for a register.
- `G2PRegisterSchema` stores dedup, search result, and filter JSON schemas.
- `G2PRegisterSection` holds section UI schema, verification, and list display configuration.
- `G2PRegisterUITab` and `G2PRegisterUITabSection` define the staff portal tab layout and ordering per register.
- `G2PRegistryDocument` manages registry-level files (templates, assets) in object storage.
- Intake form tables (`G2PIntakeFormDefinition`, `G2PIntakeFormUITab`, `G2PIntakeFormUITabSection`) manage intake form structure separately from staff portal tabs, but reuse `G2PRegisterSection` entries.
- `G2PRegisterSection` is reused by both staff portal tab sections and intake form tab sections.

## Terminology introduced

- **Register metadata** — platform-level definitions stored in metadata tables that govern dynamic discovery, UI rendering, and API routing for a register; distinct from ORM models and Pydantic schemas.
- **`g2p_register_definitions`** — the primary metadata table acting as the register catalog.
- **G2PRegisterDefinition** — the metadata model for a register's catalog entry, hierarchy, dedup, and ID flags.
- **G2PRegisterSchema** — metadata model for dedup, search result, and filter JSON schemas.
- **G2PRegisterSection** — metadata model for a section's UI schema, verification, and list display; reused across staff portal and intake form contexts.
- **G2PRegisterUITab / G2PRegisterUITabSection** — metadata models defining tab layout and section ordering in the staff portal.
- **G2PIntakeFormDefinition / G2PIntakeFormUITab / G2PIntakeFormUITabSection** — metadata models for intake form structure and tab ordering.
- **G2PRegistryDocument** — metadata model for registry-level files stored in object storage.

## Cross-references

- ORM models (database storage layer for registry registers)
- Pydantic schemas (validation and API data structure layer)
- Registry Staff UI (Configuration section for creating register metadata)
- Object storage (used for registry-level document files)
- SQL seed files (`g2p_register_definitions.sql`, `g2p_register_schemas.sql`, `g2p_register_sections.sql`, `g2p_register_ui_tabs.sql`, `g2p_register_ui_tab_sections.sql`, `g2p_registry_documents.sql`, `g2p_intake_form_definitions.sql`, `g2p_intake_form_ui_tabs.sql`, `g2p_intake_form_ui_tab_sections.sql`)

## Notes for synthesis

- The relationship diagram (Mermaid ERD) shows `G2PRegisterSection` being reused by both `G2PRegisterUITabSection` (staff portal) and `G2PIntakeFormUITabSection` (intake forms), which is an important design pattern worth capturing in entity pages.
- This README is an index page; each metadata table has its own child page (e.g., `g2pregisterdefinition.md`, `g2pregisterschema.md`, etc.) which likely contains the detailed field definitions — synthesis should read those pages for column-level detail.
- The three-layer approach (ORM models + Pydantic schemas + metadata tables) is a non-obvious architectural pattern that warrants explanation in the registry entity page under Rationale.
- The dynamic nature of register discovery and UI rendering via metadata (rather than code) is a significant design choice worth highlighting in concept or entity pages.
