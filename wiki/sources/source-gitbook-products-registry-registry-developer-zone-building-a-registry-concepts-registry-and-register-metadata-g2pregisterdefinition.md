---
title: G2PRegisterDefinition — Register Metadata Table
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisterdefinition
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisterdefinition.md
related:
  - entity-farmer-registry
tags:
  - registry
  - gen2
  - metadata
  - data-model
  - deduplication
  - dynamic-dispatch
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 2047ac0213586025250e44fb43739294b641a494ab07fdf5c576e5716e875139
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisterdefinition
---
## Origin

GitBook page under Products › Registry › Developer Zone › Building a Registry › Concepts › Registry and Register Metadata, documenting the `g2p_register_definitions` table in `openg2p-registry-gen2-core`.

## Summary

`g2p_register_definitions` is the principal metadata table for all register types in the OpenG2P Registry Gen2 platform. Every dataset — whether a `REGISTER`, `TABLE`, `PROGRAM_REGISTER`, or `CORE_TABLE` — must have a row in this table. The `register_mnemonic` field is architecturally critical: the platform uses it to dynamically resolve ORM model classes, history model classes, and domain service classes at runtime (e.g., mnemonic `PrimarySubject` → `G2PRegisterPrimarySubject`, `G2PRegisterHistoryPrimarySubject`, `G2PRegisterDomainServicePrimarySubject`). The table also carries configuration for register hierarchy (parent-child via `master_register_id`), UI display ordering, functional ID generation, deduplication (enabled/disabled plus threshold score), completion scoring, and registrant authentication validity. A reference SQL initialisation script is provided in the Farmer Registry extension.

## Key claims

- Every dataset in the registry must have a corresponding `g2p_register_definition` row; there is no unregistered dataset concept.
- `register_mnemonic` drives dynamic class resolution: ORM model, history model, and domain service class names are all derived from it at runtime.
- Four register purposes exist: `REGISTER`, `TABLE`, `PROGRAM_REGISTER`, `CORE_TABLE`.
- `master_register_id` encodes a parent-child hierarchy among registers and tables (e.g., group register → primary subject register → child table).
- `register_rank` controls UI dropdown ordering; lower numeric value = higher position.
- Deduplication is opt-in per register (`dedup_is_enabled`) and uses a configurable threshold score; deduplication attributes are defined separately in `g2p_register_schemas`.
- Functional ID generation is opt-in per register (`functional_id_generation_required`).
- Completion score computation is opt-in per register (`completion_score_required`).
- Registrant authentication is opt-in per register, with configurable validity days and re-auth warning lead time.
- `PROGRAM_REGISTER` purpose adds two extra fields: `program_id` and `program_mnemonic` linking the register to a benefit program.
- A reference SQL script for the Farmer Registry's `g2p_register_definition` initialisation lives in the `openg2p-registry-gen2-extensions` repo under the farmer extension.

## Terminology introduced

- **register_mnemonic** — short identifier that the platform uses to dynamically derive class names for ORM model, history model, and domain service.
- **REGISTER** — a top-level dataset type in the registry.
- **TABLE** — a subordinate dataset type (child of a register) in the registry.
- **PROGRAM_REGISTER** — a dataset type linked to a specific benefit program.
- **CORE_TABLE** — a platform-defined core dataset type.
- **master_register_id** — foreign-key-style attribute that encodes the parent register in the hierarchy.
- **completion score** — a per-record metric indicating how fully a register entry's sections have been filled in.
- **functional ID** — a platform-generated identifier for records in a register (distinct from the internal PK).
- **registrant authentication** — the requirement for a registrant to authenticate before interacting with their records; validity is time-bounded.

## Cross-references

- `g2p_register_schemas` table (sibling page `g2pregisterschema.md`) — stores deduplication attribute definitions as JSON.
- `openg2p-registry-gen2-core` repository — contains the Python ORM model at `openg2p_registry_core/models/g2p_register_metadata.py`.
- `openg2p-registry-gen2-extensions` repository — Farmer Registry extension provides a reference SQL initialisation script for this table.
- OpenG2P Registry Gen2 platform (dynamic class resolution mechanism).
- Benefit programs (referenced via `program_id` / `program_mnemonic` on `PROGRAM_REGISTER` rows).

## Notes for synthesis

- The dynamic class resolution pattern (mnemonic → class name) is a non-obvious architectural invariant that entity pages for `openg2p-registry-gen2-core` should capture explicitly — it is not visible from the schema alone.
- The source does not explain how class resolution fails when a mnemonic has no registered implementation (error handling is undocumented here).
- The relationship between `g2p_register_definitions` and `g2p_register_schemas` (dedup attributes) is stated but the join mechanism is not described; the `g2pregisterschema.md` sibling page should be cross-checked.
- Registrant authentication validity and re-auth warning are defined at the register level, not per-record — this is a design decision worth surfacing in the entity rationale.
