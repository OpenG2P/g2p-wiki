---
title: Registry Database Contract (PBMS ↔ Source Registry)
type: source
slug: source-gitbook-pbms-developer-zone-tech-guides-registry-database-contract
sources:
  - gitbook/pbms/developer-zone/tech-guides/registry-database-contract.md
related:
  - entity-openg2p-deployment
  - entity-pbms
tags:
  - pbms
  - registry
  - database
  - contract
  - eligibility
  - sql
  - integration
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: db94dc6b3c419a09cabe4ad4856220cb827d7a9fa5a9c9eb7c1b276513b9232a
source_urls:
  - >-
    https://docs.openg2p.org/latest/pbms/developer-zone/tech-guides/registry-database-contract
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/tech-guides/registry-database-contract.md`, part of the PBMS developer tech-guides section.

## Summary

This document specifies the exact database-level contract that a source registry (e.g. OpenG2P Social Registry / NSR) must satisfy for PBMS to function. PBMS bypasses any registry API for eligibility, entitlement, priority, and beneficiary-search queries — instead it connects directly to the source-registry database via a dedicated `sr_session` connection and runs SQL against a table or view following a strict naming convention: `g2p_register_<target_registry>`. Every such table/view must expose an `internal_record_id` primary column, and must include all columns that the corresponding adapter model selects. Two registry types ship out of the box (`farmer` and `households`), with column sets documented in the source. New country-specific registry types follow the same pattern and are registered in PBMS via `MODEL_MAPPING`, a `G2PRegistryType` enum entry, and the `RegistryFactory`.

## Key claims

- PBMS never calls a registry API for eligibility/entitlement/search queries; it connects directly to the registry database and runs SQL.
- The registry database connection is the `sr_session`, configured separately from the PBMS core (Odoo) database; controlled by `global.registryDB` in the Helm chart.
- Table/view names are hard-coded by the formula `g2p_register_{target_registry}` — no configuration override is possible.
- `internal_record_id` is the mandatory primary column on every `g2p_register_*` table/view; it is the identifier PBMS stores in beneficiary lists and filters on in every subsequent query.
- Default sort order for beneficiary search is `internal_record_id asc`; a missing or unselectable column causes search and pagination to fail with a `KeyError`.
- The two out-of-the-box registry types are `farmer` (`g2p_register_farmer`) and `households` (`g2p_register_households`), each with a documented required column set.
- The recommended implementation pattern for a new country is a SQL **view** that maps the country's native schema onto the `g2p_register_<type>` contract, allowing column renaming and computation without data copying.
- The `registryDBUser` must hold `SELECT` privileges on the `g2p_register_*` table/view.
- Gender comparison in entitlement statistics lowercases the stored value, so `MALE`/`FEMALE` (Odoo style) and `male`/`female` both match.

## Terminology introduced

- **`sr_session`** — the dedicated SQLAlchemy database session PBMS uses to connect to the source-registry database, distinct from the Odoo and bg-task databases.
- **`target_registry`** — a short string identifier for a registry type (e.g. `farmer`, `households`) that determines the table/view name PBMS queries.
- **`internal_record_id`** — the mandatory primary column on every `g2p_register_*` table/view; the canonical registrant identifier within PBMS.
- **`g2p_register_<type>`** — the naming convention for source-registry tables or views that PBMS reads directly via SQL.
- **`RegistryInterface`** — the base adapter class in `openg2p_bg_task_registry_adapters/interface/registry_interface.py` that builds all SQL queries against the registry.
- **`RegistryFactory`** — the factory component in PBMS that instantiates the correct adapter for a given `target_registry` type.

## Cross-references

- PBMS (OpenG2P Programme and Beneficiary Management System)
- OpenG2P Social Registry / NSR (as the canonical source registry)
- Country Implementation Guide (`gitbook/pbms/developer-zone/tech-guides/country-implementation-guide.md`)
- `openg2p_bg_task_registry_adapters` package (adapter models and SQL constructors)
- `openg2p_pbms_models` package (base `G2PRegistry` SQLAlchemy model)
- OpenG2P PBMS Helm chart (`deployment/charts/openg2p-pbms/values.yaml`)

## Notes for synthesis

- The hard-coded table-name formula (no config override) is a significant integration constraint worth surfacing in entity pages for both PBMS and the Social Registry.
- The `sr_session` as a third separate database connection (alongside Odoo DB and bg-task DB) is architecturally notable — entity pages for PBMS should document this three-connection topology.
- The column tables in this source enumerate exact column names and types; entity/comparison pages should characterise the contract shape rather than reproduce these tables verbatim.
- The gender lowercase-normalisation note is a subtle cross-system compatibility detail worth capturing in any PBMS ↔ Social Registry integration comparison page.
