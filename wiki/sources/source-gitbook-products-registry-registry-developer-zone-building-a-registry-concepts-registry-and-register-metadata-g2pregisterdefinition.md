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
  - dynamic-dispatch
  - deduplication
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: dc571b07cb24e6b3b5b8380eb66b0fa9026f1d2b7cf163e111819a346f3c5800
source_urls:
  - https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisterdefinition
---
## Origin

GitBook page under OpenG2P Registry developer zone: `products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisterdefinition.md`, documenting the `g2p_register_definitions` table defined in `openg2p-registry-core`.

## Summary

`g2p_register_definitions` is the principal metadata table for all datasets in the OpenG2P registry platform. Every dataset — whether typed as `REGISTER`, `TABLE`, `PROGRAM_REGISTER`, or `CORE_TABLE` — must have a row here. The table's most architecturally significant field is `register_mnemonic`: the platform uses it as a naming token to dynamically resolve ORM model classes, history model classes, and domain service classes at runtime (e.g., mnemonic `PrimarySubject` → `G2PRegisterPrimarySubject`, `G2PRegisterDomainServicePrimarySubject`). Beyond dynamic dispatch, the table configures per-register behaviour: hierarchy (parent register via `master_register_id`), UI display order and icon, functional-ID generation, deduplication (enabled/disabled plus a threshold score), completion-score computation, and registrant authentication validity windows. A reference SQL initialisation script for the Farmer Registry extension is published in the `farmer-registry` repository.

## Key claims

- Every dataset in the registry must have a corresponding entry in `g2p_register_definitions`.
- Register types are enumerated as `REGISTER`, `TABLE`, `PROGRAM_REGISTER`, and `CORE_TABLE`.
- The `register_mnemonic` field drives dynamic class resolution for ORM models (`G2PRegister{Mnemonic}`), history models (`G2PRegisterHistory{Mnemonic}`), and domain services (`G2PRegisterDomainService{Mnemonic}`).
- `master_register_id` encodes a parent-child hierarchy among registers; for example, a child table points to a primary subject register, which points to a group register.
- `register_rank` controls UI ordering: lower rank value means the register appears higher in dropdowns.
- Deduplication is opt-in per register (`dedup_is_enabled`) with a configurable threshold score; the attributes used for deduplication are defined separately in `g2p_register_schemas`.
- `functional_id_generation_required` controls whether the platform auto-generates a functional identifier for records in that register.
- `completion_score_required` controls whether section completion scores are computed for register records.
- Registrant authentication is configurable per register, including a validity window (`registrant_authentication_validity_days`) and an advance re-auth warning (`registrant_re_auth_warning_days_before`).
- `program_id` and `program_mnemonic` fields are only applicable when `register_purpose` is `PROGRAM_REGISTER`.
- The Farmer Registry's `farmer-extension` module provides a reference SQL script initialising this table for a real deployment.

## Terminology introduced

- **register_mnemonic** — a short name token used to dynamically derive the names of ORM model, history model, and domain service classes for a register.
- **REGISTER** — a register purpose type representing a primary registry dataset.
- **TABLE** — a register purpose type representing a child or auxiliary table dataset.
- **PROGRAM_REGISTER** — a register purpose type tied to a specific benefit program.
- **CORE_TABLE** — a register purpose type for platform-managed core datasets.
- **master_register_id** — the FK-style reference that establishes parent-child hierarchy between register definitions.
- **completion_score_required** — flag controlling whether section-level data completeness scores are computed per record.
- **dedup_threshold_score** — numeric cut-off used by the deduplication algorithm to classify candidate duplicates.
- **registrant authentication validity** — the period (in days) for which a registrant's authentication session is considered current.

## Cross-references

- OpenG2P Registry Core (`openg2p-registry-core`) — the module that owns the `g2p_register_definitions` model and dynamic class resolution logic.
- `g2p_register_schemas` — sibling metadata table that stores the attribute definitions used in deduplication (referenced from the deduplication section).
- Farmer Registry (`farmer-registry`) — provides a concrete reference implementation and SQL initialisation script for this table.
- Registry Platform (`registry-platform`) — the parent repository under which `openg2p-registry-core` lives.

## Notes for synthesis

- The dynamic class resolution mechanism (mnemonic → class name) is architecturally significant and should be captured in any entity page for the registry core — it means adding a new register type requires deploying Python classes whose names follow the naming convention, not just inserting a row.
- The deduplication configuration is split across two tables (`g2p_register_definitions` for on/off + threshold, `g2p_register_schemas` for attribute selection); synthesis of a deduplication concept page should reflect this split.
- The source does not explain what happens if a mnemonic-derived class is absent at runtime — whether it errors hard or degrades gracefully is an open question worth tracking.
- `register_rank` ordering (lower = higher in UI) is a counter-intuitive convention worth flagging in any UI-facing documentation.

## Links in the source

- [g2p_register_definitions](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/models/g2p_register_metadata.py)
- [OpenG2P Registry Extensions repository](https://github.com/OpenG2P/farmer-registry/tree/develop/farmer-extension)
- [here](https://github.com/OpenG2P/farmer-registry/blob/develop/farmer-extension/src/openg2p_registry_farmer_extension/db_scripts/register-metadata/g2p_register_definitions.sql)
