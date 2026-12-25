---
title: Seeding Design for Registry Performance Benchmarks
type: source
slug: >-
  source-gitbook-products-registry-registry-performance-benchmarks-seeding-design
sources:
  - gitbook/products/registry/registry/performance-benchmarks/seeding-design.md
related: []
tags:
  - registry
  - performance
  - benchmarking
  - seeding
  - farmer-registry
  - postgresql
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: f15ac6266079ff3d22a4b89e38b5378cbe0c35ac370b68e71a8467b85253c716
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/performance-benchmarks/seeding-design
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/performance-benchmarks/seeding-design.md`, part of the OpenG2P Registry product's performance benchmarking documentation.

## Summary

This document describes the design rationale for the bulk data generator used to seed a PostgreSQL database for farmer-registry performance benchmarks. The generator targets four volume tiers (10K smoke, 10M primary, 50M stretch, 100M stress), producing realistic relational data via a parent→child fan-out DAG that mirrors the actual FK structure. Because bulk `COPY` bypasses SQLAlchemy ORM hooks and the Celery pipeline, the generator independently replicates business-logic-computed fields (`search_text`, `functional_record_id`, `record_name`) rather than invoking the app's domain services. The document also covers search-anchor design for benchmarking `pg_trgm` GIN-indexed `ILIKE` searches, load mechanics (batch `COPY` with index deferral), measured storage sizes at primary and stretch tiers, and known simplifications/gaps in the generated dataset.

## Key claims

- Read-path latency (search, dedup, history) is highly sensitive to table size; the DB must be seeded and warmed *before* the app-tier benchmark runs.
- Four volume tiers are defined: `smoke` (10K, harness validation only), `primary` (10M, headline benchmark), `stretch` (50M, headroom characterisation), `stress` (100M, DB ceiling worst-case).
- The generation DAG is `household → household_member / farmer → land → crop / livestock / farm_inputs / membership_details`; child counts are sampled per parent from a `(min, max)` range, not a fixed multiplier.
- The seeding image (`openg2p-farmer-registry-db-seed`) must be run first to load register definitions, UI tabs/sections, and attribute lookups — the generator queries these tables at runtime and fails loudly if they are missing.
- Poverty score rows (`g2p_register_scores`, `g2p_score_compute_queue`) are intentionally **not** seeded; bulk-seeded records carry no score rows.
- `geo_lowest_level_value_id` / `geo_code_hierarchy_json` are left null, so geo-hierarchy filter testing is not exercised.
- `search_text` for Farmer uses a deliberately *reduced* 8-field list in the benchmark dataset, not production's full ~22-field list.
- `functional_record_id` is synthesised directly by `id_scheme.py` using the same prefix scheme as production (`HH-`, `FR-`, `DEFAULT-`), because the real Celery/HTTP allocator pipeline doesn't scale to bulk load.
- History rows are inserted 1:1 with live rows (not a sampled subset); `change_request_id` on history rows is a fabricated UUID.
- 100 search anchors (4-character random strings) are generated and assigned round-robin into farmer `first_name` values; each anchor matches roughly `target_farmers / 100` rows, ensuring meaningful paginated result sets at all tiers.
- Rows are loaded via `COPY ... FROM STDIN` in 75K-row batches; non-PK indexes (including `pg_trgm` GIN) are dropped before load and recreated after, then `ANALYZE` is run.
- Measured primary-tier (10M farmers): 203M total rows, 79.6 GB table size, 59.1 GB index size, 139.3 GB total DB size.
- Measured stretch-tier (50M farmers): ~1B total rows, 393.9 GB table size, 318.8 GB index size, 715.1 GB total DB size (~5.13× growth for 5× farmer target).
- The stretch measurement includes 17 `_search_text_fts` FTS GIN indexes (~31.7 GB) that do **not** exist in the primary measurement — the size comparison between tiers is partly a schema-addition effect, not purely volume.
- The stress tier (100M farmers) is projected to require ~1.4 TB total, exceeding the current 1 TiB volume; a resize is required before seeding.
- `seed_manifest.json` captures a 10K reservoir sample of `internal_record_id` values and the 100-anchor pool for use by Locust load-test scripts.

## Terminology introduced

- **Volume-Tier** — a named data-volume level for benchmarking (`smoke`, `primary`, `stretch`, `stress`).
- **Search anchors** — fixed-size pool of random 4-character strings embedded into farmer names to guarantee benchmark searches return real, spread-out result sets; assigned round-robin during bulk seed.
- **`DEFER_INDEXES`** — generator config flag that drops non-PK indexes before bulk load and rebuilds them after, avoiding per-row index-maintenance cost during `COPY`.
- **`seed_manifest.json`** — output artifact containing reservoir-sampled record IDs, household IDs, the anchor pool, and tier metadata; consumed by Locust scripts.
- **`BatchWriter`** — generator utility that writes rows via `COPY ... FROM STDIN` in configurable batches (default 75K rows).
- **`RATIOS` / generation DAG** — [`seeding/config.py`](https://github.com/OpenG2P/farmer-registry/blob/develop/performance-testing/seeding/config.py) structure encoding per-entity min/max child counts, modelling the real FK parent→child graph.
- **`G2PScoreComputeFactory` / `G2PScoreComputeServicePoverty`** — score-computation extension point (farmer-extension); not invoked during seeding.
- **`link_internal_record_id`** — generic parent-link column present on every `G2PRegister` child table.

## Cross-references

- Farmer Registry (`OpenG2P/farmer-registry` repo, `develop` and `performance-test` branches)
- Registry Platform (`registry-platform` repo, `models/g2p_register.py`, `services/g2p_geo_hierarchy_service.py`, `schemas/register_payload.py`)
- [`seeding/config.py`](https://github.com/OpenG2P/farmer-registry/blob/develop/performance-testing/seeding/config.py), `seeding/generators/*.py`, `seeding/search_anchors.py`, `seeding/seed_manifest.py`, `seeding/id_scheme.py` — generator implementation files
- `test-scenarios.md` (staff-api) — Locust scenario definitions that consume `seed_manifest.json`
- `environment-topology.md` — infrastructure topology including storage node sizing
- `g2p_register_definitions`, `g2p_register_ui_tab_sections`, `g2p_register_sections` — DB tables queried at seeding time (config prerequisite)
- `g2p_register_scores`, `g2p_score_compute_queue`, `g2p_register_score_definitions`, `g2p_register_score_contributing_attributes` — score metadata tables, not populated by generator
- `openg2p-farmer-registry-db-seed` Helm chart Job (`dbSeed.enabled`)
- Locust load-testing framework (Locust scenarios reference `search_terms` and `household_ids` from the seed manifest)
- `pg_trgm` PostgreSQL extension (GIN trigram indexes on `search_text`)

## Notes for synthesis

- The document explicitly notes a **schema discrepancy** between the primary and stretch measurements: `_search_text_fts` FTS GIN indexes exist in stretch but not primary. This means the 5.13× DB growth figure conflates a schema addition with pure volume scaling. Any entity or comparison page citing growth rates should flag this caveat.
- The reduced `FARMER_SEARCH_TEXT_FIELDS` list (8 fields vs. production's ~22) is a deliberate benchmark dataset simplification — this affects benchmark representativeness for search-text-width-sensitive queries.
- Geo-hierarchy (`geo_lowest_level_value_id`, `geo_code_hierarchy_json`) is intentionally unset, meaning geo-filter query benchmarks cannot be drawn from this dataset.
- Stress tier (100M) has not yet been seeded as of this document; storage sizing for it is projected, not measured.
- Score computation is asynchronous via Celery in production; the generator bypasses this entirely. Any benchmark that exercises score-dependent reads needs additional generator work.
- The document references source files in the `farmer-registry` GitHub repo (both `develop` and `performance-test` branches) as the authoritative implementation; the GitBook page is design rationale only.

## Links in the source

- [generators/history.py](https://github.com/OpenG2P/farmer-registry/blob/develop/performance-testing/seeding/generators/history.py)
- [primary-volume/table_sizes.txt](https://github.com/OpenG2P/farmer-registry/blob/performance-test/performance-testing/seeding/primary-volume/table_sizes.txt)
- [primary-volume/index_sizes.txt](https://github.com/OpenG2P/farmer-registry/blob/performance-test/performance-testing/seeding/primary-volume/index_sizes.txt)
- [stretch-volume/table_sizes.txt](https://github.com/OpenG2P/farmer-registry/blob/performance-test/performance-testing/seeding/stretch-volume/table_sizes.txt)
- [stretch-volume/index_sizes.txt](https://github.com/OpenG2P/farmer-registry/blob/performance-test/performance-testing/seeding/stretch-volume/index_sizes.txt)
