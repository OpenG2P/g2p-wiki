---
title: Register Metadata — Registry Developer Zone
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-readme
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/README.md
related:
  - entity-registry-platform
tags:
  - registry
  - metadata
  - platform
  - developer-zone
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: e30fd95e3a39c4098dde25ec0a1e8cf2877cadab8537f6c228c9b4111c1588c9
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata
---
## Origin

GitBook page at `products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/README.md` in the OpenG2P documentation repository.

## Summary

The OpenG2P Registry platform requires registers to be defined not only as ORM models and Pydantic schemas but also in dedicated platform metadata tables. These metadata tables allow the platform to dynamically discover available registers, configure UI rendering, route API requests, and load appropriate service classes and domain models at runtime. The primary metadata table is `g2p_register_definition`, which anchors a star-shaped relationship graph of eight further tables covering schemas, UI sections, tabs, tab-section ordering, intake form definitions, and registry-level documents. Metadata can be seeded via SQL scripts or managed interactively through the Configuration section of the Registry Staff UI.

## Key claims

- Register metadata is a third, separate layer from ORM models and Pydantic schemas — without it the platform cannot discover or render a register.
- The primary metadata table is `g2p_register_definition`; all other metadata tables have a foreign-key relationship back to it.
- Metadata drives dynamic behaviour: register discovery, UI rendering, API routing, and service/domain-model loading all depend on these table entries.
- There are nine distinct metadata tables, each with a corresponding SQL seed file: `g2p_register_definitions.sql`, `g2p_register_schemas.sql`, `g2p_register_sections.sql`, `g2p_register_ui_tabs.sql`, `g2p_register_ui_tab_sections.sql`, `g2p_registry_documents.sql`, `g2p_intake_form_definitions.sql`, `g2p_intake_form_ui_tabs.sql`, `g2p_intake_form_ui_tab_sections.sql`.
- `G2PRegisterSection` is reused by both the staff portal tab layout (via `G2PRegisterUITabSection`) and intake form tab layout (via `G2PIntakeFormUITabSection`).
- The Registry Staff UI Configuration section can create or modify metadata records, as an alternative to direct database seeding.

## Terminology introduced

- **Register metadata** — the platform-level table entries (distinct from ORM and Pydantic layers) that make a register discoverable and operable by the OpenG2P Registry platform.
- **`g2p_register_definition`** — the primary metadata table; the root anchor of the register metadata graph.
- **SQL seed file** — a `.sql` file used to bootstrap a metadata table with initial register configuration data.
- **`G2PRegisterSection`** — a reusable UI section definition shared across staff portal tabs and intake form tabs.
- **Intake form** — a data-collection form distinct from the staff portal view, configured via `G2PIntakeFormDefinition` and its associated tab/section tables.

## Cross-references

- OpenG2P Registry platform (Gen2 / Staff Portal)
- Registry Staff UI — Configuration section
- `G2PRegisterDefinition`, `G2PRegisterSchema`, `G2PRegisterSection`, `G2PRegisterUITab`, `G2PRegisterUITabSection`, `G2PRegistryDocument`, `G2PIntakeFormDefinition`, `G2PIntakeFormUITab`, `G2PIntakeFormUITabSection`

## Notes for synthesis

- The source lists nine metadata tables but provides detail only in linked sub-pages (e.g., `g2pregisterdefinition.md`, `g2pregisterschema.md`); synthesis of the full metadata model should pull those child pages to capture field-level meaning.
- The ER diagram shows `G2PRegisterSection` is shared between staff portal and intake form tab layouts — this reuse pattern is architecturally significant and worth capturing in an entity page for the registry core.
- No mention of versioning or migration strategy for metadata tables; this is a gap worth flagging if the platform supports upgrades to existing registers.
