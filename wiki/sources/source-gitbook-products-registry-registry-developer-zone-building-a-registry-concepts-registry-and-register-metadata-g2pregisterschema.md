---
title: G2PRegisterSchema — JSON Configuration Schemas for Registers
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisterschema
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisterschema.md
related:
  - entity-openg2p-staff-portal-ui
tags:
  - registry
  - metadata
  - schema
  - deduplication
  - search
  - filtering
  - gen2
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: c44717d06454d5c0c3acb86b766daca4e4eac54b895b657f501890f8fc5baa1f
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisterschema
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisterschema.md`, documenting the `G2PRegisterSchema` metadata table in the OpenG2P Registry Gen2 core module.

## Summary

`G2PRegisterSchema` is a metadata table in the Registry Gen2 platform that stores JSON-based configuration schemas governing deduplication, search result display, and UI filtering behaviour for each register. It is distinct from ORM models (which define data structure) and Pydantic schemas (which define validation/API contracts) — its purpose is to allow dynamic per-register configuration of UI and search functionality without code changes. Each row is associated with a register via `register_id` (FK to `g2p_register_definitions`) and carries three JSON fields: `deduplicate_schema`, `search_result_schema`, and `filter_schema`. The UI behaviour driven by this table applies specifically to registers classified as `REGISTER` or `PROGRAM_REGISTER`. A reference implementation is available in the Farmer Extension repository.

## Key claims

- `G2PRegisterSchema` is a metadata table (not an ORM model or Pydantic schema) that stores JSON configuration for per-register behaviour.
- It controls three concerns: duplicate detection attribute selection, search result attribute display (up to eight attributes), and filter panel attribute availability.
- `register_id` is a foreign key reference to `g2p_register_definitions.register_id`.
- The table enables dynamic configuration of UI and search behaviour without application code changes.
- `search_result_schema` and `filter_schema` drive UI rendering on the search results page and filter panel respectively.
- UI behaviour applies only to registers classified as `REGISTER` or `PROGRAM_REGISTER`.
- A reference SQL implementation exists in the Farmer Extension (`openg2p-registry-farmer-extension`) repository under `db_scripts/register-metadata/g2p_register_schemas.sql`.

## Terminology introduced

- **G2PRegisterSchema** — the metadata table holding JSON configuration schemas per register.
- **deduplicate_schema** — JSON field defining which attributes are used by the deduplication algorithm for duplicate detection.
- **search_result_schema** — JSON field defining which attributes appear in the search results list (max eight).
- **filter_schema** — JSON field defining which attributes are available as filter options on the register list page.
- **REGISTER** / **PROGRAM_REGISTER** — register classification values that activate the UI behaviour driven by this schema table.

## Cross-references

- G2PRegisterDefinition metadata table (`g2p_register_definitions`) — parent table referenced by `register_id`
- openg2p-registry-gen2-core (`openg2p_registry_core`) — Python module where the model is defined
- openg2p-registry-gen2-extensions / Farmer Extension — provides a reference SQL implementation
- Registry Gen2 staff portal UI — consumer of `search_result_schema` and `filter_schema` for rendering search and filter panels

## Notes for synthesis

- The source explicitly distinguishes this table from ORM models and Pydantic schemas, which is a non-obvious design point worth capturing in entity pages for the core and extensions modules.
- The eight-attribute cap on `search_result_schema` is a concrete UI constraint worth preserving in any entity page describing the search surface.
- The source does not describe the JSON structure of the schema fields themselves (what keys or format the JSON uses) — this is a gap for entity synthesis.
