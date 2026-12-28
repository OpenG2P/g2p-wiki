---
title: Base Models — OpenG2P Registry Developer Zone
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-base-models
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/base-models.md
related: []
tags:
  - registry
  - orm
  - pydantic
  - data-model
  - developer
  - base-models
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 7e19fae0963bdfd280efe9b37b9d7a4f493c122a2f7c93ba104949eac8bdfa05
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/concepts/base-models
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/base-models.md`, part of the OpenG2P Registry developer zone under "Building a Registry / Concepts".

## Summary

This page documents the base ORM models and Pydantic schemas provided by the OpenG2P Registry platform for implementers defining domain objects. All domain models in a registry must extend one of three primary base models — `G2PRegister`, `G2PTable`, or `G2PProgramRegister` — which supply core attributes for identity management, record linking, and workflow processing. The platform additionally provides convenience models (`G2PPerson`, `G2PGeo`) for common domain patterns, a version-history mechanism using parallel history models for auditability, and a matching set of base Pydantic schemas for validation, serialization, and API handling. The reference implementation for domain-specific extension is the Farmer Registry.

## Key claims

- All domain models within a registry **must** extend one of the three primary base models: `G2PRegister`, `G2PTable`, or `G2PProgramRegister`.
- `G2PRegister` provides four core attributes: `internal_record_id` (UUID, internal primary key), `functional_record_id` (externally visible ID, default allocated by MOSIP ID Generator), `link_internal_record_id` (links a record to a record in another register, e.g., individual → household), and `link_foundational_id` (links a register record to a foundational identity system when the registry does not maintain its own individual register).
- `G2PRegister` also provides `record_name` (human-readable name, customisable via extension of `g2p_register_domain_service`) and `search_text` (indexed with PostgreSQL `pg_trgm` for partial, fuzzy, and typo-tolerant text search; also customisable).
- `G2PPerson` is a convenience model for registers representing individual persons (e.g., Farmer, Disability, Individual registers).
- `G2PGeo` stores only the lowest-level administrative geo identifier on the record; the platform derives and stores the full hierarchy as JSON in `geo_code_hierarchy_json`.
- Version history is handled by dedicated history models (`G2PRegisterHistory`, `G2PTableHistory`, `G2PGeoHistory`, `G2PPersonHistory`) that store prior versions whenever a record is modified, enabling audit trails, traceability, rollback, and compliance.
- Base Pydantic schemas parallel the ORM hierarchy: `G2PRegisterBaseSchema`, `G2PTableBaseSchema`, `G2PProgramRegisterBaseSchema`, `G2PPersonSchema`, `G2PGeoSchema`, and corresponding `*HistorySchema` variants.
- Domain implementations must extend the appropriate base schemas; the Farmer Registry is the canonical reference implementation.
- Customisation of `record_name` and `search_text` population is done by extending `g2p_register_domain_service`; a reference implementation is in the `farmer-registry` repo.

## Terminology introduced

- **G2PRegister** — primary base ORM model for register datasets; carries identity, linking, and search attributes.
- **G2PTable** — base ORM model for table datasets (non-register domain objects).
- **G2PProgramRegister** — base ORM model for program-linked register datasets.
- **G2PPerson** — convenience ORM model for registers representing individual persons.
- **G2PGeo** — convenience ORM model for registers requiring geographical/address information; stores lowest-level geo ID and auto-derives hierarchy.
- **internal_record_id** — UUID-based internal primary key of a registry record.
- **functional_record_id** — externally visible numeric identifier, allocated by default via MOSIP ID Generator.
- **link_internal_record_id** — attribute used to link a record in one register to a record in another register.
- **link_foundational_id** — attribute used to link a registry record to a foundational identity system external to the registry.
- **record_name** — human-readable name of a record, populated via customisable domain service logic.
- **search_text** — `pg_trgm`-indexed column enabling partial, fuzzy, and typo-tolerant text search across registry records.
- **geo_lowest_level_value_id** — field on `G2PGeo` storing only the lowest administrative unit ID.
- **geo_code_hierarchy_json** — field on `G2PGeo` storing the full derived administrative hierarchy as JSON.
- **g2p_register_domain_service** — service class to extend for customising `record_name` and `search_text` population.
- **G2PRegisterHistory / G2PTableHistory / G2PGeoHistory / G2PPersonHistory** — history ORM models storing prior versions of records for audit and traceability.
- **G2PRegisterBaseSchema** / **G2PTableBaseSchema** / **G2PProgramRegisterBaseSchema** / **G2PPersonSchema** / **G2PGeoSchema** — base Pydantic schemas for validation, serialization, and API handling.

## Cross-references

- OpenG2P Registry platform (`registry-platform` repository, `openg2p-registry-core` package)
- MOSIP ID Generator — used by default to allocate `functional_record_id` values
- Farmer Registry (`farmer-registry` repository) — canonical reference implementation for domain-specific ORM and schema extension
- Household Register and Individual Register — used as examples for `link_internal_record_id` (individual → household)
- Vehicle Registry — used as example for `link_foundational_id` (vehicle → owner via foundational identity system)
- PostgreSQL `pg_trgm` extension — underpins the `search_text` indexing strategy

## Notes for synthesis

- The distinction between `link_internal_record_id` (cross-register linking within the platform) and `link_foundational_id` (linking to an external foundational identity system) is a design choice worth surfacing in any entity page on the Registry data model — these two attributes encode two fundamentally different identity relationship patterns.
- `G2PTable` and `G2PProgramRegister` are listed as primary base models but are not described in detail in this source; their core attributes are not documented here. A synthesis pass building an entity page should seek additional sources for those two models.
- The version history mechanism separates operational tables from history tables explicitly for query performance — worth noting in any rationale section of a Registry entity page.
- The source links directly to GitHub source files (`registry-platform` and `farmer-registry` repos); those repos should be ingested for deeper structural understanding of the base model implementations.

## Links in the source

- [g2p_register_domain_service](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/services/g2p_register_domain_service.py)
- [g2p_register_domain_service_farmer](https://github.com/OpenG2P/farmer-registry/blob/develop/farmer-extension/src/openg2p_registry_farmer_extension/register_domain/services/g2p_register_domain_service_farmer.py)
- [G2PRegisterBaseSchema](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/schemas/g2p_register.py)
- [G2PRegisterHistorySchema](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/schemas/g2p_register_history.py)
- [Farmer Registry reference implementation](https://github.com/OpenG2P/farmer-registry/tree/develop/farmer-extension/src/openg2p_registry_farmer_extension/register_domain/schemas)
