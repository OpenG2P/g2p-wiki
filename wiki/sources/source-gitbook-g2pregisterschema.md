---
title: "G2PRegisterSchema — JSON configuration schemas for register metadata"
type: source
slug: source-gitbook-g2pregisterschema
sources:
  - gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisterschema.md
related: []
tags:
  - registry
  - metadata
  - schema
  - deduplication
  - search
  - filtering
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisterschema.md`, part of the OpenG2P Registry developer zone documentation on building a registry.

## Summary

`G2PRegisterSchema` is a database metadata table in the `openg2p-registry-gen2-core` module that stores JSON-based configuration schemas controlling deduplication, search-result display, and UI filter behaviour for each register. Unlike ORM models (which define data structure) or Pydantic schemas (which define validation), this table enables runtime configuration of UI and search functionality without frontend or application code changes. Each row in the table is linked to a specific register via `register_id` and carries three JSON columns: `deduplicate_schema`, `search_result_schema`, and `filter_schema`. This mechanism applies only to datasets classified as `REGISTER` or `PROGRAM_REGISTER`. A reference SQL implementation is provided in the Farmer Extension repository.

## Key claims

- `G2PRegisterSchema` is a metadata table, not an ORM model; its purpose is dynamic behavioural configuration rather than data structure definition.
- The table is defined in `openg2p_registry_core/models/g2p_register_schema.py` within the `openg2p-registry-gen2-core` repo.
- `register_id` links each schema row to a register defined in the `g2p_register_definition` table.
- `deduplicate_schema` (JSON) specifies which attributes the platform's deduplication algorithm uses to detect duplicate records.
- `search_result_schema` (JSON) controls which attributes appear in the Registry Staff UI Search Results page; the UI displays up to eight attributes per result, with full detail available in a record's detailed view.
- `filter_schema` (JSON) determines which attributes are rendered as filter options on the register list page.
- Schema-driven UI customisation is restricted to dataset types `REGISTER` and `PROGRAM_REGISTER`.
- A reference SQL implementation exists in the Farmer Extension repo at `openg2p-registry-farmer-extension/src/openg2p_registry_farmer_extension/db_scripts/register-metadata/g2p_register_schemas.sql`.

## Terminology introduced

- **G2PRegisterSchema** — the metadata table storing JSON configuration schemas per register.
- **deduplicate_schema** — JSON column defining attributes used by the deduplication algorithm.
- **search_result_schema** — JSON column defining attributes shown in the Search Results List (capped at eight visible attributes).
- **filter_schema** — JSON column defining attributes rendered in the UI filter panel.
- **REGISTER** — a dataset classification type to which G2PRegisterSchema applies.
- **PROGRAM_REGISTER** — a dataset classification type to which G2PRegisterSchema applies.
- **g2p_register_definition** — the table that defines registers; referenced by `register_id` in G2PRegisterSchema.

## Cross-references

- `openg2p-registry-gen2-core` — the module that defines the G2PRegisterSchema model.
- `openg2p-registry-gen2-extensions` / Farmer Extension — provides the reference SQL implementation of G2PRegisterSchema.
- Registry Staff UI — the frontend that reads these schemas to dynamically render search results and filter panels.
- Deduplication algorithm — consumes `deduplicate_schema` to identify potential duplicate records.
- `g2p_register_definition` table — the parent table whose `register_id` is referenced by G2PRegisterSchema rows.

## Notes for synthesis

- The eight-attribute cap for `search_result_schema` is stated as a UI constraint but the source does not clarify whether it is enforced at the database, API, or frontend layer.
- The source references two GitHub URLs (model file and reference SQL) but does not specify a commit SHA, so pinning may be needed during entity-page synthesis.
- The relationship between `G2PRegisterSchema` and `G2PRegisterDefinition` (and any other register-metadata tables) should be mapped when synthesising the broader registry metadata entity page.
- No mention of whether `G2PRegisterSchema` supports versioning or change history for schema configurations.
