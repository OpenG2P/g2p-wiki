---
title: G2PRegisterSchema — JSON schemas for register datasets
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
  - g2p-register-schema
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 1a1fe8babda90f6592ef32eb0a9d52c802721393fd0d603e97a37d8ba3d7a6c2
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisterschema
---
## Origin

GitBook documentation page under the OpenG2P Registry product developer zone, covering the `G2PRegisterSchema` metadata table used for JSON-based register configuration. Source at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisterschema.md`.

## Summary

`G2PRegisterSchema` is a metadata table in the OpenG2P registry platform that stores JSON-based configuration schemas for individual registers. It enables the platform to dynamically configure deduplication logic, search result display, and UI filtering behaviour on a per-register basis without requiring code changes. Each record is linked to a register definition via `register_id` and carries three JSON fields: one controlling which attributes are used for duplicate detection, one controlling which attributes appear in search results (capped at eight), and one controlling which attributes are available as filter options. The feature applies to datasets classified as `REGISTER` or `PROGRAM_REGISTER`.

## Key claims

- `G2PRegisterSchema` stores JSON-based configuration schemas in a metadata table, not in application code, enabling dynamic UI and search behaviour per register.
- The table has four attributes: `register_id` (FK to `g2p_register_definitions.register_id`), `deduplicate_schema`, `search_result_schema`, and `filter_schema`.
- `search_result_schema` controls which attributes are shown on the Search Results page, with a limit of up to eight attributes per result.
- `filter_schema` controls which attributes appear as filter options on the register list page.
- UI behaviour driven by these schemas applies only to datasets classified as `REGISTER` or `PROGRAM_REGISTER`.
- The model source file is [`openg2p-registry-core/src/openg2p_registry_core/models/g2p_register_schema.py`](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/models/g2p_register_schema.py) in the `registry-platform` repo.
- A reference SQL implementation exists in the Farmer Extension repository at [`farmer-extension/src/openg2p_registry_farmer_extension/meta_data/register-metadata/g2p_register_schemas.sql`](https://github.com/OpenG2P/farmer-registry/blob/develop/farmer-extension/src/openg2p_registry_farmer_extension/meta_data/register-metadata/g2p_register_schemas.sql).

## Terminology introduced

- **G2PRegisterSchema** — the metadata table (and corresponding ORM model) that holds JSON schema configurations for a register's deduplication, search, and filter behaviour.
- **deduplicate_schema** — JSON attribute within `G2PRegisterSchema` defining which attributes are used by the deduplication algorithm.
- **search_result_schema** — JSON attribute defining which attributes are displayed in search results (maximum eight).
- **filter_schema** — JSON attribute defining which attributes are available as filter options on the register list page.
- **REGISTER** / **PROGRAM_REGISTER** — dataset classification types to which the UI schema behaviour applies.

## Cross-references

- `G2PRegisterDefinition` — the related metadata table referenced by `register_id` FK in `G2PRegisterSchema`.
- `g2p_register_definitions` — database table providing the register definition that `G2PRegisterSchema` rows link to.
- Farmer Registry (farmer-extension repository) — provides a reference SQL implementation of `G2PRegisterSchema`.
- `openg2p-registry-core` module — houses the ORM model for `G2PRegisterSchema`.

## Notes for synthesis

- The document distinguishes three separate concerns (deduplication logic, search result display, filter options) all managed through a single metadata row per register — worth surfacing in any entity page on the registry platform's configuration model.
- The eight-attribute cap on `search_result_schema` is a concrete UI constraint that may affect implementers; it should be noted in any entity or concept page covering registry search.
- The document does not explain the JSON structure or schema format for the three JSON fields; synthesis passes may need to consult the reference SQL or model source for details.
- The relationship to ORM models and Pydantic schemas is explicitly contrasted — `G2PRegisterSchema` is positioned as a third layer for dynamic runtime configuration, complementing the other two.
