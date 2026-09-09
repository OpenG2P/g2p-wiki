---
title: 'Registry Design: Version History'
type: source
slug: source-gitbook-products-registry-registry-design-version-history
sources:
  - gitbook/products/registry/registry/design/version-history.md
related: []
tags:
  - registry
  - version-history
  - audit
  - data-model
  - change-request
  - intake-form
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 9f83d1d2361c2d5cfb3bfd083efca650627bd81cd0ada0196fc0fc79b03709f0
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/version-history
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/version-history.md`, covering the internal design of the registry's append-only version history mechanism.

## Summary

Every approved mutation to a primary or child register writes an append-only snapshot row to a per-register history table (e.g., `g2p_register_farmers` → `g2p_register_history_farmers`). Version history records what a record looked like at commit time — it is explicitly distinct from change-request workflow audit (who verified/approved) and from JWT-based write-operation audit trails. Two write paths produce history rows: change-request approval (via `G2PRegisterHistoryService`) and intake form ingest (via `_insert_history_row` in the celery ingest worker). Supporting documents have their own shared ledger (`g2p_register_document_history`) rather than per-register twins, and computed scores use a third separate table (`g2p_register_score_history`). Program-register targets (`PROGRAM_REGISTER`) are excluded from history inserts. A `subject_internal_record_id` column is denormalised onto every history row to keep deleted child records discoverable via the master subject after live deletion.

## Key claims

- History rows are written on **approval** (for change requests) or on **ingest** (for intake submissions) — not on draft creation.
- Each domain register that participates in history has a matching `g2p_register_history_{plural}` table created by the domain extension's `create_migrate()` call; no per-domain history service is required for default paths.
- Change-request history is built from the approved change **payload** filtered through a domain `G2PRegisterHistorySchema{Mnemonic}`; intake history copies columns from the already-written live row.
- `NO_CHANGE` payload items and rejected change requests do not produce history rows.
- `PROGRAM_REGISTER`-purpose registers skip history inserts entirely.
- For `DELETE` actions, a history row is still written (identifiers and CR metadata; domain columns may be null) before the live row is removed.
- `subject_internal_record_id` was backfilled onto existing history tables so version queries remain correct for pre-existing rows.
- Intake-only history rows (`change_request_id` null) appear in date/raw history queries but do **not** increment the `get_number_of_versions` count, which counts unique non-null `change_request_id` values only.
- Document history is recorded on **promotion to live**, not on upload; live attachments are the current set in `g2p_register_section_documents`.
- The Staff Portal exposes four read endpoints under `POST /register-data/get_number_of_versions`, `get_version_dates`, `get_versions_for_a_date`, and `get_record_history`, all gated by the `registerHistory:view` permission.
- Person and geo mixins (`G2PPersonHistory`, `G2PGeoHistory`, `G2PGeoShapeHistory`) mirror their live counterparts so history rows can persist those attributes when included in the domain history schema.
- History schemas are often thinner than live register schemas; CR history stores base + person/geo fields when included, not necessarily every domain attribute.

## Terminology introduced

- **Version history** — append-only per-register snapshots of what a record looked like when a change was committed; distinct from workflow audit and write-operation audit trails.
- **Per-register twins** — each domain register has a paired `g2p_register_history_{plural}` table.
- **Commit-time snapshot** — a history row written at the moment of CR approval or intake ingest, not at draft creation.
- **`G2PRegisterHistory`** — abstract ORM base for all per-register history tables.
- **`G2PRegisterHistoryService`** — the service that inserts history rows on change-request approval.
- **`G2PRegisterHistorySchema{Mnemonic}`** — Pydantic filter applied to the change payload when building CR history rows.
- **`subject_internal_record_id`** — denormalised master-subject identifier on every history row enabling correct version queries after child deletion.
- **`g2p_register_document_history`** — shared append-only table for supporting-document promotion events, used across all registers.
- **`g2p_register_score_history`** — separate append-only table for computed score records; not the same as register version history.
- **`PROGRAM_REGISTER`** — a register purpose flag whose presence causes history inserts to be skipped.
- **`_insert_history_row`** — internal method in the celery ingest worker (and core service) that writes intake history rows.

## Cross-references

- Registry data model (registers, sections, history stub)
- Change Management (approval transaction that writes history)
- File Attachments (document catalog and promotion)
- Intake Forms (intake create path)
- Ingestion Pipeline (partner/async UPDATE path into change requests)
- Version History (Features) — product-facing capability summary
- Staff Portal (Version History UI; register-data read endpoints)

## Notes for synthesis

- The source explicitly draws a three-way distinction between version history, change-request workflow audit, and JWT write-operation audit trail — an entity or concept page for the registry should surface all three as separate concerns.
- The thinness of history schemas relative to live schemas is flagged as a known design trade-off but no rationale is given for why schemas are kept thin; this is a gap worth noting for entity-level synthesis.
- The `get_number_of_versions` counting rule (only non-null `change_request_id` values counted) means intake-only history is invisible to the version count while visible in date queries — a subtle semantic inconsistency that operators may encounter.
- Backfill of `subject_internal_record_id` is mentioned as already applied to existing deployments; the synthesis pass should not imply this is an outstanding migration task.
