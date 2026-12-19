---
title: 'Registry Performance Benchmarks: Seeding Design'
type: source
slug: >-
  source-gitbook-products-registry-registry-performance-benchmarks-seeding-design
sources:
  - gitbook/products/registry/registry/performance-benchmarks/seeding-design.md
related: []
tags:
  - registry
  - performance
  - benchmarks
  - seeding
  - farmer-registry
  - database
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 6619a795f072848e6823081fd6881cab669dc906d176cc1dc407420e44a2dc18
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/performance-benchmarks/seeding-design
---
## Origin

GitBook page at `gitbook/products/registry/registry/performance-benchmarks/seeding-design.md`, part of the farmer registry performance-testing documentation.

## Summary

This document describes the design of the bulk data generator used to seed the farmer registry database to realistic volumes before running performance benchmarks. It defines four volume tiers (smoke/primary/stretch/stress), a hierarchical generation DAG that mirrors the real FK structure (household → farmer → land → crop, etc.), and explains why computed fields like `search_text`, `functional_record_id`, and `record_name` must be replicated in the generator rather than relying on application business logic (which is bypassed by bulk `COPY`). The document also covers load mechanics (batched `COPY`, deferred indexes), search-text anchor strategy for realistic benchmark query spread, storage sizing measurements at primary (10M farmers, 139 GB) and stretch (50M farmers, 715 GB) tiers, and a seed manifest structure that provides reservoir-sampled record IDs and search term anchors for the Locust load-test scripts.

## Key claims

- Read-path latency (search, dedup, history) is highly sensitive to table size; the DB must be seeded and warmed *before* the app-tier benchmark.
- Four volume tiers: `smoke` (10K, harness validation only), `primary` (10M, headline scale), `stretch` (50M, headroom characterisation), `stress` (100M, DB-ceiling worst-case).
- The generation DAG is a parent→child fan-out tree: `household → household_member / farmer → land → crop / livestock / farm_inputs / membership_details`; child counts are sampled from `(min, max)` ranges per parent, not fixed multipliers.
- Bulk `COPY` bypasses the ORM (`before_insert`/`before_update` events, `@validates` hooks) and the Celery pipeline, so the generator must recompute `search_text`, `functional_record_id`, `record_name`, and `internal_record_id` itself.
- The seeding generator uses a *reduced* `search_text` field list for Farmer (8 fields) rather than production's ~22-field list; this only affects the seed dataset, not the app's real `construct_search_text()`.
- `functional_record_id` uses a per-mnemonic counter with the same prefix scheme as production (`HH-`, `FR-`, `DEFAULT-`) in place of the async Celery/external-HTTP allocator.
- Geo-hierarchy fields (`geo_lowest_level_value_id`, `geo_code_hierarchy_json`) are left null; geo-hierarchy filter testing is not exercised.
- Score rows (`g2p_register_scores`, `g2p_score_compute_queue`) are not seeded; bulk-seeded records carry no score rows.
- 100 search anchors are generated and assigned round-robin into farmer `first_name` values to guarantee even distribution and real infix match results during benchmarks.
- Load uses batched `COPY … FROM STDIN` (75K rows/batch) with indexes dropped before load and recreated after (`DEFER_INDEXES=True`) for orders-of-magnitude faster throughput.
- Measured sizes: primary (10M farmers) = 139.3 GB total; stretch (50M farmers) = 715.1 GB total; growth is ~5.13×, slightly super-linear.
- `stretch` measurements include 17 `_search_text_fts` GIN indexes (~31.7 GB) that do not exist in `primary`'s dump — a schema addition, not purely a volume effect.
- The `stretch` tier required resizing the storage disk from 256 GB to 1 TiB; the `stress` tier (100M) is projected to need ~1.4 TB.
- `seed_manifest.json` captures a 10,000-item reservoir sample of `record_ids` and `household_ids` plus the full 100-anchor `search_terms` pool; `household_ids` is load-bearing for `intake_create` Locust flows.

## Terminology introduced

- **Volume-Tier** — a named data-volume level for performance testing: `smoke`, `primary`, `stretch`, `stress`.
- **search anchor** — a 4-character random string spliced into farmer first names to guarantee benchmark search queries return spread, non-empty result sets.
- **generation DAG** — the hierarchical parent→child fan-out graph that models the FK structure for data generation.
- **DEFER_INDEXES** — generator config flag; drops non-PK indexes before bulk load and recreates them after, avoiding per-row index maintenance cost.
- **seed manifest (`seed_manifest.json`)** — JSON file written by the generator capturing reservoir-sampled record IDs, household IDs, search anchors, and data volume metadata for use by Locust scripts.
- **`openg2p-farmer-registry-db-seed` image** — chart db-seed Job that loads register definitions, schemas, UI tabs/sections, attribute lookups, and AWE metadata; a prerequisite for any bulk data load.

## Cross-references

- Farmer Registry (the system being benchmarked)
- OpenG2P Social Registry / G2P Registry platform (`registry-platform`)
- `farmer-extension` module (provides `G2PRegisterDomainServiceFarmer`, `G2PScoreComputeServicePoverty`)
- `G2PRegisterDomainService` / `G2PGeoHierarchyService` (app services whose logic the generator replicates)
- `G2PScoreComputeFactory` / `g2p_register_scores` / `g2p_score_compute_queue` (score pipeline, not seeded)
- Celery workers (`functional_id_allocation_worker.py`) bypassed during bulk load
- `pg_trgm` PostgreSQL extension (GIN trigram index on `search_text`)
- Locust (load-testing tool consuming the seed manifest)
- `test-scenarios.md` and `environment-topology.md` (companion benchmark docs referenced inline)

## Notes for synthesis

- The schema change between `primary` and `stretch` measurements (addition of `_search_text_fts` FTS GIN indexes) means the 5.13× size growth is not a clean volume-only figure; the source explicitly flags this and recommends re-baselining `primary` if a clean comparison is needed.
- Known simplifications (no score rows, null geo fields, hardcoded enum copies, non-Zipfian anchor distribution) are explicitly documented and represent intentional scope limits, not bugs — synthesis of entity or concept pages on the farmer registry should note these gaps when discussing benchmark coverage.
- The `stress` tier (100M) has not been run at the time of this document; storage sizing is a projection, not a measurement.
