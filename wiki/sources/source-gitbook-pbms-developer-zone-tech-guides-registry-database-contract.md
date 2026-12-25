---
title: Registry Database Contract
type: source
slug: source-gitbook-pbms-developer-zone-tech-guides-registry-database-contract
sources:
  - gitbook/pbms/developer-zone/tech-guides/registry-database-contract.md
related: []
tags:
  - pbms
  - registry
  - database
  - connector
  - contract
  - sql
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: d8130d750450a45c3358698a129143fb8c76afc6537fde695ec0d0a1047700c7
source_urls:
  - >-
    https://docs.openg2p.org/products/pbms/developer-zone/tech-guides/registry-database-contract
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/tech-guides/registry-database-contract.md` within the OpenG2P PBMS developer zone tech guides.

## Summary

This document defines the database-level contract between PBMS and a source registry (e.g., Farmer Registry, Social Registry) when using the `db` connector. With the `db` connector, PBMS runs SQL directly against a named table or view in the registry database whose structure is fixed by a SQLAlchemy model in the `pbms-connectors` repository. The contract is not applicable to the `dci` connector, which calls the registry's Partner API instead. Three register types are natively supported (farmer, household, disability), each mapped to a specific table name and model. The single mandatory column across all register types is `internal_record_id`, which serves as the primary key and the identifier PBMS stores in beneficiary lists. Views over the registry's own schema are recommended for country implementations as the mapping mechanism.

## Key claims

- The `db` connector causes PBMS to execute SQL SELECT statements directly against a table or view in the registry database; the `dci` connector is the alternative and does not use this contract.
- Three built-in `target_registry` values exist: `farmer` → `g2p_register_farmers`, `household` → `g2p_register_households`, `disability` → `g2p_register_persons_with_disability`.
- Every register table or view MUST contain a column named `internal_record_id`; it is the primary key, the value stored in PBMS beneficiary lists, the filter column for entitlement/summary lookups, and the default sort column for beneficiary search.
- PBMS selects whole rows — every column declared on the SQLAlchemy model must be present in the table or view with compatible types; a missing column causes a query failure.
- Eligibility, entitlement, and priority rules are expressed as Odoo domain expressions (e.g., `[('gender', '=', 'FEMALE'), ('estimated_age', '>=', 18)]`) compiled to SQL, so every field used in a rule must be a model column.
- Summary statistics for each register type depend on specific columns: `farmer` uses `estimated_age` and `gender`; `household` uses `size_children_u5`, `size_elderly`, `rooms_count`, `overcrowding_indicator`; `disability` uses `estimated_age` (falling back to `birth_date`), `unmet_support_needs_count`, and `gender`.
- Gender comparison in entitlement statistics lowercases the `gender` column before comparing with `male`/`female`, so registries storing `MALE`/`FEMALE` are compatible.
- Each register has its own connection string configured under `global.registers.<type>.connectionString` in the PBMS Helm chart; registers can reside in different databases.
- The database user in the connection string must have SELECT permission on the table or view; special characters in the password must be percent-encoded.
- A SQL VIEW is recommended over a base table for country implementations because it maps the registry's own schema onto the contract without copying data and can rename or compute columns (e.g., derive `overcrowding_indicator` or `estimated_age`).
- A new register type requires declaring its own SQLAlchemy model and registering the type in PBMS (both `G2PRegistryType` enums, Odoo `MODEL_MAPPING`, `registers.py`, and the Helm chart).

## Terminology introduced

- **`target_registry`** — short string identifier for a register type (e.g., `farmer`, `household`, `disability`); used to look up the SQLAlchemy model and connection string in PBMS.
- **`db` connector** — PBMS registry connector that runs SQL directly against the registry database; contrast with the `dci` connector.
- **`dci` connector** — PBMS registry connector that calls the registry's Partner API; does not use this database contract.
- **`internal_record_id`** — mandatory primary column on every register table or view; the registrant identifier PBMS stores and filters on throughout the beneficiary lifecycle.
- **`G2PRegistry`** — base SQLAlchemy model (in `openg2p_pbms_models`) that declares the `internal_record_id` primary key column; all register models extend it.
- **Odoo domain** — expression syntax used by PBMS to encode eligibility, entitlement, and priority rules; compiled to SQL against the register's model fields.
- **`pbms-connectors`** — GitHub repository (`OpenG2P/pbms-connectors`) hosting the registry adapter models and connector implementations.

## Cross-references

- PBMS (OpenG2P program benefits management system) — the consumer of this contract
- pbms-connectors repository — houses the SQLAlchemy models and registry adapter code
- Registry Connector (Partner API / `dci` connector) — the alternative connector path not covered by this contract
- Country Implementation Guide — describes the end-to-end sequence that uses this contract and the steps to register a new type in PBMS
- Example Implementation Workflow — describes how to declare a new register model
- PBMS Helm chart (`openg2p-pbms`) — where `global.registers` connection strings are configured
- OpenG2P Farmer Registry, Social Registry — example source registries that expose tables/views under this contract

## Notes for synthesis

- The document is authoritative for the `db`-connector integration path only; the `dci`-connector path is explicitly out of scope and covered by separate documentation.
- The checklist at the end is a good candidate for surfacing in a playbook or implementation guide for new registry integrations.
- The gender-lowercasing behaviour is a subtle compatibility detail that could easily cause silent mismatches if a future registry changes its casing convention — worth flagging in any entity page covering eligibility or entitlement computation.
- The document references `openg2p_pbms_models` as the package containing `G2PRegistry`, but that package is not explained here; synthesis of an entity page for PBMS should trace this dependency.

## Links in the source

- [pbms-connectors](https://github.com/OpenG2P/pbms-connectors)
- [models/registry_farmer.py](https://github.com/OpenG2P/pbms-connectors/blob/develop/extensions/registry-adapters/src/openg2p_bg_task_registry_adapters/models/registry_farmer.py)
- [models/register_household.py](https://github.com/OpenG2P/pbms-connectors/blob/develop/extensions/registry-adapters/src/openg2p_bg_task_registry_adapters/models/register_household.py)
- [models/registry_disability.py](https://github.com/OpenG2P/pbms-connectors/blob/develop/extensions/registry-adapters/src/openg2p_bg_task_registry_adapters/models/registry_disability.py)
