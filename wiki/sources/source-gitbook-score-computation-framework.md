---
title: "Score Computation Framework — Registry Gen2 Feature Design"
type: source
slug: source-gitbook-score-computation-framework
sources: [gitbook/products/registry/registry/design/score-computation-framework.md]
related: []
tags: [registry, score-computation, pmt, celery, async, design, gen2]
created: 2026-05-01
updated: 2026-05-01
confidence: medium
---

## Origin

GitBook design document at `gitbook/products/registry/registry/design/score-computation-framework.md`, dated 2026-04-09, describing the Score Computation feature for OpenG2P Registry Gen2.

## Summary

Score Computation is a pre-implementation feature design for OpenG2P Registry Gen2 that automatically computes domain-specific scores (e.g. PMT Score, FSF Score) for registry records whenever a Change Request that touches one or more contributing attributes is approved. The feature is fully asynchronous, using a Celery beat-producer/worker pipeline, and follows the same metadata → trigger → queue → beat/worker → interface/factory → results pattern already used by deduplication and functional ID generation. Infrastructure (models, interface, factory, queue, worker) lives in the core and celery repositories; actual computation formulas live exclusively in the extensions repository. Four new database tables are introduced, and the feature is restricted to registers with `register_purpose = RegisterPurposeEnum.REGISTER`.

## Key claims

- Score computation is available only for registers with `register_purpose = RegisterPurposeEnum.REGISTER`; registers with purpose `PROGRAM_REGISTER` or `TABLE` are explicitly excluded.
- Every insert or update to a domain register table is mediated through a Change Request; score computation therefore triggers on Change Request approval, not on CR creation or direct writes.
- The approval API returns immediately; score computation is handled asynchronously by a Celery worker.
- Four new tables are required: `g2p_register_score_definitions`, `g2p_score_compute_queue`, `g2p_register_scores`, and `g2p_register_score_history`.
- `G2PRegisterScoreHistory` is append-only and enables auditing "how has this record's score changed over time and which CR caused each change?"
- The queue applies upsert behaviour: when a PENDING row already exists for a `(internal_record_id, score_type)` pair, the existing row is updated with the latest `change_request_id` and `contributing_attribute_values` rather than inserting a duplicate.
- `G2PScoreComputeFactory` uses `importlib` to load extension implementations at runtime; the naming convention `PMT_SCORE` → `G2PScoreComputeServicePmtScore` in `openg2p_registry_extensions.score_compute.services` is load-bearing.
- The Celery worker retries up to 3 times before marking a queue item FAILED; on each failure the `compute_no_of_attempts` counter increments and the error is stored in `compute_latest_error_code`.
- Five new API endpoints are added to the staff portal under `/register-data/` and `/register-metadata/`, guarded by `registerScore:view` and `registerDefinition:manage` permissions respectively.
- A new `scores-display` UI widget renders computed scores as a table and shows a pending badge when a PENDING queue item exists for the record.
- A new `section-is-core: true` flag on `SectionConfig` distinguishes platform-managed sections from user-configurable ones; `SectionBuilder` should hide or lock core sections.
- All four new tables require Alembic migrations added to `CoreInitializer.migrate_database()`.
- The beat producer polls approximately every 20 seconds (configurable via `score_compute_beat_producer_frequency`, defaulting to `default_beat_producer_frequency`).
- `contributing_attribute_values` are snapshotted at CR approval time into the queue row, so the worker never needs to re-read the domain register table.

## Terminology introduced

- **PMT Score** — Proxy Means Test Score; an example domain-specific score type computed from income, land area, and household member count.
- **FSF Score** — a second example domain-specific score type.
- **score_type** — a string key (e.g. `"PMT_SCORE"`, `"FSF_SCORE"`) used as the factory lookup key and enforced unique per register.
- **contributing_attributes** — a JSON list of field paths (e.g. `["income", "assets.land_area"]`) that feed into a given score; intersection with the CR payload determines whether recomputation is triggered.
- **score_config** — optional JSON blob on a score definition supplying implementation-specific parameters (e.g. formula version, weights, external API URL).
- **G2PRegisterScoreDefinition** — model storing the score types configured for a register and their contributing attributes.
- **G2PScoreComputeQueue** — async compute queue model; one row per `(internal_record_id, score_type)` per trigger event.
- **G2PRegisterScore** — model storing the latest computed score per `(internal_record_id, score_type)`.
- **G2PRegisterScoreHistory** — append-only model storing every historical score computation for audit purposes; described in the document as "recommended."
- **G2PScoreComputeInterface** — abstract base class defining `compute_score()` that extension implementations must satisfy.
- **G2PScoreComputeFactory** — `BaseService` singleton that dynamically loads the correct compute service class from the extensions namespace using `importlib`.
- **scores-display** — new UI widget type for rendering computed scores in the staff portal record view.
- **section-is-core** — a boolean flag on `SectionConfig` marking a section as platform-managed and non-editable by users.
- **RegisterPurposeEnum.REGISTER** — the only allowed `register_purpose` value for registers that may have score definitions.

## Cross-references

- OpenG2P Registry Gen2 core (`openg2p-registry-gen2-core`)
- OpenG2P Registry Gen2 Celery (`openg2p-registry-gen2-celery`)
- OpenG2P Registry Gen2 APIs — staff portal (`openg2p-registry-gen2-apis`)
- OpenG2P Registry Gen2 UI widgets (`openg2p-registry-gen2-ui-widgets`)
- OpenG2P Registry Gen2 extensions (`openg2p-registry-gen2-extensions`)
- Change Request system (existing feature in Registry Gen2)
- Deduplication feature (pattern model for beat-producer/worker pipeline)
- Functional ID generation feature (pattern model for queue and factory)
- `G2PRegisterHistory` (existing history pattern that score history mirrors)
- Celery (async task queue)
- Alembic (database migration tool)
- `ProcessStatusEnum` (existing enum reused for queue statuses: PENDING, PROCESSING, COMPLETED, FAILED)

## Notes for synthesis

- The document status is **"Design / Pre-implementation"** as of 2026-04-09. Entity or concept pages derived from this source should not claim the feature is live or shipped.
- `G2PRegisterScoreHistory` is explicitly marked "recommended" rather than required; its inclusion in migration checklists should be treated as intended but not yet mandated.
- The factory naming convention (e.g. `PMT_SCORE` → `G2PScoreComputeServicePmtScore`) is a runtime contract, not enforced by the type system; synthesis passes covering the extensions repository should flag if any installed extension package deviates from this convention.
- The document does not specify whether `get_score_history` retains rows indefinitely or has a retention policy; this is a gap worth flagging in any entity page covering `g2p_register_score_history`.
- The document references `openg2p-registry-gen2-extensions` as a namespace package shared across domain-specific extension repos; it is unclear whether multiple extension packages can coexist or whether the namespace merging strategy has been defined.
