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
  - entity-openg2p-registry-gen2-core
tags:
  - registry
  - metadata
  - data-model
  - gen2
  - deduplication
  - dynamic-class-resolution
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: dbe0dfb301aefa1dc4fb85254680a976e861ae86835fdc46e7e3b71ec82f34eb
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisterdefinition
---
## Origin

GitBook page at `products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisterdefinition.md`, documenting the `g2p_register_definitions` table in the `openg2p-registry-gen2-core` repository.

## Summary

The `g2p_register_definitions` table is the principal metadata store for all register types in the OpenG2P Registry Gen2 platform. Every dataset — whether typed as `REGISTER`, `TABLE`, or `PROGRAM_REGISTER` — must have a row in this table. The `register_mnemonic` field is a critical configuration value: the platform uses it to dynamically derive ORM model class names, history model class names, and service class names at runtime (e.g., mnemonic `Farmer` resolves to `G2PRegisterFarmer`, `G2PRegisterHistoryFarmer`, `G2PRegisterServiceFarmer`). The table also encodes hierarchical parent-child relationships between registers via `master_register_id`, UI display order via `register_rank` and `register_icon`, and optional deduplication settings including an enable flag and threshold score. For `PROGRAM_REGISTER` types, additional fields link the register to a benefit program in the PBMS via `program_id` and `program_mnemonic`.

## Key claims

- `g2p_register_definitions` is the single source of truth for all register metadata; every dataset in the registry must have an entry here.
- The `register_mnemonic` field drives dynamic class resolution: ORM model, history model, and service class names are all derived from it at runtime.
- The `register_purpose` field classifies each entry as one of three types: `REGISTER`, `TABLE`, or `PROGRAM_REGISTER`.
- `master_register_id` encodes a hierarchy; e.g., Individual Register is a child of Household Register, and Subscriptions Table is a child of Individual Register.
- Deduplication is configurable per register via `dedup_is_enabled` and `dedup_threshold_score`; the specific dedup attributes are stored separately in `g2p_register_schemas`.
- Deduplication runs during change request processing, comparing newly submitted records against existing ones.
- `PROGRAM_REGISTER` type entries have additional fields (`program_id`, `program_mnemonic`) linking them to the Program and Benefit Management System (PBMS).
- A reference SQL initialisation script for the Farmer Registry extension is available in the `openg2p-registry-gen2-extensions` repository.

## Terminology introduced

- **register_mnemonic** — short name for a register; drives dynamic class resolution across ORM, history, and service layers.
- **REGISTER** — a top-level or standalone dataset type in the registry.
- **TABLE** — a sub-dataset type, typically subordinate to a REGISTER in the hierarchy.
- **PROGRAM_REGISTER** — a register type linked to a specific benefit program in PBMS.
- **master_register_id** — foreign-key-style attribute encoding parent-child hierarchy between register definitions.
- **dedup_threshold_score** — numeric threshold used by the deduplication algorithm to classify potential duplicate records.
- **g2p_register_schemas** — companion table that stores the JSON configuration of attributes used for deduplication.

## Cross-references

- `openg2p-registry-gen2-core` — repository containing the `g2p_register_definitions` model (`openg2p_registry_core/models/g2p_register_metadata.py`).
- `openg2p-registry-gen2-extensions` — repository containing the Farmer Registry reference implementation and SQL initialisation scripts.
- Program and Benefit Management System (PBMS) — linked via `program_id` and `program_mnemonic` for `PROGRAM_REGISTER` entries.
- `g2p_register_schemas` — companion table defining per-register deduplication attribute configuration.

## Notes for synthesis

- The dynamic class resolution mechanism (mnemonic → class name) is the core extensibility pattern for Gen2 Registry; entity and concept pages covering Gen2 architecture should highlight this as the primary extension point.
- The source does not specify whether `register_mnemonic` values must be globally unique or only unique within a deployment; this is an open question.
- The relationship between `PROGRAM_REGISTER` and PBMS is stated but not detailed here; deeper coverage may exist in PBMS-related sources.
- The source links to GitHub files but provides no schema DDL inline; confidence in exact column names is high (table format in source), but data types are not documented here.
