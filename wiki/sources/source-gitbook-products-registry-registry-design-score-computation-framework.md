---
title: Score Computation Framework — Design Document
type: source
slug: source-gitbook-products-registry-registry-design-score-computation-framework
sources:
  - gitbook/products/registry/registry/design/score-computation-framework.md
related:
  - concept-functional-id-generation
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-ui-widgets
tags:
  - registry
  - gen2
  - score-computation
  - pmt
  - celery
  - design
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: b0f11da3c528cdda25bf106e2e25ab83d09a8bac2d83088c7ad37a4642d580a3
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/score-computation-framework
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/score-computation-framework.md`, a pre-implementation feature design document dated 2026-04-09 for OpenG2P Registry Gen2.

## Summary

Score Computation is a planned asynchronous feature for the OpenG2P Registry Gen2 platform that automatically computes domain-specific scores (e.g. PMT Score, FSF Score) for records in a register whenever an approved Change Request modifies one or more contributing attributes. The design follows the same metadata → trigger → queue → beat/worker → interface/factory → results pattern already used by deduplication and functional ID generation. Core infrastructure lives in `openg2p-registry-gen2-core` and `openg2p-registry-gen2-celery`; computation formulas live exclusively in `openg2p-registry-gen2-extensions`. Score results are persisted to a latest-score table and an immutable history table, and surfaced in the staff portal UI via a new `scores-display` widget. The feature is scoped only to registers with `register_purpose = RegisterPurposeEnum.REGISTER`; program registers and table registers are excluded.

## Key claims

- Score computation triggers on Change Request approval only — not on CR creation — because the domain register table is not updated until approval.
- The computation is fully asynchronous: the approval API returns immediately and a Celery worker computes the score in the background.
- A Celery beat producer (`score_compute_beat_producer`) polls the queue for `PENDING` items every configurable interval (default falls back to `default_beat_producer_frequency`) and dispatches per-item worker tasks.
- Four new database tables are introduced: `g2p_register_score_definitions`, `g2p_score_compute_queue`, `g2p_register_scores`, and `g2p_register_score_history`.
- When a CR is approved, only score definitions whose `contributing_attributes` intersect the approved payload's changed keys are enqueued; unaffected score types are skipped.
- If a `PENDING` queue row already exists for a `(internal_record_id, score_type)` pair, it is upserted rather than duplicated, ensuring the worker always operates on the latest approved state.
- `G2PRegisterScoreHistory` is append-only and immutable, enabling full audit of score changes over time keyed to the triggering CR.
- The `G2PScoreComputeFactory` uses `importlib` to dynamically load compute service classes from `openg2p_registry_extensions.score_compute.services` at runtime, following the naming convention `G2PScoreComputeService<TitleCaseScoreType>`.
- `G2PScoreComputeInterface` defines a single abstract method `compute_score(internal_record_id, contributing_attribute_values, score_config) -> float`; extension packages implement this for each score type.
- The worker is stateless — it reads all required data (attribute snapshot, CR reference) from the queue item and never re-reads the domain register table.
- The worker retries up to 3 times on failure; after exhausting retries the queue item is marked `FAILED`.
- Five new staff portal API endpoints are defined under `/register-data/` and `/register-metadata/`, gated by `registerScore:view` and `registerDefinition:manage` permissions.
- The `scores-display` UI widget renders computed scores in a table and shows a pending badge when a `PENDING` queue item exists for the record.
- Scores are surfaced as a `section-is-core: true` UI section, locked from editing via `SectionBuilder`.
- All four new tables require Alembic migrations registered in `CoreInitializer.migrate_database()`.

## Terminology introduced

- **Score Computation** — the process of automatically deriving a domain-specific numeric score for a registry record when its contributing attributes change via an approved Change Request.
- **PMT Score** — Proxy Means Test score; an example score type whose formula is weight-multiplied income, land area, and household member count.
- **FSF Score** — an additional example score type (formula not specified in this document).
- **contributing_attributes** — the JSON list of field paths in a `G2PRegisterScoreDefinition` that determine which attributes feed into a given score type.
- **score_config** — an optional JSON blob in `G2PRegisterScoreDefinition` that passes implementation-specific configuration (e.g. formula version, weights, external API URL) to the compute service.
- **G2PScoreComputeInterface** — the abstract base class that all score compute implementations must extend.
- **G2PScoreComputeFactory** — the runtime dynamic loader that resolves a `score_type` string to a concrete `G2PScoreComputeInterface` implementation using `importlib`.
- **scores-display** — the new UI widget type that renders computed scores and pending status for a registry record.
- **section-is-core** — a UI schema flag marking a section as platform-managed and non-editable by users via SectionBuilder.
- **RegisterPurposeEnum.REGISTER** — the register purpose value that gates eligibility for score computation; `PROGRAM_REGISTER` and `TABLE` purposes are excluded.

## Cross-references

- OpenG2P Registry Gen2 Core (`openg2p-registry-gen2-core`)
- OpenG2P Registry Gen2 Celery (`openg2p-registry-gen2-celery`)
- OpenG2P Registry Gen2 APIs (`openg2p-registry-gen2-apis`)
- OpenG2P Registry Gen2 UI Widgets (`openg2p-registry-gen2-ui-widgets`)
- OpenG2P Registry Gen2 Extensions (`openg2p-registry-gen2-extensions`)
- Change Request subsystem (`G2PRegisterService.approve_change_request`)
- Deduplication feature (referenced as the pattern this design follows)
- Functional ID generation feature (referenced as the pattern this design follows)
- G2PPayloadEnricherFactory (referenced as the factory pattern model)
- G2PRegisterHistory (referenced as the history table pattern model)
- ProcessStatusEnum (reused from existing codebase for queue status)
- Celery beat producer pattern (referenced as pre-existing pattern)
- Staff portal API
- SectionBuilder (UI schema component)

## Notes for synthesis

- This document is explicitly **pre-implementation** (Status: Design / Pre-implementation, dated 2026-04-09). No code exists yet; all file paths and class names are design-time proposals, not verified artefacts.
- `G2PRegisterScoreHistory` is labelled "recommended" rather than mandatory, so it may be omitted in the actual implementation.
- The document does not specify the FSF Score formula; only PMT Score has an example implementation.
- The polling interval for the beat producer defaults to `default_beat_producer_frequency` if `score_compute_beat_producer_frequency` is unset — the concrete value of that default is not stated here.
- The mechanism for surfacing a pending-badge in the `scores-display` widget (polled secondary data source vs. SSE) is left unresolved ("polled via a secondary data source or SSE").
- The document states `G2PScoreComputeFactory` mirrors `G2PPayloadEnricherFactory` exactly — future entity synthesis should verify that factory exists and the pattern is indeed consistent.
- The upsert key for `G2PRegisterScore` is `(internal_record_id, score_type)` but the primary key is a separate `score_id` UUID — the document states the `score_id` remains stable across recomputations, which is a non-obvious invariant worth capturing in entity pages.
