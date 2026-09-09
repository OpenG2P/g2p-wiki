---
title: 'OpenG2P Registry: Data Model'
type: source
slug: source-gitbook-products-registry-registry-design-data-model
sources:
  - gitbook/products/registry/registry/design/data-model.md
related: []
tags:
  - registry
  - data-model
  - schema
  - versioning
  - domain-extension
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 763034825cceeba90e0032e991a86ea896bbe78cbe2cfa96d1049043b29bf581
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/design/data-model'
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/data-model.md`, describing the core data model of the OpenG2P Registry.

## Summary

The OpenG2P Registry is built on a small set of abstract base classes that every domain register extends. The central metadata table `g2p_register_definition` describes each register instance, supporting a parent–child hierarchy via `master_register_id` and flagging program application registers. The abstract `g2p_register` base class provides common columns (UUID primary key, functional/external ID, parent-link ID, timestamps, trigram-indexed search text) that all domain register tables inherit. Change history is captured in per-domain history tables that extend an abstract `g2p_register_history` base class, forming an append-only audit trail written on every approved change request or intake ingest — with the notable exception that program application registers do not receive history inserts. Register data is logically organised into tabs and sections, where sections are the atomic unit of modification, drive form rendering, and carry approval and verification rules. Domain extension is achieved by subclassing the abstract base with a new mnemonic, whereupon the platform resolves the concrete table names dynamically; a `register_factory` lets controllers dispatch without hard-coded domain knowledge.

## Key claims

- `g2p_register_definition` is the metadata table for all registers; `master_register_id = NULL` marks a primary register; `program_application` boolean flags program application registers.
- Every domain register table is backed by an abstract `g2p_register` base class providing `internal_record_id` (UUID PK), `functional_record_id` (unique external-facing ID), `link_record_id` (FK to parent record for child registers), timestamps, and a trigram-indexed `search_text` column.
- History tables extend the abstract `g2p_register_history` base; a snapshot is written on every approved change request or intake submission ingest, creating an append-only audit trail.
- History rows carry both `change_request_id` (nullable) and `submission_id` to distinguish change-request-driven from intake-driven writes.
- `subject_internal_record_id` is a denormalised master subject ID in history rows, enabling hierarchical version-history queries even after child record deletes.
- Program application registers are explicitly excluded from history tracking.
- Sections (`g2p_register_sections`) grouped into tabs (`g2p_register_tabs`) are the primary unit of modification; each section carries a JSON form schema, verification requirements, auto-approval settings, and required-document configuration.
- A `register_factory` accepts a `register_mnemonic` and returns the appropriate register class, allowing controllers to be domain-agnostic.
- `change_log` and `verifications` tables are shared across all registers and require no per-domain tables.
- Domain table names are resolved dynamically from the mnemonic (e.g., mnemonic `farmer` → `g2p_register_farmer`, `g2p_register_history_farmer`).

## Terminology introduced

- **Register definition** — the metadata record (`g2p_register_definition`) describing a register's identity, parent, and flags within the instance.
- **Primary register** — a register with no parent (`master_register_id = NULL`).
- **Child register** — a register linked to a parent register via `master_register_id`; its records carry a `link_record_id` FK.
- **Program application register** — a register flagged with `program_application = true`; excluded from history tracking.
- **`g2p_register`** — the abstract base class for all domain register tables.
- **`g2p_register_history`** — the abstract base class for per-domain history tables.
- **Register mnemonic** — the short unique name (e.g., `farmer`, `crop`) used to resolve concrete table names dynamically.
- **`register_factory`** — platform utility that returns a register class instance given a mnemonic.
- **Section** — the atomic unit of modification within a register, carrying form schema, approval, and verification rules.
- **Tab** — a grouping of sections in the staff portal UI.
- **`functional_record_id`** — the unique, externally visible identifier on a register record (e.g., a national ID).
- **`search_text`** — a trigram-indexed TEXT column enabling full-text search across a register record.

## Cross-references

- OpenG2P Registry (the module this data model belongs to)
- Staff portal (consumes section form schemas for rendering)
- Change request subsystem (drives history inserts via `change_request_id`)
- Intake ingest subsystem (drives history inserts via `submission_id`)
- Developer zone — "building a registry" documentation (linked for domain extension guidance)

## Notes for synthesis

- The source explicitly states program application registers have no history inserts; entity pages covering the Registry should surface this as a meaningful design distinction, not a footnote.
- The `subject_internal_record_id` denormalisation in history rows is a non-obvious design choice worth calling out in the entity data model section — it exists to handle the "child deleted but history still queryable" case.
- Section-level approval and verification configuration is mentioned but not detailed here; the source defers to developer documentation. The entity page should flag this gap and point at `gitbook/products/registry/registry/developer-zone/building-a-registry/` for depth.
- The source does not describe the `change_log` or `verifications` table schemas beyond noting they are shared; synthesis should not invent columns.
