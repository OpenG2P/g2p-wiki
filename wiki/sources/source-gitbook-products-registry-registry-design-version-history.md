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
  - change-management
  - data-model
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: 8211e745bd3243362df049642fdd6891d7391353fb9d8c3d8448f24e3867c573
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/version-history
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/version-history.md`, part of the OpenG2P Registry design series.

## Summary

The registry maintains append-only version history by writing per-register snapshot rows whenever a change is committed — either via change-request approval or intake-form ingest. Each domain register has a paired history table (e.g. `g2p_register_farmers` → `g2p_register_history_farmers`) that extends an abstract ORM base `G2PRegisterHistory`. Version history is explicitly distinguished from workflow audit (who approved) and write-operation audit trails (JWT injection). Program application registers are excluded from history tracking. A separate shared table (`g2p_register_document_history`) handles supporting-document promotion events, and `g2p_register_score_history` handles computed score history — neither is part of register row history. Subject-scoped querying is enabled by denormalising `subject_internal_record_id` onto every history row so deleted child records remain discoverable.

## Key claims

- Every approved mutation to a primary or child register writes an append-only snapshot; history rows are written at commit time (approval or ingest), not at draft creation.
- The per-register history table naming convention is `g2p_register_history_{plural}`, paired with each live `g2p_register_{plural}` table.
- Change-request history rows are built from the validated change payload filtered through `G2PRegisterHistorySchema{Mnemonic}`; `NO_CHANGE` items are skipped.
- Intake ingest history rows copy overlapping columns from the live row after upsert; `change_request_id` is NULL and `submission_id` is set instead.
- `subject_internal_record_id` is denormalised onto every history row to preserve version-history queryability after child deletions; existing deployments backfilled this field.
- `PROGRAM_REGISTER` purpose registers do not receive history inserts.
- Supporting-document promotion events are recorded in the shared `g2p_register_document_history` table, not in per-register row history twins.
- Computed scores are tracked in `g2p_register_score_history` (separate from register version history).
- Intake-only history rows (null `change_request_id`) appear in date/raw history queries but do not increment the version count returned by `get_number_of_versions`, which counts unique non-null CR ids only.
- Four Staff Portal read APIs expose version history: `get_number_of_versions`, `get_version_dates`, `get_versions_for_a_date`, and `get_record_history`; all require the `registerHistory:view` permission.
- History tables are created by the domain extension's `create_migrate()` call; no per-domain history service is needed for default CR and intake paths.
- History schema classes may be thinner than live register schemas; CR history stores base fields plus person/geo when included, whereas intake history is closer to a full live-row dump.

## Terminology introduced

- **Version history** — append-only record of what a register row looked like when a change was committed; distinct from workflow audit and write-operation audit trails.
- **`G2PRegisterHistory`** — abstract ORM base for per-register history tables.
- **`G2PRegisterHistory{Mnemonic}`** — domain-specific history ORM class (e.g. `G2PRegisterHistoryFarmer`).
- **`G2PRegisterHistorySchema{Mnemonic}`** — Pydantic filter applied to change payloads when building CR history rows.
- **`G2PRegisterHistoryService`** — service that inserts history rows on change-request approval.
- **`g2p_register_document_history`** — shared append-only table for supporting-document promotion events.
- **`g2p_register_score_history`** — separate append-only table for computed score history.
- **`subject_internal_record_id`** — denormalised master-subject id on history rows, enabling version queries after child deletions.
- **Commit-time snapshot** — history row written when a change is approved or intake is ingested, not when a draft is created.
- **Per-register twins** — each domain register has a matching history table at `g2p_register_history_{plural}`.

## Cross-references

- Registry Data Model (registers, sections, and history stub)
- Change Management (approval transaction that writes history)
- File Attachments (document catalog and promotion)
- Intake Forms (intake create path and ingest worker)
- Ingestion Pipeline (partner / async UPDATE path into change requests)
- Version History Features page (product-facing capability summary)
- Staff Portal (Version History UI surface on record pages)
- Approval Workflow Engine (AWE `request_id` enriched in `get_versions_for_a_date`)

## Notes for synthesis

- The source distinguishes three overlapping audit mechanisms (version history, workflow audit, write-operation audit trail) but does not fully document the other two here; entity synthesis should note this three-way split and link to whichever source covers the other two.
- The "thinner history schema" caveat (ORM inherits full domain columns but Pydantic schema is narrower) is a potential source of confusion for implementors — worth surfacing explicitly in entity or concept pages that discuss CR history.
- The backfill note for `subject_internal_record_id` implies there was a prior design without this field; the migration/backfill approach is not detailed here.
- `get_number_of_versions` counting only non-null `change_request_id` values means intake-only records show zero versions in that count despite having history rows — a subtle behavioural gap worth flagging in any concept page on version history.
