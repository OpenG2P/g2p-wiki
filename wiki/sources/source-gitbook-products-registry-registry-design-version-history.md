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
  - change-request
  - intake-form
  - data-model
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 8f81f43d75ae5412001cea1ed438e683fdb5c8ff1243e2df41df1cf2708c5f80
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/version-history
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/version-history.md` — part of the OpenG2P Registry design documentation covering the append-only version-history mechanism for primary and child registers.

## Summary

Version history in the OpenG2P Registry is an append-only ledger of what a register record looked like at each committed change, explicitly distinct from workflow audit (who approved/verified) and from write-operation audit trails (JWT `user_id` injection). Each domain register has a paired history table following a `g2p_register_history_{plural}` naming convention. History rows are written at two points: when a change request is approved, and when an approved intake submission is ingested into live tables. Supporting documents use a shared `g2p_register_document_history` table rather than per-register twins. Program-purpose registers (`PROGRAM_REGISTER`) are excluded from history tracking. The Staff Portal exposes version history through five read endpoints gated by the `registerHistory:view` permission, and renders a date → section/CR picker UI over those APIs.

## Key claims

- Every approved mutation to a primary or child register writes an append-only snapshot to that register's history table; no history is written for rejected change requests.
- History rows are written **after** the live apply so each snapshot captures the committed (post-apply) row state.
- Change-request history is built from the approved change payload filtered through a `G2PRegisterHistorySchema{Mnemonic}` Pydantic schema; intake history copies columns directly from the live row.
- `subject_internal_record_id` is denormalised onto every history row to keep deleted child records discoverable when querying the master subject's version history.
- `PROGRAM_REGISTER`-purpose registers skip history inserts entirely.
- Document history is written on promotion to live (CR approval or intake ingest), not on upload; it uses the shared `g2p_register_document_history` table.
- Score history uses a separate `g2p_register_score_history` table and is not register version history.
- For list-section change requests, `NO_CHANGE` rows are snapshotted alongside the modified rows so the version represents the whole section state at approval time; for form sections, `NO_CHANGE` rows are skipped.
- Intake-only history rows (`change_request_id` null) appear in date/raw history queries but do **not** increment the version count returned by `get_number_of_versions`, which counts distinct change-request ids only.
- History tables are created by the domain extension's `create_migrate()` call, not by the platform core (except shared tables like `g2p_register_document_history` and `g2p_register_score_history`).
- Existing deployments backfilled `subject_internal_record_id` onto history tables to fix pre-existing rows.

## Terminology introduced

- **Version history** — append-only snapshots of register record state at each commit; distinct from workflow audit and write-operation audit trail.
- **Per-register twins** — each domain register has a matching history table (e.g. `g2p_register_farmers` → `g2p_register_history_farmers`).
- **Commit-time snapshot** — history row written when a change is approved or intake ingested, not when a draft CR is created.
- **`G2PRegisterHistory`** — abstract ORM base for all per-register history tables.
- **`G2PRegisterHistorySchema{Mnemonic}`** — Pydantic schema that filters change-payload fields into CR history rows.
- **`G2PRegisterHistoryService`** — service responsible for inserting history rows on change-request approval.
- **`subject_internal_record_id`** — denormalised master-subject id on every history row enabling hierarchy-safe version queries.
- **`g2p_register_document_history`** — shared append-only table recording document promotion events (not per-register).
- **`g2p_register_score_history`** — separate table for computed score audit; not register version history.
- **`NO_CHANGE`** — payload action indicating a row was not edited; handled differently for list sections (snapshotted) vs. form sections (skipped).
- **`registerHistory:view`** — permission gate on all version-history read endpoints.
- **AWE `request_id`** — approval-workflow-engine request identifier surfaced alongside version entries in the Staff Portal UI.

## Cross-references

- Registry Change Management (approval transaction that writes history)
- Registry Data Model (registers, sections, and history stub)
- Registry Intake Forms (intake create path that writes history)
- Registry Ingestion Pipeline (partner/async UPDATE path into change requests)
- Registry File Attachments / Document Attachments (document catalog and promotion)
- Registry Features: Version History (product-facing capability summary)
- Staff Portal (Version History UI surface)
- Document storage (catalog and S3)

## Notes for synthesis

- The distinction between version history, workflow audit, and write-operation audit trail is emphasised strongly; entity synthesis for the Registry should maintain this three-way separation rather than conflating them.
- The schema warning that CR history schemas are often thinner than live-register schemas (not all domain columns persisted) is a non-obvious constraint relevant to any entity page describing the Registry data model.
- The `NO_CHANGE` snapshotting behaviour for list sections (whole-section capture) vs. form sections (skip) is a subtle design decision worth surfacing in entity or concept pages on change requests.
- The `PROGRAM_REGISTER` exclusion is stated here but may need cross-checking against the Register Types / Data Model source for consistency.
- Backfill of `subject_internal_record_id` on existing deployments suggests this was a schema evolution — worth flagging if a deployments or migration page exists.
