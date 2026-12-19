---
title: 'Performance Benchmarks: Partner API Test Scenarios'
type: source
slug: >-
  source-gitbook-products-registry-registry-performance-benchmarks-partner-api-test-scenarios
sources:
  - >-
    gitbook/products/registry/registry/performance-benchmarks/partner-api/test-scenarios.md
related: []
tags:
  - performance
  - benchmarking
  - partner-api
  - registry
  - farmer-registry
  - dci
  - locust
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 865e9e51398879eee8046e261ff74f9157cd5efbd32153e4296fad88d2c7f396
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/performance-benchmarks/partner-api/test-scenarios
---
## Origin

GitBook page at `gitbook/products/registry/registry/performance-benchmarks/partner-api/test-scenarios.md`, documenting runnable Locust performance test scenarios for the farmer registry Partner API hosted at `https://farmer-registry-partner-api.perftest.openg2p.org`.

## Summary

This document defines the performance test suite for the OpenG2P registry Partner API, covering three search shapes (btree index lookup, GIN trigram text search, and composite field search) each exercised as both synchronous and asynchronous DCI calls, plus an ingest scenario. Tests run against a 2 vCPU pod with 2 Gunicorn workers behind PgBouncer, using 10 000 real farmer records as the search pool. The ramp shape starts at 2 users, adds 2 every 30 seconds up to 100, and freezes when RPS plateaus, CPU exceeds 1.85 cores for 2 polls, or p99 exceeds 1 000 ms for 2 windows, followed by a 5-minute soak. Results land in tagged CSV files under `locust/api/partner-api/`.

## Key claims

- Four test tags cover the indexed access patterns: `btree_fid` (unique functional record ID lookup), `gin_text` (trigram full-text search over ~1 000 hits per anchor), `composite` (last name + first name GIN plus birth date btree), and `ingest` (raw farmer insert via `POST /partner/ingest_data?data_model=IMPORT_FARMER_CSV`).
- DCI query type variants (`expression`, `predicate`, `graphql`, `idtype_value`) are exercised in addition to the index-shape tags; each uses a per-request unique farmer and a 7-day birth-date window to avoid shared-page cache effects.
- Sync search path is `POST /dci/sync/search`; pass condition is HTTP 200 and `header.status == "succ"`. Async path is `POST /dci/async/search`; pass condition is HTTP 200 and `message.ack_status == "ACK"`.
- Async requires an active `outgoing_topics` row for `PARTNER_STAFF_PORTAL` with `websub_register_status=PROCESSED`; `./prepare_dci.sh` provisions this.
- Database connectivity goes through PgBouncer (`172.29.2.191:6432`) with SQLAlchemy pool 12 and overflow 18, mirroring the staff portal's production setup.
- Signature validation is enabled; consent enforcement and audit emission are disabled for the perf run (`REGISTRY_PARTNER_API_AUDIT_ENABLED=false`).
- The search pool is 10 000 real farmers selected from `g2p_register_farmers`, filtered to rows with valid functional ID, foundational ID, birth date, first name ≥ 3 chars, and last name ≥ 4 chars; written to `perf-seed/partner_search_pool.csv`.
- Each virtual user holds one search term at a time and pages through results (page size 10, no sort), requesting up to 10 random pages if more than 10 exist, then rotates to a new term.
- `btree_fid` resolves to exactly one farmer and therefore completes in one page request per term cycle.
- Ramp SLO freeze triggers: RPS plateau (successful req/s does not rise above previous step), pod CPU ≥ 1.85 cores for 2 consecutive polls, or p99 ≥ 1 000 ms for 2 consecutive windows. p95 is not a gate.
- `btree_uin`, `btree_birth`, `gin_first`, `gin_last`, `id_fid`, and `id_uin` tags exist as Locust tasks but are excluded from `./run_all.sh`.
- Ingest payload is one farmer per request with fixed coded fields (gender, marital status, education, income, language, crop, season, livestock, ownership, unit) and randomised demographic and address fields; the ingest signature check is not called in the service during this test.
- The partner pod default is 2 Gunicorn workers; the staff image default is 8 workers at the same 2 vCPU limit — a deliberate difference noted in the Dockerfile `docker/ofr-partner/Dockerfile`.

## Terminology introduced

- **btree_fid** — test tag for a unique-index lookup on `functional_record_id` using the B-tree index.
- **gin_text** — test tag for full-text trigram search on `search_text` using the GIN index; seed terms produce ~1 000 hits each.
- **composite** — test tag for a combined GIN (`last_name` + `first_name` prefix) and B-tree (`birth_date` exact) query.
- **ingest** — test tag for the `POST /partner/ingest_data` endpoint inserting a raw farmer record.
- **DCI query types** — four protocol-level search shapes (`expression`, `predicate`, `graphql`, `idtype-value`) layered on top of the index-shape tags.
- **SLO shape** — shared Locust ramp-and-freeze logic from `locust/api/shared/slo_shape.py` controlling user count based on RPS, CPU, and latency gates.
- **partner_search_pool.csv** — pre-generated file of 10 000 validated farmer rows used as the exclusive data source during runs; Locust does not query the register live.
- **perf-seed** — directory holding pre-computed seed files (`partner_search_pool.csv`, `register_search_terms.txt`) for the performance tests.
- **ACK** — async search acknowledgement status meaning the Staff Portal Kafka/WebSub topic was found and the search was accepted; farmer results are delivered asynchronously after this.

## Cross-references

- Farmer Registry (the system under test, also referred to as OpenG2P registry)
- Partner API (farmer-registry partner service)
- DCI (Data and Credential Infrastructure) sync/async search protocol
- PgBouncer (connection pooler in the performance environment)
- Staff Portal (downstream consumer of async search results via WebSub)
- Partner Management (key source fetched on first search per process, then cached)
- WebSub (used for async result delivery; configured via `REGISTRY_PARTNER_API_WEBSUB_BASE_URL`)
- Locust (load testing framework used to run all scenarios)

## Notes for synthesis

- The document is specific to a named performance environment (`perftest.openg2p.org`) and a single crop-domain dataset (farmer registry); findings do not generalise to all registry deployments without qualification.
- The partner pod's default of 2 Gunicorn workers contrasts with the staff image default of 8 workers at the same 2 vCPU limit — this is an intentional configuration difference worth calling out in entity pages for the partner service.
- Consent enforcement being disabled is a deliberate perf-test simplification; synthesis passes on the partner API entity should note that production behaviour differs.
- The `btree_uin`, `btree_birth`, `gin_first`, `gin_last`, `id_fid`, and `id_uin` scenarios being present but excluded from `run_all.sh` indicates partial benchmark coverage — flag as a gap if any entity page claims full scenario coverage.
- No results data is included in this source; it describes setup and methodology only. Actual latency and throughput numbers must come from results CSV files.
