---
title: Score Computation Framework — Feature Design Document
type: source
slug: source-gitbook-products-registry-registry-design-score-computation-framework
sources:
  - gitbook/products/registry/registry/design/score-computation-framework.md
related: []
tags:
  - registry
  - score-computation
  - celery
  - async
  - pmt
  - fsf
  - design
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: c2cca67e89bd7b831eaafc4165761c8e6c94ba38fa13d0cbd47c62cf55faa2a2
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/score-computation-framework
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/score-computation-framework.md`, a pre-implementation feature design document for Score Computation in OpenG2P Registry Gen2, dated 2026-04-09.

## Summary

Score Computation is an asynchronous, extensible feature for the OpenG2P Registry that automatically computes domain-specific scores (e.g. PMT Score, FSF Score) for registry records whenever a Change Request touching one or more contributing attributes is approved. The design deliberately follows the same metadata → trigger → queue → beat/worker → interface/factory → results pattern already used by deduplication and functional ID generation. Core (`registry-platform/core` and `registry-platform/celery`) provides all infrastructure — models, queue, beat producer, worker, interface, and factory — while domain extensions supply only the concrete computation formula. The feature spans five repositories: core, celery, apis, ui-widgets, and the registry's own extension package. The document is a design specification, not yet implemented.

## Key claims

- Score computation triggers exclusively on Change Request approval, not on CR creation or direct table writes; there are no direct writes to domain register tables — all inserts/updates go through CRs.
- Score computation is restricted to registers with `register_purpose = RegisterPurposeEnum.REGISTER`; `PROGRAM_REGISTER` and `TABLE` purpose registers are excluded.
- The queue model (`G2PScoreComputeQueue`) stores a snapshot of contributing attribute values at CR approval time, so the Celery worker never needs to re-read the domain register table.
- When a PENDING queue item already exists for a `(internal_record_id, score_type)` pair, it is upserted (refreshed) rather than duplicated, ensuring the worker always computes on the most recent approved state.
- `G2PRegisterScore` holds the latest score per `(internal_record_id, score_type)` and is upserted on every computation; the `score_id` PK remains stable across recomputations.
- `G2PRegisterScoreHistory` is append-only and provides a full audit trail of score changes keyed to the triggering CR, following the same pattern as `G2PRegisterHistory`.
- The factory (`G2PScoreComputeFactory`) uses `importlib` to dynamically load the concrete compute service from `openg2p_registry_extensions.score_compute.services` at runtime, using a naming convention derived from `score_type` (e.g. `"PMT_SCORE"` → `G2PScoreComputeServicePmtScore`).
- The Celery beat producer polls for PENDING queue items on a configurable frequency (`score_compute_beat_producer_frequency`) and transitions them to PROCESSING before dispatching workers.
- Workers retry up to 3 times on failure; exhausted retries transition the queue item to FAILED.
- Five new staff-portal API endpoints are added (all POST, RPC-shaped), gated by `registerScore:view` and `registerDefinition:manage` permissions.
- A new `scores-display` UI widget renders computed scores as a read-only table and polls for PENDING state to show a spinner badge.
- Scores sections in the UI are marked `section-is-core: true` to prevent user editing via `SectionBuilder`.
- Four new tables require Alembic migrations: `g2p_register_score_definitions`, `g2p_score_compute_queue`, `g2p_register_scores`, `g2p_register_score_history`.

## Terminology introduced

- **Score Computation** — asynchronous background process that derives a numeric score for a registry record from a set of contributing attributes, triggered by CR approval.
- **PMT Score** — Proxy Means Test score; an example domain-specific score type implemented in the extension package.
- **FSF Score** — an example second score type alongside PMT Score.
- **G2PRegisterScoreDefinition** — model that stores which score types are configured for a register and which attributes contribute to each.
- **G2PScoreComputeQueue** — async processing queue that holds one item per `(internal_record_id, score_type)` trigger event, including a snapshot of contributing attribute values.
- **G2PRegisterScore** — model holding the latest computed score per record per score type (upserted).
- **G2PRegisterScoreHistory** — append-only audit table for every score computation event.
- **G2PScoreComputeInterface** — abstract base class that extension packages implement with a `compute_score()` method.
- **G2PScoreComputeFactory** — runtime loader that resolves `score_type` strings to concrete compute service classes via `importlib`.
- **score_compute_beat_producer** — Celery beat task that polls PENDING queue items and dispatches workers.
- **score_compute_worker** — Celery worker task that executes computation, persists results, and handles retries.
- **contributing_attributes** — JSON list of field paths (e.g. `["income", "assets.land_area"]`) stored in `G2PRegisterScoreDefinition` that define which attribute changes trigger a given score recomputation.
- **scores-display widget** — new read-only UI widget that renders computed scores for the current record.
- **section-is-core** — UI schema flag that marks a section as platform-managed and prevents `SectionBuilder` from exposing it for editing.
- **ProcessStatusEnum** — existing codebase enum reused for queue item states: PENDING, PROCESSING, COMPLETED, FAILED.

## Cross-references

- OpenG2P Registry Gen2 (registry-platform)
- registry-platform/core/openg2p-registry-core
- registry-platform/celery
- registry-platform/apis / openg2p-registry-staff-portal-api
- registry-platform/ui/ui-widgets
- Registry extension package (`openg2p-registry-{domain}-extension`)
- Change Request approval flow (`G2PRegisterService.approve_change_request`)
- Deduplication framework (referenced as prior art for the beat/worker pattern)
- Functional ID generation framework (referenced as prior art for the queue pattern)
- `G2PRegisterHistory` (referenced as prior art for append-only history pattern)
- `G2PPayloadEnricherFactory` (referenced as the model for `G2PScoreComputeFactory`)
- Alembic / `CoreInitializer.migrate_database()`
- Celery beat schedule (`openg2p-registry-celery-beat-producers`)

## Notes for synthesis

- This is a **design/pre-implementation document** (status as of 2026-04-09); no code has been merged. Any entity page for the registry core or celery service should treat these as planned additions, not confirmed live behaviour.
- The document includes full Python model and class-body code. These are design artefacts, not extracted from a running codebase — treat column definitions and method signatures as intended, not verified.
- The upsert behaviour for `G2PScoreComputeQueue` (refresh PENDING rather than insert duplicate) is a non-obvious invariant worth surfacing on the registry entity page: rapid successive CR approvals for the same record/score-type do not create unbounded queue growth.
- The attribute snapshot in the queue decouples worker execution from domain table reads — this is a deliberate design choice with resilience implications (the worker can run even if the domain table is temporarily unavailable).
- The `section-is-core` UI flag is new vocabulary not previously seen in other sources; the entity or concept synthesis pass should check whether this flag exists in the current UI codebase or is being introduced here.
- The design references `RegisterPurposeEnum.REGISTER` vs `PROGRAM_REGISTER` vs `TABLE` — this enum is worth capturing in a concept or entity page for the registry if not already present.
