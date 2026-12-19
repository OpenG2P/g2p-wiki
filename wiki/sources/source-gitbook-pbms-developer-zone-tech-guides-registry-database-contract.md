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
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 09d19eddf84839e441640b736152c37ab99c61b49f9b94ea4ef8f8871f2ed0e9
source_urls:
  - >-
    https://docs.openg2p.org/latest/pbms/developer-zone/tech-guides/registry-database-contract
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/tech-guides/registry-database-contract.md` in the OpenG2P documentation repository.

## Summary

This document defines the database contract that a source registry (e.g., Farmer Registry or Social Registry) must satisfy for PBMS to read it via the `db` connector. When the `db` connector is used, PBMS executes SQL directly against a named table or view in the registry's database whose schema is fixed by a SQLAlchemy model in the `pbms-connectors` repo. The contract is not used for the `dci` connector, which calls the registry's Partner API instead. Three built-in register types are defined (`farmer`, `household`, `disability`), each mapping to a specific model and table/view name. Every register table or view must expose a mandatory `internal_record_id` primary column plus all columns declared in its SQLAlchemy model, including any fields used by eligibility, entitlement, or priority rules. Deployment requires a per-register connection string in the PBMS Helm chart, and a database view is recommended over a table so countries can map their own schema to the contract without copying data.

## Key claims

- The `db` connector causes PBMS to run SQL directly against a registry table or view; the `dci` connector calls the Partner API instead — the two paths are mutually exclusive per register.
- Three built-in register types exist: `farmer` (table `g2p_register_farmers`), `household` (table `g2p_register_households`), and `disability` (table `g2p_register_persons_with_disability`), defined by models in `pbms-connectors` under `extensions/registry-adapters/src/openg2p_bg_task_registry_adapters/models/`.
- Every register table or view MUST include a column named `internal_record_id` — the primary key declared on the base `G2PRegistry` model in `openg2p_pbms_models` — which is what PBMS stores in beneficiary lists and filters on for all subsequent lookups.
- PBMS reads whole rows (SELECT *), so every column declared on the SQLAlchemy model must exist in the table or view with a compatible type; a missing column fails the query.
- Eligibility, entitlement, and priority rules are Odoo domains compiled to SQL against the model's fields, so any field referenced in a rule must be a model column.
- Each register has its own connection string configured in the PBMS Helm chart under `global.registers.<type>.connectionString`; registers can reside in different databases.
- A database view is recommended (over a plain table) for country implementations because it maps the country's native schema onto the contract without data duplication and can compute derived columns such as `overcrowding_indicator` or `estimated_age`.
- Gender comparison in entitlement statistics lowercases the `gender` field before matching, so registries storing `MALE`/`FEMALE` are compatible with the contract's `male`/`female` values.
- A new register type requires declaring a new SQLAlchemy model, registering the type in both `G2PRegistryType` enums, the Odoo `MODEL_MAPPING`, `registers.py`, and the Helm chart.

## Terminology introduced

- **`db` connector** — PBMS connector mode that reads a registry by running SQL directly against its database table or view.
- **`dci` connector** — PBMS connector mode that reads a registry via the Partner API (DCI protocol); does not use this database contract.
- **`target_registry`** — short string identifier for a register type (e.g., `farmer`, `household`, `disability`) used in PBMS configuration and model mapping.
- **`internal_record_id`** — the mandatory primary column in every register table or view; the registrant identifier PBMS stores and filters on throughout the beneficiary lifecycle.
- **`G2PRegistry`** — base SQLAlchemy model in `openg2p_pbms_models` that declares `internal_record_id` and is inherited by all register-specific models.
- **Register model** — a SQLAlchemy model in `pbms-connectors` that defines the table/view name (`__tablename__`) and all columns PBMS expects to SELECT.

## Cross-references

- PBMS (OpenG2P Programme and Beneficiary Management System) — the system consuming this contract.
- Source registry — any external registry (Farmer Registry, Social Registry, Disability Registry) that exposes data via this contract.
- pbms-connectors — the GitHub repository (`github.com/OpenG2P/pbms-connectors`) hosting the registry adapter models.
- OpenG2P Farmer Registry, Household Registry, Disability Registry — the three built-in register types with predefined models.
- Odoo — the domain language and ORM used for eligibility, entitlement, and priority rule compilation.
- Country Implementation Guide — referenced for the full end-to-end sequence and register-type registration steps.
- Registry Connector README — referenced for the `dci` connector alternative path.

## Notes for synthesis

- The document is unambiguous and self-contained. No contradictions detected.
- The checklist at the end (five items) is worth surfacing in a playbook or entity page for PBMS registry integration, as it is the operational acceptance test for a country implementation.
- The SQL view example is a good illustration but should not be reproduced verbatim in entity or concept pages — point at this source instead.
- The `db` vs `dci` connector distinction is architecturally significant and should be captured in any entity page for PBMS or the registry connector concept.
