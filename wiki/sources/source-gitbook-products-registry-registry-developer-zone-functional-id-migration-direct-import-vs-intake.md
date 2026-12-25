---
title: 'Functional ID Migration: Direct Import vs Intake'
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-functional-id-migration-direct-import-vs-intake
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/functional-id-migration-direct-import-vs-intake.md
related: []
tags:
  - registry
  - functional-id
  - migration
  - developer-zone
  - celery
  - id-generator
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 54f5e84bf2d483e02703f204a73494ad154be6f32f505e07f9d7979abbb2d4dc
source_urls:
  - https://docs.openg2p.org/products/registry/registry/developer-zone/functional-id-migration-direct-import-vs-intake
---
## Origin

GitBook developer-zone page at `gitbook/products/registry/registry/developer-zone/functional-id-migration-direct-import-vs-intake.md`, part of the OpenG2P Registry product documentation.

## Summary

This document is a migration guide for developers moving legacy functional IDs into the OpenG2P Registry. It contrasts two paths: direct import into the register table (either preserving the legacy ID or generating a new one via a TEMP placeholder and queue row) and the intake submission path (which handles ID generation automatically on approval). In both cases, the ID generator service owns the numeric core in `id_pool_{id_type}` with statuses `AVAILABLE` or `TAKEN`. For kept legacy IDs, developers must manually upsert the numeric core into the ID generator's pool as `TAKEN` to prevent future re-issuance. Bulk queue population and throughput tuning are covered with concrete SQL examples and configuration parameter names.

## Key claims

- All new functional IDs are issued by the ID generator service; the batch endpoint `POST /v1/idgenerator/{id_type}/ids?count=N` is all-or-nothing — if fewer than N IDs are free, nothing is taken.
- The registry stores the composed ID (e.g., `FR-…`, `HH-…`); the numeric core lives in `id_pool_{id_type}` in the ID generator database.
- Direct import path, keep legacy ID: set `functional_record_id` to the legacy value, do not insert a queue row, and manually mark the numeric core `TAKEN` in the ID generator pool.
- Direct import path, new ID: insert the row with a `TEMP-{uuid}` placeholder, insert a `PENDING` row in `g2p_functional_id_generation_queue`, then Celery and the ID generator replace the placeholder with the real composed ID.
- Intake path: no extra developer action needed — on approval the platform sets the TEMP value, inserts the queue row, and allocates via Celery.
- There is no public API to mark a specific ID as `TAKEN` in the ID generator; it must be done by directly upserting into the pool table.
- Allocation beat runs every `functional_id_allocation_beat_producer_frequency` seconds (default 10) and claims up to `functional_id_allocation_beat_producer_no_of_tasks` pending rows per tick (default 2000, falls back to `no_of_tasks_to_process` = 4 if unset).
- `functional_id_allocation_beat_producer_batch_size` (default 500) splits each register group into Celery messages of that size, enabling parallel worker processing.
- The ID pool auto-replenishes `pool_generation_batch_size` IDs (default 20000) when available count drops below `pool_min_threshold` (default 10000).
- After 5 failed allocation attempts a queue row is marked `FAILED`; it must be manually reset to `PENDING` after fixing the root cause.
- A bulk SQL example batches queue insertions in 50,000-row commits to avoid long transactions on large datasets.

## Terminology introduced

- **functional_record_id** — the composed identifier stored on a register record (prefix + numeric core + suffix, e.g., `FR-5738201964`).
- **id_pool_{id_type}** — the per-ID-type table in the ID generator database holding numeric cores with `AVAILABLE` or `TAKEN` status.
- **g2p_functional_id_generation_queue** — queue table that tracks pending, processing, and failed ID allocation work items; keyed by `(register_id, internal_record_id)`.
- **TEMP-{uuid}** — placeholder value written to `functional_record_id` before allocation; signals to the allocation worker that a real ID is needed.
- **id_allocation_status** — lifecycle field on queue rows: `PENDING`, `PROCESSING`, `FAILED`, or completed states.
- **functional_id_allocation_beat_producer_frequency** — Celery beat interval in seconds controlling how often the allocation producer runs.
- **functional_id_allocation_beat_producer_no_of_tasks** — maximum pending rows claimed per beat tick.
- **functional_id_allocation_beat_producer_batch_size** — size of each Celery message (sub-batch within a register group), enabling parallel workers.
- **pool_generation_batch_size** / **pool_min_threshold** — ID generator pool replenishment parameters.
- **max_issue_batch_size** — upper bound on IDs the generator will issue in a single batch call.

## Cross-references

- ID generator service (`id-generator`) — central issuer of all functional IDs, referenced via `POST /v1/idgenerator/{id_type}/id` and batch endpoint.
- OpenG2P Registry (farmer register used as the running example; `g2p_register_farmers`, `g2p_register_definitions`).
- Celery and Celery beat — task queue infrastructure used for asynchronous ID allocation.
- Staff Portal — validation target; a successfully migrated record should be findable by its ID in the Staff Portal.
- Functional ID generation design doc referenced at `https://docs.openg2p.org/products/registry/registry/design/functional-id-generation`.
- ID generator API reference referenced at `https://docs.openg2p.org/platform/platform-services/id-generator/api-reference`.

## Notes for synthesis

- The document provides a concrete SQL pattern (single-statement and batched loop) but these are examples tied to the farmer register — synthesis should not reproduce the SQL verbatim; characterise the pattern instead.
- The absence of a public API to mark IDs `TAKEN` is a notable operational constraint worth carrying into any entity page for the ID generator.
- Configuration parameter defaults are enumerated inline; entity synthesis should reference this source rather than re-list all defaults.
- The `id_updation_status` / `id_updation_no_of_attempts` fields appear in the queue schema but are not explained in this document — a gap worth flagging if an entity page covers the queue table.

## Links in the source

- [ID generator](https://github.com/OpenG2P/id-generator)
