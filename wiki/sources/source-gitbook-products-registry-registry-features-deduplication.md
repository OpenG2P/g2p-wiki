---
title: 'Source: Deduplication (Registry Features)'
type: source
slug: source-gitbook-products-registry-registry-features-deduplication
sources:
  - gitbook/products/registry/registry/features/deduplication.md
related: []
tags:
  - registry
  - deduplication
  - celery
  - async
  - matching
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 65cef46adb67dcf70788e7558cfc57cb8065cf3e8ea30738aa2fe0149b704c5c
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/deduplication
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/deduplication.md`, describing the deduplication feature of the OpenG2P Registry.

## Summary

The Registry supports per-register, fully configurable deduplication that can be toggled on or off without code changes. Each register has an independent match threshold and a field-level schema specifying which fields participate, what matching algorithm to use, and how fields are weighted. Detection runs in two passes — against already-approved records and against pending submissions — both asynchronously via Celery workers dispatched by a periodic beat producer. Results are stored at field-level granularity to support staff review decisions. The architecture is designed for horizontal scale: dedup throughput is controlled by adding workers, and the domain service is extensible per register type via subclassing.

## Key claims

- Deduplication is toggled per register via a boolean flag (`POST /update_dedup_is_enabled`), with no restart required; when disabled, no Celery tasks are queued.
- Each register has a `dedup_threshold_score` (0–100) controlling how strict matching is (`POST /update_dedup_threshold_score`).
- Field-level dedup schema is fully API-driven (`POST /update_deduplicate_schema`); fields specify match type, weight, per-field similarity threshold, and range tolerance.
- Five match types are supported: EXACT (case-insensitive equality), FUZZY (edit-distance via `SequenceMatcher`), PHONETIC (first-three-character prefix heuristic), NUMERIC_RANGE (±tolerance), and DATE_RANGE (±day window).
- Each submission is checked in two independent passes: vs. approved records in the register, and vs. other pending (unapproved) submissions.
- Both passes run as separate Celery tasks with separate status tracking; submissions may be flagged by one, both, or neither pass.
- Dedup does not block submission acceptance; jobs are queued asynchronously and beat producers batch-dispatch workers on a periodic schedule.
- Workers retry up to 3 times on failure; failure reasons are recorded on the submission record.
- For intake forms, workers delete existing results before re-running, making retries idempotent.
- Match results include a `field_matches` JSON object per flagged pair, containing incoming value, candidate value, per-field score, and match type used.
- Core scoring logic lives in `G2PRegisterDomainService`; subclasses can override `construct_search_text()` and `construct_record_name()` for non-standard data shapes without changing the dedup pipeline.
- New register types are added by registering a new mnemonic in the domain factory — no dedup pipeline changes needed.

## Terminology introduced

- **dedup_threshold_score** — per-register integer (0–100) controlling minimum overall similarity score required for a candidate pair to be flagged.
- **EXACT / FUZZY / PHONETIC / NUMERIC_RANGE / DATE_RANGE** — the five field-level match type strategies available in the dedup schema.
- **Dual-pass detection** — the pattern of checking a new submission against both approved records ("vs. Register") and pending submissions ("vs. Pending Submissions") independently.
- **Beat producers** — periodic Celery beat tasks that query for submissions with PENDING dedup status and dispatch worker tasks in batches.
- **field_matches** — JSON object stored per flagged match containing per-field comparison detail for staff review.
- **G2PRegisterDomainService** — base domain service class that owns the dedup scoring logic; extensible via subclassing.
- **domain factory** — mechanism that loads the correct domain service subclass by register mnemonic.

## Cross-references

- Registry change requests and intake forms (submissions that enter the dedup pipeline)
- Celery (async task queue used for dedup workers and beat producers)
- Staff portal API (surface through which dedup configuration is managed)
- Registry design document at `../design/deduplication.md` (linked from source as further reading)

## Notes for synthesis

- The PHONETIC match type is described as a first-three-character prefix heuristic, not a standard phonetic algorithm (e.g. Soundex/Metaphone) — this is worth flagging as a potential limitation.
- The source does not describe how the two passes' results are combined or displayed together to staff reviewers — whether a submission flagged by both passes shows a merged view or separate entries is unclear.
- No mention of what happens to dedup results when a submission is rejected by staff (whether results are cleaned up).
- The `dedup_threshold_score` appears to be a single overall score threshold; the source does not clarify whether per-field similarity thresholds can independently gate a field's contribution to the overall score in addition to the threshold check.
