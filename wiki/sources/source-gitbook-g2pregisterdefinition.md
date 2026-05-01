---
title: "G2PRegisterDefinition — Registry Metadata Table"
type: source
slug: source-gitbook-g2pregisterdefinition
sources:
  - gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisterdefinition.md
related: []
tags:
  - registry
  - metadata
  - data-model
  - gen2
  - deduplication
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisterdefinition.md`, documenting the `g2p_register_definitions` table in the OpenG2P Registry Gen2 core module (source model: `openg2p-registry-core/src/openg2p_registry_core/models/g2p_register_metadata.py`).

## Summary

The `g2p_register_definitions` table is the principal metadata store for all register types in the OpenG2P platform. Every dataset — whether classified as a REGISTER, TABLE, or PROGRAM_REGISTER — must have a corresponding row here. A short `register_mnemonic` field drives dynamic class resolution: the platform derives ORM model, history model, and service class names by convention from the mnemonic at runtime. The table also encodes hierarchical relationships between registers via `master_register_id`, UI display ordering, and per-register deduplication settings; deduplication attribute configuration is delegated to a companion table, `g2p_register_schemas`. For PROGRAM_REGISTER types, additional fields link the register to a specific benefit program in the Program and Benefit Management System (PBMS).

## Key claims

- Every dataset in the registry must have a row in `g2p_register_definitions`; there is no dataset without a metadata entry.
- The `register_mnemonic` field is a critical configuration field: the platform dynamically resolves ORM model (`G2PRegister{Mnemonic}`), history model (`G2PRegisterHistory{Mnemonic}`), and service class (`G2PRegisterService{Mnemonic}`) from it at runtime.
- Three register purpose types are defined: `REGISTER`, `TABLE`, and `PROGRAM_REGISTER`.
- Hierarchical parent-child relationships between datasets are encoded in `master_register_id` (e.g., Individual Register's master is Household Register; Subscriptions Table's master is Individual Register).
- The `register_rank` field controls UI dropdown ordering: lower rank value = higher position.
- Deduplication can be enabled per register via `dedup_is_enabled`; the score threshold for classifying duplicates is set in `dedup_threshold_score`.
- The specific attributes used for deduplication are defined in a separate `g2p_register_schemas` table, not in `g2p_register_definitions` itself.
- Deduplication typically runs during change request processing, comparing new submissions against existing records.
- For `PROGRAM_REGISTER` type, `program_id` and `program_mnemonic` link the register to the PBMS.
- A reference SQL initialisation script for the Farmer Registry extension is available in the `openg2p-registry-gen2-extensions` repository.

## Terminology introduced

- **register_mnemonic** — short name driving dynamic class resolution for a register's ORM model, history model, and service class.
- **REGISTER** — a register purpose type representing a primary dataset.
- **TABLE** — a register purpose type representing a subordinate dataset (child of a register).
- **PROGRAM_REGISTER** — a register purpose type that is linked to a specific benefit program in PBMS.
- **master_register_id** — foreign key encoding the parent register in a hierarchy.
- **dedup_threshold_score** — numeric threshold at which the deduplication algorithm classifies a record pair as potential duplicates.
- **g2p_register_schemas** — companion table holding JSON configuration of the attributes used for deduplication within a register.

## Cross-references

- OpenG2P Registry Gen2 core module (`openg2p-registry-gen2-core` repository)
- `g2p_register_schemas` table (deduplication attribute configuration)
- Program and Benefit Management System (PBMS) — linked via `program_id` / `program_mnemonic` on PROGRAM_REGISTER rows
- OpenG2P Registry Gen2 Extensions repository (`openg2p-registry-gen2-extensions`) — Farmer Registry extension as reference implementation
- Change request processing subsystem (where deduplication is triggered)

## Notes for synthesis

- The dynamic class resolution mechanism (`G2PRegister{Mnemonic}`, etc.) is a load-bearing architectural pattern for the Gen2 registry; entity and concept pages covering the Gen2 registry architecture should document this convention explicitly.
- The source does not describe the full schema of `g2p_register_schemas` — only that it holds JSON deduplication attribute configuration. A separate source page for that table would complement this one.
- The relationship between PROGRAM_REGISTER and PBMS is stated but not detailed here; synthesis of PBMS entity pages should cross-check what `program_id` and `program_mnemonic` resolve to on the PBMS side.
- No versioning or migration strategy for register metadata is discussed in this source.
