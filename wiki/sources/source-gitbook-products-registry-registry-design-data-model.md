---
title: Data Model — OpenG2P Registry Core Entities
type: source
slug: source-gitbook-products-registry-registry-design-data-model
sources:
  - gitbook/products/registry/registry/design/data-model.md
related: []
tags:
  - registry
  - data-model
  - database
  - schema
  - versioning
  - domain-extension
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 2c7570bbf80f59fd91380c2705a2e1c755cb50665fb91536e3b8cd37e0eba4eb
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/data-model.md`, part of the OpenG2P Registry product documentation under the Design section.

## Summary

The OpenG2P Registry data model centres on a small set of abstract base classes that every domain register extends. The `g2p_register_definition` table stores metadata about all registers in an instance, supporting a parent–child hierarchy via `master_register_id`. The abstract `g2p_register` base class provides common columns — including UUID primary key, external-facing `functional_record_id`, full-text search via trigram-indexed `search_text`, and audit timestamps — that all domain register tables inherit. Version history is maintained through per-register `g2p_register_history` tables, written on every approved change request; program application registers are explicitly excluded from history tracking. Register data is organised into sections and tabs, where a section is the primary unit of modification and carries its own JSON form schema, approval rules, and document requirements. Domain extension is achieved by subclassing `g2p_register`, setting a `register_mnemonic`, and relying on the parent class to resolve concrete table names dynamically; a `register_factory` dispatches operations by mnemonic without hard-coding domain logic.

## Key claims

- `g2p_register_definition` stores metadata for every register, including a `master_register_id` foreign key that links child registers to parent registers (NULL for primary registers) and a `program_application` boolean flag.
- `g2p_register` is the abstract base class for all domain register tables; it defines `internal_record_id` (UUID PK), `functional_record_id` (unique external-facing ID), `link_record_id` (FK to parent register record, used only for child registers), `search_text` (TEXT with trigram index), and audit columns.
- `g2p_register_history` is the abstract base class for per-register history tables; a history row is written each time a change request is approved, forming a complete audit trail.
- Program application registers do not have history tables; history tracking applies only to primary and child registers.
- Register data is organised into sections (`g2p_register_sections`) grouped into tabs (`g2p_register_tabs`); a section is the unit of modification and carries a JSON form schema, verification requirements, auto-approval settings, and required document configuration.
- Domain registers (e.g. `farmer_register`) extend `g2p_register` and set a `register_mnemonic`; the parent class dynamically resolves table names such as `g2p_register_farmer` and `g2p_register_history_farmer`.
- A `register_factory` accepts a `register_mnemonic` and returns the appropriate register class instance, allowing controllers to dispatch operations without domain-specific hard-coding.
- `change_log` and `verifications` tables are shared across all registers and do not require per-domain tables.

## Terminology introduced

- **register_mnemonic** — short unique name identifying a domain register (e.g. `farmer`, `crop`, `worker`), used to resolve concrete table names dynamically.
- **primary register** — a register with no parent (`master_register_id` IS NULL).
- **child register** — a register linked to a parent via `master_register_id`; uses `link_record_id` to reference the parent record.
- **program application register** — a register flagged with `program_application = true`; excluded from history tracking.
- **section** (`g2p_register_sections`) — the primary unit of modification within a register; holds a JSON form schema and approval configuration.
- **tab** (`g2p_register_tabs`) — a grouping of sections in the staff portal UI.
- **register_factory** — a factory utility that maps a `register_mnemonic` to the appropriate domain register class.
- **functional_record_id** — the external-facing, unique identifier for a register record (e.g. a national ID number).
- **internal_record_id** — the internal UUID primary key for a register record.
- **search_text** — a TEXT column with trigram indexing used for full-text search across a register record.

## Cross-references

- OpenG2P Registry (the product this data model belongs to)
- Registry staff portal (renders forms driven by section-level JSON schemas)
- Change management / change log (the `change_log` table referenced as shared across all registers)
- Verifications subsystem (the `verifications` table referenced as shared across all registers)
- Developer documentation for building a registry (linked from the source as `building-a-registry`)

## Notes for synthesis

- The source describes abstract base classes but does not provide actual SQL DDL or ORM class definitions; the exact column types and constraints are partially inferred from the table descriptions.
- The dynamic table naming convention (`g2p_register_<mnemonic>`, `g2p_register_history_<mnemonic>`) implies raw or semi-raw SQL usage; the synthesis pass should verify whether an ORM (e.g. SQLAlchemy) or raw SQL drives this pattern in the implementation.
- The exclusion of program application registers from history tracking is stated as a fact but no rationale is given; this may be worth flagging in entity pages for the registry data model.
- Section-level approval configuration (verification requirements, auto-approval, required documents) is mentioned but deferred to developer documentation; the entity page should note this gap.
