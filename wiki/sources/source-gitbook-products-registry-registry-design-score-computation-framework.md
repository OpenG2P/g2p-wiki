---
title: Score Computation Framework — Registry Gen2 Feature Design
type: source
slug: source-gitbook-products-registry-registry-design-score-computation-framework
sources:
  - gitbook/products/registry/registry/design/score-computation-framework.md
related:
  - entity-registry-platform
tags:
  - registry
  - score-computation
  - pmt
  - celery
  - design-doc
  - gen2
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: b0f11da3c528cdda25bf106e2e25ab83d09a8bac2d83088c7ad37a4642d580a3
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/score-computation-framework
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/score-computation-framework.md` — a pre-implementation feature design document for Score Computation in OpenG2P Registry Gen2, dated 2026-04-09.

## Summary

Score Computation is a planned asynchronous feature for Registry Gen2 that automatically computes domain-specific numeric scores (e.g. PMT Score, FSF Score) for register records whenever a Change Request that touches contributing attributes is approved. The design reuses the same metadata → trigger → queue → beat/worker → interface/factory → results pipeline pattern already used by deduplication and functional ID generation. Core repositories provide all infrastructure; domain-specific computation logic is isolated entirely in the extensions layer. The feature spans five repositories: core (models, interface, factory, service), celery (beat producer, worker), APIs (staff portal endpoints), ui-widgets (scores-display widget), and extensions (concrete compute implementations). The design document is at pre-implementation / design status as of its date.

## Key claims

- Score computation is restricted to registers with `register_purpose = RegisterPurposeEnum.REGISTER`; registers with purpose `PROGRAM_REGISTER` or `TABLE` are excluded.
- Every domain register write is mediated through a Change Request; score computation therefore triggers at CR approval time, not at CR creation.
- Computation is fully asynchronous: the approval API returns immediately, and scoring runs in the background via a Celery worker.
- Four new database tables are introduced in core: `g2p_register_score_definitions`, `g2p_score_compute_queue`, `g2p_register_scores`, and `g2p_register_score_history` (recommended).
- `G2PScoreComputeQueue` uses upsert semantics for PENDING rows: when a second CR approval fires for the same `(internal_record_id, score_type)` before the worker runs, the existing PENDING row is refreshed rather than duplicated.
- `G2PRegisterScore` stores the latest score per `(internal_record_id, score_type)` and is upserted on every computation; `score_id` remains stable across recomputations.
- `G2PRegisterScoreHistory` is append-only and enables "how has score X changed over time and which CR caused each change?" queries.
- The trigger is inserted inside `G2PRegisterService.approve_change_request()`, after the domain record and history snapshot have been written.
- Enqueue logic only fires for a given score definition if at least one key in the approved payload intersects with the definition's `contributing_attributes`; unaffected score types are skipped.
- The attribute snapshot stored in the queue captures the full set of contributing attribute values at approval time (not just changed values), so the worker never needs to re-read the domain table.
- `G2PScoreComputeFactory` uses `importlib` to load compute service classes from `openg2p_registry_extensions.score_compute.services` at runtime; the naming convention maps `PMT_SCORE` → `G2PScoreComputeServicePmtScore`.
- The beat producer follows the same pattern as `deduplication_register_beat_producer.py`; it transitions PENDING → PROCESSING before dispatching to the worker.
- The worker retries up to three times on failure; after exhausting retries the queue item is set to FAILED.
- The staff portal API exposes five new POST endpoints under `/register-data/` and `/register-metadata/`, all gated by `registerScore:view` or `registerDefinition:manage` permissions.
- The UI introduces a `scores-display` widget and a `section-is-core: true` flag on sections managed by the registry platform, preventing user editing via `SectionBuilder`.
- All four new tables require Alembic migrations added to `CoreInitializer.migrate_database()`.

## Terminology introduced

- **PMT Score** — Proxy Means Test score; a numeric welfare/poverty proxy score computed from weighted household attributes such as income, land area, and household member count.
- **FSF Score** — Financial Stability Factor score; a second illustrative score type alongside PMT in this design.
- **Score Definition** (`G2PRegisterScoreDefinition`) — configuration record per register specifying which score type to compute and which attributes contribute to it.
- **Score Compute Queue** (`G2PScoreComputeQueue`) — async work-queue table that holds pending and in-flight score computation jobs.
- **Score History** (`G2PRegisterScoreHistory`) — immutable, append-only audit table of every score computed for a record over time.
- **Contributing attributes** — the set of field paths on a domain record whose values feed into a score; defined per score definition and used to decide whether a given CR approval should trigger recomputation.
- **`score_type`** — string key (e.g. `"PMT_SCORE"`) used as the factory lookup key to load the correct compute service implementation.
- **`score_config`** — JSON blob stored on a score definition, passed verbatim to the compute service for implementation-specific parameters (e.g. formula weights, external API URL).
- **`section-is-core`** — UI schema flag marking a section as platform-managed and non-editable by end users through `SectionBuilder`.
- **`scores-display` widget** — new UI widget that renders the latest computed scores for a record and shows a pending badge when computation is in progress.
- **Beat producer** — a Celery periodic task that polls the queue for PENDING items and dispatches them to compute workers.

## Cross-references

- openg2p-registry-gen2-core — owns the new models, interface, factory, and core service
- openg2p-registry-gen2-celery — owns the beat producer and worker
- openg2p-registry-gen2-apis — owns the staff portal API controller for score endpoints
- openg2p-registry-gen2-ui-widgets — owns the `scores-display` widget
- openg2p-registry-gen2-extensions — owns concrete PMT and FSF compute service implementations
- G2PRegisterService — the existing service whose `approve_change_request()` method is extended to enqueue score computations
- G2PFunctionalIdGenerationQueue — the existing queue model whose pattern is replicated here
- G2PPayloadEnricherFactory — the existing factory whose pattern is replicated for `G2PScoreComputeFactory`
- G2PRegisterHistory — the existing history table whose append-only pattern is replicated for `G2PRegisterScoreHistory`
- ProcessStatusEnum — existing enum (PENDING / PROCESSING / COMPLETED / FAILED) reused for queue status
- Alembic / CoreInitializer — migration infrastructure that must be extended for the four new tables
- Celery beat schedule — must be extended with `score_compute_beat_producer` entry

## Notes for synthesis

- This is a **design document, not implemented code** (status: Design / Pre-implementation as of 2026-04-09). Entity pages for the registry gen2 repositories should note that score computation is planned/in-design, not yet shipped.
- The document does not specify which version or release cycle this feature targets; that context is absent.
- `G2PRegisterScoreHistory` is marked "recommended" in the design — it may or may not be included in the final implementation.
- The document provides concrete Python and TypeScript code snippets, but these are design artefacts, not production code; synthesis should treat them as specifying intent rather than confirmed implementation detail.
- The upsert semantics on `G2PScoreComputeQueue` (refresh PENDING row rather than insert duplicate) are a subtle correctness constraint that entity pages for the celery and core repositories should surface.
- The factory's `importlib`-based dynamic loading creates a runtime coupling between core and extensions that is invisible to static analysis — worth noting in any entity page that covers the extensions namespace.
- No mention of pagination or limits on `get_score_history` — a potential gap if registers accumulate many CR approvals per record.
