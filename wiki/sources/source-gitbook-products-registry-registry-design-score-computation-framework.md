---
title: 'Source: Score Computation Framework (Registry Gen2 Design)'
type: source
slug: source-gitbook-products-registry-registry-design-score-computation-framework
sources:
  - gitbook/products/registry/registry/design/score-computation-framework.md
related: []
tags:
  - registry
  - score-computation
  - pmt
  - fsf
  - celery
  - async
  - design
  - gen2
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: b0f11da3c528cdda25bf106e2e25ab83d09a8bac2d83088c7ad37a4642d580a3
---
## Origin

GitBook design document at `gitbook/products/registry/registry/design/score-computation-framework.md`, dated 2026-04-09, covering the Score Computation feature for OpenG2P Registry Gen2.

## Summary

Score Computation is an asynchronous, extensible feature for OpenG2P Registry Gen2 that automatically computes domain-specific scores (e.g. PMT Score, FSF Score) for registry records whenever a Change Request that touches contributing attributes is approved. The design follows the same metadata → trigger → queue → beat/worker → interface/factory → results pattern used by deduplication and functional ID generation. Infrastructure lives entirely in core and celery repositories; the actual computation formulas live in extensions. Four new database tables are introduced: `g2p_register_score_definitions`, `g2p_score_compute_queue`, `g2p_register_scores`, and `g2p_register_score_history`. The feature is scoped exclusively to registers with `register_purpose = REGISTER` (not `PROGRAM_REGISTER` or `TABLE`), and score computation is triggered only on Change Request approval, never on direct writes.

## Key claims

- Score computation is available only for registers with `register_purpose = RegisterPurposeEnum.REGISTER`; registers with purpose `PROGRAM_REGISTER` or `TABLE` are excluded.
- Every insert or update to a domain register table is mediated through a Change Request; score computation therefore triggers on Change Request approval, not on CR creation.
- The feature is fully asynchronous: the approval API returns immediately and score computation happens in the background via a Celery worker.
- `G2PRegisterScoreDefinition` stores the score types configured for a register and which attributes contribute to each score; a unique constraint enforces one definition per `(register_id, score_type)` pair.
- `G2PScoreComputeQueue` stores one queue item per `(internal_record_id, score_type)` per trigger event; when a PENDING item already exists for a pair, it is upserted (refreshed) rather than duplicated.
- The queue item captures a snapshot of contributing attribute values at CR approval time, so the worker never needs to re-read the domain register table.
- `G2PRegisterScore` stores the latest computed score per `(internal_record_id, score_type)` and is upserted on every computation.
- `G2PRegisterScoreHistory` is append-only and enables auditing score changes over time with the triggering CR identified.
- `G2PScoreComputeFactory` uses `importlib` to dynamically load compute service implementations from `openg2p_registry_extensions.score_compute.services` at runtime, keyed by `score_type` (e.g. `PMT_SCORE` → `G2PScoreComputeServicePmtScore`).
- The beat producer polls PENDING queue items on a configurable frequency and transitions them to PROCESSING before dispatching to the worker; the worker retries up to 3 times on failure and marks the item FAILED if all retries are exhausted.
- Five new staff portal API endpoints are defined: `get_scores`, `get_score_history`, `get_score_definitions`, `create_score_definition`, and `update_score_definition`.
- A new `scores-display` UI widget renders a read-only table of computed scores and shows a pending badge while computation is in progress.
- Scores are surfaced as a "core section" in the UI schema (flagged `section-is-core: true`), hidden/locked from user configuration via `SectionBuilder`.
- All four new tables require Alembic migrations added to `CoreInitializer.migrate_database()`.

## Terminology introduced

- **Score Computation** — the async process of computing a domain-specific numeric score for a registry record based on contributing attribute values, triggered by Change Request approval.
- **PMT Score** — Proxy Means Test score; an example domain score computed from attributes such as income, land area, and household member count using configurable weights.
- **FSF Score** — an example domain score type alongside PMT Score; formula not detailed in this document.
- **Contributing attributes** — the set of field paths on a register record whose values feed into a score computation, configured per score definition.
- **`G2PRegisterScoreDefinition`** — the model storing score type configuration (contributing attributes, optional config) for a register.
- **`G2PScoreComputeQueue`** — the async processing queue that holds pending and in-progress score compute tasks.
- **`G2PRegisterScore`** — the model storing the latest computed score per record per score type.
- **`G2PRegisterScoreHistory`** — the append-only audit table recording every score computation event.
- **`G2PScoreComputeInterface`** — the abstract base class that extension implementations must implement, exposing a single `compute_score()` method.
- **`G2PScoreComputeFactory`** — the runtime loader that maps `score_type` strings to concrete compute service implementations via `importlib`.
- **`score_compute_beat_producer`** — the Celery beat task that polls PENDING queue items and dispatches workers.
- **`score_compute_worker`** — the Celery worker task that executes a single score computation and persists the result.
- **`scores-display` widget** — the read-only UI widget that fetches and displays computed scores for a registry record.
- **Core section** — a UI section managed by the registry platform (flagged `section-is-core: true`) and not configurable by users via `SectionBuilder`.
- **`RegisterPurposeEnum.REGISTER`** — the register purpose value that enables score computation; `PROGRAM_REGISTER` and `TABLE` purposes are excluded.

## Cross-references

- OpenG2P Registry Gen2 core module (`openg2p-registry-gen2-core`)
- OpenG2P Registry Gen2 Celery module (`openg2p-registry-gen2-celery`)
- OpenG2P Registry Gen2 APIs module (`openg2p-registry-gen2-apis`)
- OpenG2P Registry Gen2 UI Widgets module (`openg2p-registry-gen2-ui-widgets`)
- OpenG2P Registry Gen2 Extensions module (`openg2p-registry-gen2-extensions`)
- Change Request approval workflow in `G2PRegisterService`
- Deduplication beat producer pattern (referenced as the structural template)
- Functional ID generation queue pattern (referenced as the structural template)
- `G2PRegisterHistory` (referenced as the pattern for score history)
- `G2PPayloadEnricherFactory` (referenced as the structural template for the factory)
- Celery beat schedule in `openg2p-registry-celery-beat-producers`
- Alembic migration system via `CoreInitializer.migrate_database()`
- Staff portal UI and `SectionBuilder`

## Notes for synthesis

- This document is explicitly tagged **Design / Pre-implementation** (status as of 2026-04-09); none of the described code necessarily exists in the repository yet. Entity and concept pages derived from this source should flag claims as pre-implementation.
- `G2PRegisterScoreHistory` is described as "recommended" rather than mandatory; implementers may choose to omit it.
- The FSF Score computation formula is not described in this document — only its existence as a score type is noted. Any entity page for FSF Score computation would have low confidence without a separate source.
- The upsert behaviour for `G2PRegisterScore` states the `score_id` remains stable across recomputations, but the mechanism for this upsert (e.g. ON CONFLICT clause) is not specified — synthesis should flag this as an implementation detail to confirm.
- The document states the beat producer runs "every ~20 seconds" in the end-to-end flow diagram, but the actual frequency is configurable via `score_compute_beat_producer_frequency` (falling back to `default_beat_producer_frequency`); the 20-second value is illustrative only.
- The worker uses `asyncio.get_event_loop().run_until_complete()` to call the async `compute_score()` method from a synchronous Celery task — this pattern may have compatibility issues depending on the runtime environment and is worth flagging for review.
- No authentication or authorisation design is described for the score definition management endpoints beyond the permission strings (`registerScore:view`, `registerDefinition:view`, `registerDefinition:manage`).
