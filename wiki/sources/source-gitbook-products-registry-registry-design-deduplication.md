---
title: Deduplication — Registry Design
type: source
slug: source-gitbook-products-registry-registry-design-deduplication
sources:
  - gitbook/products/registry/registry/design/deduplication.md
related: []
tags:
  - registry
  - deduplication
  - celery
  - change-management
  - intake-forms
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 9e496f513b2abe5929dda1869a30d630b11b34bf6bad1cf345da15e0245cf680
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/deduplication
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/deduplication.md`, describing the deduplication engine design for the OpenG2P Registry Gen2 system.

## Summary

Deduplication in Registry Gen2 is a non-blocking, asynchronous process that detects potential duplicate records before changes are committed. When a change request or intake form submission arrives, Celery workers run two independent passes — one against approved register records and one against other pending submissions — using a configurable, weighted field-matching algorithm. Each register has its own `deduplicate_schema` (stored on `G2PRegisterSchema`) that specifies which fields to compare, the match type (EXACT, FUZZY, PHONETIC, NUMERIC_RANGE, DATE_RANGE), per-field weights, and similarity thresholds. A two-phase approach separates candidate retrieval (broad DB query using pg_trgm GIN indexes) from precise scoring (weighted average formula), keeping database queries simple while enabling nuanced matching. Results above the register-level `dedup_threshold_score` are stored with field-level detail for staff review before approval.

## Key claims

- Deduplication is non-blocking: submissions are accepted immediately and dedup runs asynchronously in the background via Celery beat producers and workers.
- Two independent passes run per submission: vs. approved register records (`deduplication_register_status` / `deduplication_status_vs_register`) and vs. other pending submissions (`deduplication_change_request_status` / `deduplication_status_vs_intake_forms`).
- Overall match score formula: `Σ(field_similarity × field_weight) / Σ(field_weights) × 100`; a field only contributes if its per-field similarity meets `similarity_threshold`.
- Five supported match types: EXACT (equality), FUZZY (SequenceMatcher ratio), PHONETIC (3-char prefix), NUMERIC_RANGE (±tolerance), DATE_RANGE (±days, with partial score of 0.8 within range).
- Candidate retrieval uses PostgreSQL `pg_trgm` with a GIN index on a `search_text` column that concatenates all searchable field values; the ILIKE queries cast a wide net, then precise scoring narrows results.
- The `search_text` value is constructed by `construct_search_text()` on the register-specific domain service subclass and updated on each change request approval.
- Change request payloads carry a `search_text` GIN index to enable fast vs-pending-submissions lookup against the unstructured payload column.
- Dedup schema is configurable via `POST /update_deduplicate_schema` without code changes; base class reads the schema dynamically at runtime — domain subclasses need not override dedup methods.
- Worker status lifecycle: `PENDING → INPROGRESS → COMPLETED` or `FAILED`; workers retry up to 3 times on failure.
- Intake form workers delete existing results before re-running to remain idempotent on retry.
- Results are stored in four tables: `DeduplicationRegisterResult`, `DeduplicationChangerequestResult`, `DeduplicationIntakeFormRegisterResult`, `DeduplicationIntakeFormIntakeFormResult`.
- Each result record includes `match_score`, `field_matches` (per-field similarity detail as JSON), and foreign keys to both the incoming submission and the matched candidate.

## Terminology introduced

- **dedup_threshold_score** — register-level minimum overall score (0–100) required to flag and store a potential duplicate match.
- **similarity_threshold** — per-field minimum similarity value for a field to contribute to the overall score.
- **DeduplicationFieldConfig** — the schema element describing a single field's match type, weight, and thresholds.
- **search_text** — a concatenated string column on register tables (and change request payload) used as the target for GIN trigram indexing.
- **construct_search_text()** — domain service method responsible for building the `search_text` value for a record.
- **beat producer** — Celery periodic task that picks up PENDING dedup jobs and dispatches worker tasks.
- **vs. register pass** — dedup comparison of an incoming submission against already-approved register records.
- **vs. pending submissions pass** — dedup comparison of an incoming submission against other not-yet-approved change requests or intake forms.

## Cross-references

- Registry Gen2 core module (owns `G2PRegisterSchema`, `G2PRegisterDefinition`, change request and intake form models)
- Registry Gen2 Celery worker component (runs dedup tasks asynchronously)
- Staff Portal (surfaces dedup results for human review before approval)
- Change request management subsystem (`deduplication_register_status`, `deduplication_change_request_status` fields)
- Intake form management subsystem (`deduplication_status_vs_register`, `deduplication_status_vs_intake_forms` fields)
- PostgreSQL `pg_trgm` extension (required infrastructure dependency)

## Notes for synthesis

- The source explicitly states that domain service subclasses do not need to override dedup methods — this is a notable design constraint worth capturing in the entity page for Registry Gen2 Core to distinguish it from other extensibility points.
- The DATE_RANGE match type has a partial score of 0.8 for "within range but not exact" — an asymmetry relative to NUMERIC_RANGE which only gives 1.0 for exact; worth noting as a potential source of confusion for implementers configuring mixed date/numeric schemas.
- The `G2PRegisterSchema.deduplicate_schema` field stores the config as a JSON array — the entity page should note this is schema-per-register, not global, when characterising the data model.
- No mention of audit trail or logging for dedup runs beyond the stored result tables — a potential gap to surface in the research queue if audit requirements come up.
