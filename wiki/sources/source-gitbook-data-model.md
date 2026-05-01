---
title: "OpenG2P Registry: Data Model"
type: source
slug: source-gitbook-data-model
sources: [gitbook/products/registry/registry/design/data-model.md]
related: []
tags: [registry, data-model, schema, versioning, domain-extension]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/design/data-model.md`, part of the OpenG2P Registry product documentation under the Design section.

## Summary

The OpenG2P Registry data model is built on a small set of abstract base classes that all domain registers extend. A `g2p_register_definition` table stores metadata for every register, including parent–child relationships and a flag distinguishing program-application registers. The abstract `g2p_register` base class provides a standard column set (UUID primary key, functional external identifier, link to parent record, audit timestamps, and a trigram-indexed search column) that every concrete domain register inherits. An equally abstract `g2p_register_history` class provides per-register audit tables written on each approved change; program-application registers are explicitly excluded from history tracking. Register data is further organised into sections and tabs, with sections acting as the unit of modification, form-schema attachment, and approval-rule configuration. A `register_factory` utility resolves a `register_mnemonic` string to the correct class instance, letting controllers remain domain-agnostic.

## Key claims

- Every register instance is described by a row in `g2p_register_definition`, which carries a short mnemonic, a description, an optional `master_register_id` foreign key (NULL for primary registers), and a `program_application` boolean.
- `g2p_register_definition` exposes three key class methods: `get_primary_registers`, `get_child_registers(master_register_id)`, and `get_program_application_registers`.
- All register tables share a common abstract base (`g2p_register`) with columns: `internal_record_id` (UUID PK), `functional_record_id` (unique external ID), `link_record_id` (FK to parent record, non-unique, child registers only), `created_at`, `last_updated_at`, `last_approved_by`, and a trigram-indexed `search_text` column.
- Approved changes are written to per-register history tables that follow the naming convention `g2p_register_history_<mnemonic>`; the history base class links back to the originating change request via `change_log_id`.
- Program-application registers do not have history tables; version history applies only to primary and child registers.
- Register data is partitioned into **sections** (`g2p_register_sections`) grouped under **tabs** (`g2p_register_tabs`); a section is the atomic unit of a change request and carries its own JSON form schema, verification requirements, auto-approval settings, and required-document configuration.
- Domain registers extend `g2p_register`, set a `register_mnemonic`, and the platform resolves their concrete table names (`g2p_register_<mnemonic>` and `g2p_register_history_<mnemonic>`) dynamically.
- `change_log` and `verifications` tables are shared across all domain registers and require no per-domain instances.
- A `register_factory` accepts a `register_mnemonic` and returns the appropriate register class, allowing controllers to dispatch operations without hard-coded domain knowledge.

## Terminology introduced

- **register_mnemonic** — short, unique string identifier for a domain register (e.g. `farmer`, `crop`, `worker`); used to resolve dynamic table names and factory lookups.
- **primary register** — a register whose `master_register_id` is NULL; the top of a register hierarchy.
- **child register** — a register linked to a parent via `master_register_id`; its records carry a `link_record_id` pointing to the parent record.
- **program application register** — a register flagged with `program_application = true`; these registers do not have history tables.
- **section** (`g2p_register_sections`) — the atomic unit of a change request; carries the JSON form schema and approval-rule configuration.
- **tab** (`g2p_register_tabs`) — a grouping of sections in the staff portal UI.
- **register_factory** — a utility that maps a `register_mnemonic` to the correct register class instance.
- **g2p_register** — abstract base class for all domain register tables.
- **g2p_register_history** — abstract base class for all per-register audit/history tables.
- **functional_record_id** — the unique, external-facing identifier on a register record (e.g. a national ID).
- **internal_record_id** — UUID primary key used internally across all register and history tables.

## Cross-references

- OpenG2P Registry (the product this data model belongs to)
- Staff portal (renders section forms using the JSON form schema attached to each section)
- Change log (`change_log` table, shared across all registers)
- Verifications (`verifications` table, shared across all registers)
- Developer zone / Building a Registry guide (linked for full section/tab metadata configuration details)

## Notes for synthesis

- The source describes the data model at a conceptual and schema level but does not include migration files or ORM class definitions; entity synthesis should cross-reference `raw/repos/` for canonical migration SQL.
- The JSON form schema mechanism for sections is mentioned but not detailed here; the developer documentation is the authoritative source for that configuration surface.
- It is implicit but not stated whether `functional_record_id` can be null for records that have no external identifier; worth flagging as a gap when building the entity page.
- The source distinguishes "primary" vs "child" vs "program-application" register types but does not enumerate all three as mutually exclusive; a child register could also be a program-application register in theory — the source is silent on this edge case.
