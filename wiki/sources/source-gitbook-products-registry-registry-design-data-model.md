---
title: 'Registry Data Model — Core Entities, Versioning, and Domain Extension'
type: source
slug: source-gitbook-products-registry-registry-design-data-model
sources:
  - gitbook/products/registry/registry/design/data-model.md
related: []
tags:
  - registry
  - data-model
  - gen2
  - schema
  - versioning
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 2c7570bbf80f59fd91380c2705a2e1c755cb50665fb91536e3b8cd37e0eba4eb
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/design/data-model'
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/data-model.md`, part of the OpenG2P Registry product design section.

## Summary

The OpenG2P Registry data model is built on a small set of abstract base classes that every domain-specific register extends without modifying platform code. A `g2p_register_definition` table holds metadata about every register in the instance, including parent-child register relationships and a flag distinguishing program-application registers from primary and child registers. All domain registers extend the abstract `g2p_register` class, which provides a UUID primary key, an external-facing functional record ID, a link to a parent register record, and a trigram-indexed search text column. Each approved change is appended to a per-register history table (also derived from an abstract base), creating a full audit trail — except for program-application registers, which have no history tables. Register fields are organised into sections and tabs, where each section is the unit of change-request targeting, form schema attachment, and approval-rule configuration.

## Key claims

- `g2p_register_definition` is a single shared table that catalogues every register in the instance; `master_register_id IS NULL` denotes a primary register; non-null values denote child registers linked to a parent.
- `program_application` is a boolean flag on the register definition that marks registers holding program application data; these registers do not get history tables.
- `g2p_register` is an abstract base class; every domain register (e.g. `farmer_register`) extends it. This yields concrete tables named `g2p_register_<mnemonic>` and `g2p_register_history_<mnemonic>`.
- `internal_record_id` is a UUID primary key; `functional_record_id` is the external-facing identifier (e.g. a national ID); `link_record_id` is a FK to the parent register record, applicable only for child registers.
- `search_text` is a `TEXT` column with trigram indexing that enables full-text search across a register record.
- `g2p_register_history` is an abstract base class; a history record is created for each approved change request, linking back via `internal_record_id` and `change_log_id`.
- Sections (`g2p_register_sections`) grouped into tabs (`g2p_register_tabs`) are the primary organisational unit for register fields; each section carries its own form JSON schema, verification requirements, auto-approval settings, and required-document config.
- A `register_factory` accepts a `register_mnemonic` and returns the appropriate concrete register class, allowing controllers to dispatch without hard-coded domain knowledge.
- `change_log` and `verifications` tables are shared across all registers and do not require per-domain tables.

## Terminology introduced

- **register** — an instance of a domain-specific data table that extends the abstract `g2p_register` base class.
- **register_mnemonic** — a short unique name (e.g. `farmer`, `crop`, `worker`) that identifies a register and drives dynamic table-name resolution.
- **primary register** — a register with `master_register_id IS NULL`; the root of a register hierarchy.
- **child register** — a register linked to a parent via `master_register_id`; its records link to parent records via `link_record_id`.
- **program application register** — a register flagged with `program_application = TRUE`; holds application data and has no history table.
- **functional_record_id** — the external-facing identifier on a register record (e.g. a national ID), distinct from the internal UUID.
- **section** — the primary unit of modification on a register; carries a JSON form schema and approval-rule config.
- **register_factory** — a dispatch helper that maps a `register_mnemonic` to the appropriate concrete register class.

## Cross-references

- OpenG2P Registry (Gen2) — the product this data model belongs to.
- Staff portal — consumes section-level JSON form schemas for form rendering.
- Change request / change_log — the shared table that triggers history record creation on approval.
- Verifications table — shared across all registers, not per-domain.
- Developer documentation on building a registry — referenced as the authoritative detail source for section/tab metadata configuration.

## Notes for synthesis

- The source explicitly documents column names and table names; entity-page treatment should characterise these rather than re-enumerate them — point at this source page and the migration files.
- The distinction between primary, child, and program-application registers (and the absence of history tables for the last category) is a non-obvious design choice worth surfacing in an entity page's Rationale or State and lifecycle section.
- The `search_text` trigram index is the sole described search mechanism; whether full-text search is the only query path or whether there are indexed lookups on `functional_record_id` is not stated here.
- The source refers to "developer documentation" for section/tab metadata config but does not link a specific raw path — a gap for the entity synthesis pass to resolve.
