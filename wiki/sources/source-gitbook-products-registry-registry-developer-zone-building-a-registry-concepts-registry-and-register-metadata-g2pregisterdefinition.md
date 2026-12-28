---
title: G2PRegisterDefinition — Registry Metadata Table
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisterdefinition
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisterdefinition.md
related: []
tags:
  - registry
  - metadata
  - data-model
  - register-definition
  - dynamic-class-resolution
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: e77baf2c1f93fb9ca901522443a796a96e28f5d331bec82cdbe6ae66f083b94c
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisterdefinition
---
## Origin

GitBook page from the OpenG2P Registry developer zone, path `products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisterdefinition.md`. The underlying model is defined in [`openg2p_registry_core/models/g2p_register_metadata.py`](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/models/g2p_register_metadata.py).

## Summary

`g2p_register_definitions` is the principal metadata table in the OpenG2P Registry platform. Every dataset managed by the registry — whether a `REGISTER`, `TABLE`, `PROGRAM_REGISTER`, `CORE_TABLE`, or `ACTIVITY` — must have a corresponding row in this table. The table's most architecturally significant field is `register_mnemonic`, from which the platform dynamically derives ORM model class names, history model class names, and domain service class names at runtime. Beyond type and naming, the table also carries configuration for register hierarchy (parent-child via `master_register_id`), UI display ordering, deduplication, completion scoring, outgestion, functional ID generation, and registrant authentication.

## Key claims

- Every dataset in the registry — regardless of type — must have an entry in `g2p_register_definitions`.
- The five valid `register_purpose` values are: `REGISTER`, `TABLE`, `PROGRAM_REGISTER`, `CORE_TABLE`, and `ACTIVITY`.
- `register_mnemonic` is a critical configuration field: the platform derives ORM model (`G2PRegister{Mnemonic}`), history model (`G2PRegisterHistory{Mnemonic}`), and domain service (`G2PRegisterDomainService{Mnemonic}`) class names from it at runtime.
- `master_register_id` encodes a hierarchical parent-child relationship between registers; for example, a primary-subject register points to a group register, and a child table points to the primary-subject register.
- `register_rank` controls UI dropdown ordering — lower numeric rank values surface higher in the list.
- Deduplication is configured per-register via `dedup_is_enabled` and `dedup_threshold_score`; the attributes used for deduplication are defined in the companion `g2p_register_schemas` table.
- `completion_score_required` controls whether section-level completion scores are computed for records in a register.
- `outgest_applicable` determines whether approved changes to the register flow through the outgestion pipeline.
- Registrant authentication is per-register: `requires_registrant_authentication`, `registrant_authentication_validity_days`, and `registrant_re_auth_warning_days_before` control its behaviour.
- `functional_id_generation_required` determines whether the platform auto-generates a functional identifier for records.
- `program_id` and `program_mnemonic` are only applicable when `register_purpose` is `PROGRAM_REGISTER`.
- A reference implementation of the register metadata configuration is available in the Farmer Registry extension, with the SQL initialisation script at [`farmer-extension/src/openg2p_registry_farmer_extension/meta_data/register-metadata/g2p_register_definitions.sql`](https://github.com/OpenG2P/farmer-registry/blob/develop/farmer-extension/src/openg2p_registry_farmer_extension/meta_data/register-metadata/g2p_register_definitions.sql).

## Terminology introduced

- **register_mnemonic** — a short name string for a register that the platform uses to dynamically construct ORM model, history model, and domain service class names.
- **register_purpose** — the classification of a dataset: one of `REGISTER`, `TABLE`, `PROGRAM_REGISTER`, `CORE_TABLE`, or `ACTIVITY`.
- **master_register_id** — foreign-key-style self-referential attribute encoding parent-child hierarchy between register definitions.
- **PROGRAM_REGISTER** — a register type tied to a specific benefit program, identified by `program_id` and `program_mnemonic`.
- **ACTIVITY** — a register purpose type, documented separately in the Activity Register Design page.
- **Dynamic class resolution** — the platform mechanism that constructs Python class names (`G2PRegister{Mnemonic}`, `G2PRegisterHistory{Mnemonic}`, `G2PRegisterDomainService{Mnemonic}`) from the `register_mnemonic` value at runtime to load domain-specific implementations.
- **outgest_applicable** — per-register flag controlling whether approved changes are dispatched through the outgestion pipeline.
- **completion_score_required** — per-register flag controlling whether section completion scores are computed.
- **registrant authentication validity** — time-bound authentication tied to a registrant's interaction with a register, configured per-register.

## Cross-references

- Registry Platform core model: `openg2p_registry_core` (registry-platform repository)
- Companion metadata table: `g2p_register_schemas` (G2PRegisterSchema page, deduplication attribute definitions)
- Outgestion pipeline design (referenced by `outgest_applicable`)
- Activity Register design (referenced as a valid `register_purpose` value)
- Farmer Registry extension — reference implementation (`farmer-registry` repository, `farmer-extension` module)

## Notes for synthesis

- The dynamic class resolution mechanism (`G2PRegister{Mnemonic}`, etc.) is architecturally significant — it means adding a new register type requires not just a database row but also corresponding Python class implementations with the correct naming convention. This non-obvious constraint should be surfaced in any entity page for the Registry Platform.
- The deduplication, completion score, and outgestion flags are all per-register toggles configured in this single table, making `g2p_register_definitions` a broad configuration hub beyond just naming and typing.
- The source documents attributes in a table format but provides no information on which fields are nullable, have defaults, or carry database constraints — the SQL initialisation script in the Farmer Registry repo would be more authoritative for schema details.
- The page cross-links to `g2pregisterschema.md` for deduplication attribute definitions; that sibling page should be ingested to complete the metadata model picture.

## Links in the source

- [OpenG2P Registry Extensions repository](https://github.com/OpenG2P/farmer-registry/tree/develop/farmer-extension)
