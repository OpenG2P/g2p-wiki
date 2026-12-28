---
title: Seeding Design — Farmer Registry Performance Benchmarks
type: source
slug: >-
  source-gitbook-products-registry-registry-performance-benchmarks-seeding-design
sources:
  - gitbook/products/registry/registry/performance-benchmarks/seeding-design.md
related: []
tags:
  - performance
  - benchmarking
  - farmer-registry
  - seeding
  - postgresql
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: a51a42531783bac74b749954deee78806dd71ba88a5325240ed40ab434a9b547
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/performance-benchmarks/seeding-design
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/performance-benchmarks/seeding-design.md`, part of the OpenG2P farmer registry performance testing documentation; references the bulk generator at `github.com/OpenG2P/farmer-registry/tree/develop/performance-testing/seeding`.

## Summary

This document is the design rationale for the bulk data generator used to seed a PostgreSQL database to target volumes before running farmer-registry performance benchmarks. It defines four volume tiers (`smoke` 10K, `primary` 10M, `stretch` 50M, `stress` 100M), describes the entity-relationship generation DAG (household → farmer → land → crop, etc. with per-parent random fan-out), explains why computed fields such as `search_text`, `functional_record_id`, and `record_name` must be recomputed by the generator rather than by application logic (bulk `COPY` bypasses the ORM and Celery pipeline), and details the search-anchor strategy that ensures benchmark queries hit real, spread-out data. It also documents measured storage sizes at the `primary` and `stretch` tiers, and lists known simplifications — including absence of score rows and null geo-hierarchy fields.

## Key claims

- Read-path latency (search, dedup, history) is highly sensitive to table size; the DB must be seeded to target volume and warmed before the app-tier benchmark begins.
- Four volume tiers: `smoke` (10K, harness validation only), `primary` (10M, headline scale), `stretch` (50M, headroom characterisation), `stress` (100M, DB ceiling / worst-case).
- Configuration/meta-data (`openg2p-farmer-registry-db-seed` image, register definitions, schema, UI tabs, attribute lookups) must be loaded before any bulk data load; the generator fails loudly if these are missing.
- Generation follows a parent→child DAG: `household → household_member / farmer → land → crop / livestock / farm_inputs / membership_details`. Child counts are drawn from a `(min, max)` range per parent, not a fixed multiplier, yielding a uniform (not Zipfian) distribution.
- Bulk `COPY ... FROM STDIN` bypasses the ORM (`before_insert`/`before_update` events, `@validates` hooks) and the Celery pipeline, so the generator must compute `search_text`, `functional_record_id`, `record_name`, and `internal_record_id` itself.
- For the benchmark dataset, `search_text` for Farmer uses a deliberately reduced field list (8 fields) rather than production's ~22-field list; this only affects the seed data, not the application code.
- `functional_record_id` uses prefixes `HH-` (household), `FR-` (farmer), `DEFAULT-` (all others) with a per-mnemonic counter rather than calling the real external id-allocation HTTP service.
- `geo_lowest_level_value_id` and `geo_code_hierarchy_json` are left null; geo-hierarchy filtering is not exercised.
- Poverty score rows (`g2p_register_scores`, `g2p_score_compute_queue`) are not seeded; bulk-seeded records carry no score rows.
- 100 search anchors (4-character random strings) are generated; each farmer's `first_name` gets exactly one anchor assigned round-robin; the anchor is spliced at a random position (not prefixed) to exercise pg_trgm infix matching.
- Measured storage at `primary` (10M farmer target): 10,150,268 farmer rows, 203 M total rows, 79.6 GB table / 59.1 GB index / 139.3 GB total DB.
- Measured storage at `stretch` (50M farmer target): 50,000,264 farmer rows, 1 B total rows, 393.9 GB table / 318.8 GB index / 715.1 GB total DB.
- Growth from `primary` to `stretch` is ~5.13× in total DB size (slightly super-linear) for a 5× farmer target; part of this is due to a schema addition (`_search_text_fts` GIN index, ~31.7 GB) that was added between the two measurements.
- `stress` tier (100M) is projected to require ~1.4 TB, exceeding the current 1 TiB volume; a resize is needed before seeding.
- Rows are loaded using `COPY ... FROM STDIN` in 75K-row batches (`BATCH_SIZE`); non-PK indexes (including GIN) are dropped before the load and recreated afterwards to avoid per-row index-maintenance cost (`DEFER_INDEXES=True`).
- `seed_manifest.json` captures a reservoir sample of 10,000 Farmer `internal_record_id`s, 10,000 Household ids, the 100 search anchors, the data volume label, and the generation timestamp.
- The `stretch` index dump includes 17 `_search_text_fts` FTS GIN indexes not present in the `primary` dump, complicating direct volume-only storage comparisons.

## Terminology introduced

- **Volume-Tier** — a named data-volume level for seeding: `smoke`, `primary`, `stretch`, `stress`.
- **search anchor** — a short random string (4 characters) spliced into farmer first names round-robin, used to guarantee benchmark search queries return real, spread-out result sets.
- **search_text** — a denormalised, pre-computed text column on register tables, indexed with `gin_trgm_ops`, used for ILIKE-based full-text search.
- **functional_record_id** — a human-readable, prefixed record identifier allocated asynchronously in production via an external HTTP id-allocation service; synthesised by the generator with a counter.
- **internal_record_id** — a UUID primary key generated client-side by Python `uuid4()`.
- **DEFER_INDEXES** — a seeding configuration flag that drops non-PK indexes before bulk load and recreates them after, to avoid per-row index maintenance cost.
- **BATCH_SIZE** — the number of rows written per `COPY` batch (default 75K).
- **seed_manifest.json** — a file written by the generator containing reservoir-sampled record IDs, the search anchor pool, the data volume label, and the generation timestamp.
- **generation DAG** — the directed parent→child fan-out graph used by the seeding config to model FK relationships and derive row counts per entity.
- **RATIOS** — the [`seeding/config.py`](https://github.com/OpenG2P/farmer-registry/blob/develop/performance-testing/seeding/config.py) structure that models the parent→child fan-out graph for the generation DAG.

## Cross-references

- Farmer Registry (farmer-registry GitHub repository, `develop` branch)
- OpenG2P registry platform (`registry-platform` service)
- farmer-extension service (`G2PRegisterDomainServiceFarmer`, `G2PScoreComputeServicePoverty`)
- `G2PRegisterDomainService` / `G2PGeoHierarchyService` (registry-platform services)
- `g2p_register_definitions`, `g2p_register_ui_tab_sections`, `g2p_register_sections`, `g2p_register_scores`, `g2p_score_compute_queue`, `g2p_register_score_definitions`, `g2p_register_score_contributing_attributes`, `g2p_register_change_requests` (database tables)
- `openg2p-farmer-registry-db-seed` Helm chart Job (`dbSeed.enabled=true`)
- Locust load-testing harness (`test-scenarios.md`, staff-API scenarios)
- `environment-topology.md` (storage node sizing)
- PostgreSQL `pg_trgm` extension and GIN indexes
- Celery workers (asynchronous `functional_record_id` allocation and score computation)

## Notes for synthesis

- The document explicitly notes that the `stretch` measurement includes a schema addition (`_search_text_fts` FTS GIN index) absent from the `primary` measurement, making the 5.13× growth figure a mixed volume+schema signal rather than a pure volume-scaling figure. Any entity or comparison page citing the storage numbers should carry this caveat.
- The reduced `FARMER_SEARCH_TEXT_FIELDS` list in the generator (8 fields vs. production's ~22) is intentional for seeding purposes but could mislead anyone reading the seed config as a proxy for production behaviour.
- The `stress` tier has not been seeded as of this document; the ~1.4 TB projection is extrapolated, not measured.
- Poverty scores and geo-hierarchy data are entirely absent from the seeded dataset; any benchmark results involving score-dependent reads or geo-filtered searches would require additional generator steps not described here.
- The document is tightly scoped to seeding design; for test scenario definitions and results, it defers to `test-scenarios.md` and related files.

## Links in the source

- [../seeding/](https://github.com/OpenG2P/farmer-registry/tree/develop/performance-testing/seeding)
- [../seeding/README.md](https://github.com/OpenG2P/farmer-registry/blob/develop/performance-testing/seeding/README.md)
- [generators/history.py](https://github.com/OpenG2P/farmer-registry/blob/develop/performance-testing/seeding/generators/history.py)
- [../seeding/primary-volume/](https://github.com/OpenG2P/farmer-registry/tree/develop/performance-testing/seeding/primary-volume)
- [../seeding/stretch-volume/](https://github.com/OpenG2P/farmer-registry/tree/develop/performance-testing/seeding/stretch-volume)
- [primary-volume/table_sizes.txt](https://github.com/OpenG2P/farmer-registry/blob/performance-test/performance-testing/seeding/primary-volume/table_sizes.txt)
- [primary-volume/index_sizes.txt](https://github.com/OpenG2P/farmer-registry/blob/performance-test/performance-testing/seeding/primary-volume/index_sizes.txt)
- [stretch-volume/table_sizes.txt](https://github.com/OpenG2P/farmer-registry/blob/performance-test/performance-testing/seeding/stretch-volume/table_sizes.txt)
- [stretch-volume/index_sizes.txt](https://github.com/OpenG2P/farmer-registry/blob/performance-test/performance-testing/seeding/stretch-volume/index_sizes.txt)
