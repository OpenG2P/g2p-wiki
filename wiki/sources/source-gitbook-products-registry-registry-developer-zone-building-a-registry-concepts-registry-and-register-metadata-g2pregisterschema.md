---
title: G2PRegisterSchema — JSON Schemas for Register Datasets
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisterschema
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisterschema.md
related: []
tags:
  - registry
  - metadata
  - schema
  - deduplication
  - search
  - filtering
  - json
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 05c290d723d748efdbbc9135e93582caaaabac5af6479ef3b26377c0a206d7d8
source_urls:
  - https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisterschema
---
## Origin

GitBook page under Products > Registry > Developer Zone > Building a Registry > Concepts > Registry and Register Metadata, documenting the `G2PRegisterSchema` metadata table in the `openg2p-registry-core` module.

## Summary

`G2PRegisterSchema` is a metadata table in the OpenG2P Registry platform that stores JSON-based configuration schemas governing deduplication, search result display, and UI filtering behaviour for each register. Unlike ORM models (which define data structure) or Pydantic schemas (which define validation), this table enables dynamic runtime configuration of UI and search functionality without code changes. Each register can have one associated schema record containing three JSON blobs: one for deduplication attributes, one for search result columns (capped at eight), and one for filter panel options. This mechanism applies specifically to registers classified as `REGISTER` or `PROGRAM_REGISTER`. A reference SQL implementation exists in the Farmer Extension repository.

## Key claims

- `G2PRegisterSchema` is a metadata table, distinct from ORM data models and Pydantic validation schemas.
- It stores three JSON configuration fields per register: `deduplicate_schema`, `search_result_schema`, and `filter_schema`.
- `register_id` is a foreign key referencing `g2p_register_definitions.register_id`.
- `search_result_schema` controls which attributes appear in the Search Results page, with a limit of eight attributes per result.
- `filter_schema` controls which attributes appear as filter options on the register list page.
- The schema applies to datasets classified as `REGISTER` or `PROGRAM_REGISTER`.
- Changing UI and search behaviour does not require application code changes — it is driven by updating these JSON schemas.
- A reference SQL implementation is available in the Farmer Extension repository ([`openg2p_registry_farmer_extension/db_scripts/register-metadata/g2p_register_schemas.sql`](https://github.com/OpenG2P/farmer-registry/blob/develop/farmer-extension/src/openg2p_registry_farmer_extension/db_scripts/register-metadata/g2p_register_schemas.sql)).

## Terminology introduced

- **G2PRegisterSchema** — the metadata table holding JSON configuration schemas per register.
- **deduplicate_schema** — JSON blob defining which attributes the deduplication algorithm uses to detect potential duplicate records.
- **search_result_schema** — JSON blob defining attributes shown in the Search Results page (max eight per result).
- **filter_schema** — JSON blob defining attributes available in the register list filter panel.
- **REGISTER** / **PROGRAM_REGISTER** — dataset classification types to which this schema mechanism applies.

## Cross-references

- `G2PRegisterDefinition` — parent metadata table referenced by `register_id`; governs register definitions.
- `openg2p-registry-core` — the core module containing the `G2PRegisterSchema` ORM model.
- Farmer Extension (`openg2p_registry_farmer_extension`) — provides the reference SQL implementation of register schemas.
- Registry Platform (`registry-platform` repository) — houses the source model file.

## Notes for synthesis

- The eight-attribute cap on `search_result_schema` is a notable UI constraint worth surfacing in any entity page covering the registry search surface.
- The source does not describe the JSON structure or schema format of the three blobs — future synthesis may need to examine the Farmer Extension SQL or the model source to characterise what valid JSON looks like for each field.
- The relationship between `G2PRegisterSchema` and `G2PRegisterDefinition` is one-to-one per register; this should be confirmed against the ORM model source.

## Links in the source

- [G2PRegisterSchema](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/models/g2p_register_schema.py)
