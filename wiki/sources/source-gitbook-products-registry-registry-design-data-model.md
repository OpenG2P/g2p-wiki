---
title: 'Registry Design: Data Model'
type: source
slug: source-gitbook-products-registry-registry-design-data-model
sources:
  - gitbook/products/registry/registry/design/data-model.md
related:
  - concept-change-management
  - concept-registry-data-model
tags:
  - registry
  - data-model
  - database
  - extension-pattern
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 2c7570bbf80f59fd91380c2705a2e1c755cb50665fb91536e3b8cd37e0eba4eb
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/design/data-model'
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/data-model.md`, part of the OpenG2P Registry product documentation covering the core data model, register hierarchy, versioning, and domain extension pattern.

## Summary

The OpenG2P Registry data model is built on a small set of abstract base classes that every domain register extends. The central metadata table `g2p_register_definition` stores register identities and their parent-child relationships, distinguishing primary registers from child registers and program application registers. Each concrete register table inherits from `g2p_register`, which provides UUID-keyed records, an external-facing functional ID, full-text search via trigram indexing, and audit timestamps. Approved changes are written to a corresponding `g2p_register_history_<mnemonic>` table, providing a complete audit trail for primary and child registers (but not program application registers). Register data is structured into sections and tabs, with each section carrying its own JSON form schema, approval rules, and document requirements. A `register_factory` utility decouples controllers from domain-specific register classes by resolving the concrete class from a mnemonic string.

## Key claims

- `g2p_register_definition` stores metadata for every register, including a `register_mnemonic`, an optional `master_register_id` (parent register FK), and a `program_application` boolean flag.
- Three query methods exist on the definition model: `get_primary_registers` (where `master_register_id` IS NULL), `get_child_registers(master_register_id)`, and `get_program_application_registers`.
- `g2p_register` is the abstract base class for all domain register tables; key columns include `internal_record_id` (UUID PK), `functional_record_id` (unique external-facing identifier), `link_record_id` (FK to parent register record, for child registers only), and `search_text` with trigram indexing.
- `g2p_register_history` is the abstract base for per-register history tables; a new history record is written on every approved change request.
- Program application registers do not have history tables; history tracking applies only to primary and child registers.
- Domain registers extend `g2p_register` and set a `register_mnemonic`; the platform resolves concrete table names dynamically as `g2p_register_<mnemonic>` and `g2p_register_history_<mnemonic>`.
- `change_log` and `verifications` tables are shared across all registers and require no per-domain variants.
- A `register_factory` accepts a mnemonic and returns the appropriate register class, allowing controllers to dispatch without hard-coded domain knowledge.
- Register data is organised into **sections** (`g2p_register_sections`) grouped into **tabs** (`g2p_register_tabs`); each section is the unit of modification targeted by a change request and carries a JSON form schema, approval rules, verification requirements, auto-approval settings, and required-document configuration.

## Terminology introduced

- **Register definition** (`g2p_register_definition`) — metadata table recording every register in the instance, including mnemonic, description, parent FK, and program-application flag.
- **Primary register** — a register where `master_register_id` is NULL (top-level, no parent).
- **Child register** — a register linked to a parent register via `master_register_id`; records carry a `link_record_id` FK to the parent record.
- **Program application register** — a register flagged with `program_application = true`; holds program application data and has no history table.
- **`register_mnemonic`** — short unique string (e.g. `farmer`, `crop`) used to resolve concrete table names and identify register types.
- **`functional_record_id`** — the external-facing, unique identifier on a register record (e.g. a national ID).
- **`g2p_register_history`** — abstract base for per-register history tables; one row per approved change.
- **Section** (`g2p_register_sections`) — the primary unit of modification within a register; carries JSON form schema and approval configuration.
- **Tab** (`g2p_register_tabs`) — grouping of sections in the register UI.
- **`register_factory`** — utility that returns the correct register class instance from a mnemonic, decoupling controllers from domain specifics.

## Cross-references

- OpenG2P Registry platform (the product this data model belongs to)
- Registry change management / change log (referenced as a shared table `change_log`)
- Registry verifications table (shared across all registers)
- Registry developer zone — "Building a Registry" section (linked for full section/tab metadata and domain extension details)
- Registry staff portal (section JSON form schema drives staff portal form rendering)

## Notes for synthesis

- The source states history tables are absent for program application registers but does not explain the rationale; this may be worth flagging as a design decision worth documenting separately.
- "Sections also control approval rules" is asserted but the configuration details are deferred to developer documentation not included in this source — the entity page should note this gap.
- The `search_text` column uses trigram indexing; the specific PostgreSQL extension (`pg_trgm`) is implied but not named in this source.
- The content-ref link to `building-a-registry` is a GitBook cross-reference; the target document should be ingested to fill in the developer-facing extension details.
