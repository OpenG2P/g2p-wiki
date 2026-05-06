---
title: G2PRegisterSchema — JSON Configuration Schemas for Registers
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisterschema
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisterschema.md
related:
  - entity-openg2p-registry-gen2-core
tags:
  - registry
  - gen2
  - metadata
  - json-schema
  - deduplication
  - search
  - ui
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 8bb0062186994c38a4f00164b3b14b07fe53df8d7b1254e8ad6460af0815caa5
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisterschema
---
## Origin

GitBook page at `products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisterschema.md`, documenting the `G2PRegisterSchema` metadata table in the OpenG2P Registry Gen2 platform.

## Summary

`G2PRegisterSchema` is a metadata table in the OpenG2P Registry Gen2 core that stores JSON-based configuration schemas for individual registers. It is separate from ORM models and Pydantic validation schemas; its purpose is to allow dynamic configuration of UI behavior and search functionality without code changes. Each row links to a register (via `register_id`) and carries three JSON columns: `deduplicate_schema` (attributes used by the deduplication algorithm), `search_result_schema` (attributes shown in the Search Results page, capped at eight), and `filter_schema` (attributes rendered as filter options in the register list UI). This configuration applies only to datasets classified as `REGISTER` or `PROGRAM_REGISTER`. A reference implementation is provided in the Farmer Extension repository.

## Key claims

- `G2PRegisterSchema` is a database metadata table — not a Pydantic schema — that stores JSON configuration controlling deduplication, search results display, and UI filter panels per register.
- The table has four columns: `register_id` (FK to `g2p_register_definition`), `deduplicate_schema` (JSON), `search_result_schema` (JSON), and `filter_schema` (JSON).
- The `search_result_schema` drives the Search Results List in the Registry Staff UI; the UI displays up to eight attributes per result entry, with all attributes visible in the detailed record view.
- The `filter_schema` drives the dynamically rendered filter panel on the register list page.
- This configuration applies only to datasets of type `REGISTER` or `PROGRAM_REGISTER`; other dataset types are not affected.
- Implementation teams can customise search and filter UI behavior by updating this metadata without modifying frontend code.
- The canonical model is defined in `openg2p-registry-core` at `openg2p_registry_core/models/g2p_register_schema.py`.
- A reference SQL implementation is available in the Farmer Extension repository at `openg2p_registry_farmer_extension/db_scripts/register-metadata/g2p_register_schemas.sql`.

## Terminology introduced

- **G2PRegisterSchema** — the metadata table (and corresponding ORM model) that holds JSON configuration schemas for a register's deduplication, search, and filter behaviour.
- **deduplicate_schema** — JSON column specifying which register attributes feed the platform's deduplication algorithm.
- **search_result_schema** — JSON column specifying which attributes appear in the Registry Staff UI Search Results List (max eight).
- **filter_schema** — JSON column specifying which attributes appear as filter options on the register list page.
- **REGISTER** / **PROGRAM_REGISTER** — dataset classification types to which `G2PRegisterSchema` configuration applies.

## Cross-references

- `g2p_register_definition` table (referenced by `register_id` FK)
- Registry Gen2 Core module (`openg2p-registry-gen2-core` / `openg2p-registry-core`)
- Farmer Extension repository (`openg2p-registry-gen2-extensions` / `openg2p-registry-farmer-extension`)
- Registry Staff UI (search results and filter panel rendering)
- Platform deduplication algorithm

## Notes for synthesis

- The source does not describe the JSON structure (fields, types) of the three schema columns — only what they control. Entity pages covering Gen2 Core should note this gap.
- The eight-attribute cap on `search_result_schema` is asserted without an explanation of what happens when more than eight are defined; synthesis should flag this as potentially needing clarification.
- The source mentions that all attributes become visible in the "detailed view" but does not describe how that view is configured or whether it is also schema-driven.
