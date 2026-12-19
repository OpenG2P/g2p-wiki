---
title: 'Farmer Registry Partner API — Performance Test: Measurements & Analysis'
type: source
slug: >-
  source-gitbook-products-registry-registry-performance-benchmarks-partner-api-final-report
sources:
  - >-
    gitbook/products/registry/registry/performance-benchmarks/partner-api/final-report.md
related: []
tags:
  - performance
  - registry
  - partner-api
  - benchmarks
  - dci
  - farmer-registry
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 9a4a7f5fa33c7e9cff697b0c1e78ed412872da8f9c25a2125e8c0d8646c13092
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/performance-benchmarks/partner-api/final-report
---
## Origin

GitBook page at `gitbook/products/registry/registry/performance-benchmarks/partner-api/final-report.md` — the interpreted analysis layer over the raw measurement report, covering the Farmer Registry Partner API load tests at 1, 2, and 3 pod-scales.

## Summary

This report presents performance measurements and analysis for the Farmer Registry Partner API across four DCI-compliant query types (`idtype-value` reported as Single Farmer Search using ID, `expression`, `graphql`, `predicate`), each exercised in both sync and async modes, plus a separate Ingest API. Two test shapes are used and explicitly kept separate: an open-loop ramp-to-freeze for Single Farmer Search and Ingest, and a fixed closed-loop concurrency for the three range query types. The key comparative metric between sync and async is records/min (not raw HTTP RPS), because an async response is only an ACK — actual result delivery happens over WebSub/Kafka and is counted separately via `fill_kafka_records.py`. Sync range queries out-throughput async at every pod-scale because async bottlenecks on the downstream Kafka/WebSub publish path rather than the partner pod; async records/min is essentially flat across pod counts (~14,000–15,200/min) while sync climbs before plateauing past Pod-2. An async memory growth issue (not plateaued, carrying forward across runs on the same pod identity) is flagged as the primary watch item. The Ingest API shows the cleanest scaling of any measured path.

## Key claims

- Single Farmer Search using ID (sync) reaches ~106 RPS at 3 pods (44 frozen users); scales 2.23× for 3× pods (≈74% efficiency). Async reaches ~101 RPS at 3 pods (20 frozen users), 2.36× (≈79% efficiency).
- Async frozen user count for Single Farmer Search does not grow Pod-2→Pod-3 (20→20); RPS still climbs because each already-frozen user is served faster.
- CPU hits the 2 vCPU ceiling at every pod-scale for Single Farmer Search, both modes. Sync memory is flat (~285–291 MiB); async memory climbs within runs and carries forward across runs (~334→453 MiB over the Pod-1 run, ~477→553 MiB by the Pod-3 run).
- Range query sync throughput: ~17,000–17,600 records/min at Pod-1, plateauing at ~28,000–28,700 records/min at Pod-2/3 (except `graphql`, which regresses at Pod-3).
- Range query async throughput: ~14,000–15,200 records/min at every pod-scale — essentially flat because the bottleneck is the Kafka/WebSub publish path, not the partner pod.
- `graphql` is the only query type that regresses outright at Pod-3 sync: RPS drops 5.31→4.54 and records/min drops 27,717→25,759 — worse than Pod-2 on every axis.
- Async error rate spikes at Pod-1 for all three range query types (3.0–3.5% HTTP 503 at 8 users), then drops to ≤0.35% at Pod-2/3. Sync error rate stays low and flat (≤0.22%) throughout all query types.
- All recorded failures across the entire test session are HTTP 503; no exceptions appear in any `*_exceptions.csv`.
- Ingest API achieves the cleanest scaling: ~188 RPS at 3 pods, 2.19× for 3× pods (≈73% efficiency), with p95 latency actually improving as pods scale (330ms→300ms→280ms).
- Ingest API writes only to `incoming_raw_data` (the raw payload table); classification, transformation, and register insertion are handled by Celery pipelines measured separately.
- 1-hour confirmatory runs show mild sync drift for `expression` at Pod-2 (RPS 5.38→4.91, percentiles up, records/min within 2%) and stable-to-slightly-better async at Pod-3 (p95 drops, records/min up ~16%). Neither shows a late-run blowout.
- Page size 500 (vs. 100) for `expression` sync at Pod-1 roughly quadruples p50 (2.3s→9.9s) for approximately the same records/min (17,501 vs. 18,593) — fewer, much larger responses, not more work done.

## Terminology introduced

- **SLO shape (open-loop ramp)** — test ramp starting at 2 (or 4 for Ingest) users, adding 2 (or 4) every 30s up to 100; freezes when RPS stops rising, the partner pod holds 1.85 cores for 2 polls, or p99 breaches its threshold for 2 consecutive windows. The frozen user count is the floor reached by the ramp.
- **Fixed closed-loop concurrency** — the alternative run shape for range queries: `POD_SCALE × 8` Locust users each fire one request, wait for the response, then fire the next; run over a fixed 10–11 minute (or 1-hour `_1h`) window.
- **Records/min** — the apples-to-apples throughput metric comparing sync and async, since async HTTP responses carry only an ACK.
- **`fill_kafka_records.py`** — test harness script that consumes the `PARTNER_STAFF_PORTAL` WebSub Kafka topic, counts `reg_records` in published on-search envelopes matched by `transaction_id`, and logs running totals to `*_records.csv` for async records/min measurement.
- **`PARTNER_STAFF_PORTAL`** — the WebSub Kafka topic over which async search results are published.
- **`btree_fid` index case** — the expression-search equivalent of `idtype-value` (`{"functional_record_id": {"$eq": <fid>}}`), used as the measurement proxy for single-record ID lookups.
- **`_p100` / `_p500`** — suffixes in case names indicating Locust's `DCI_PAGE_SIZE` for that run (100 or 500 records per page), not percentiles.
- **`_1h`** — suffix indicating a 1-hour confirmatory run (`RUN_MINUTES=60`) at the same fixed concurrency as the corresponding short run.
- **`incoming_raw_data`** — the database table where the Ingest API deposits raw farmer payloads before Celery processes them.

## Cross-references

- Farmer Registry (the system under test, also called "registry")
- Partner API (the HTTP API being load-tested)
- DCI (Digital Convergence Infrastructure) — defines the query envelope format and query types (`idtype-value`, `expression`, `predicate`, `graphql`)
- Celery task pipelines — `ingest_data_classification`, `ingest_data_transformation`, `ingest_data` — handle downstream processing after Ingest API writes to `incoming_raw_data`; benchmarked separately in `celery/final-report-summary.md`
- WebSub — the publish mechanism for async search results
- Kafka (`PARTNER_STAFF_PORTAL` topic) — transport for async results consumed by `fill_kafka_records.py`
- PgBouncer (at `172.29.2.191:6432`) — connection pooler fronting the registry database during these tests
- Locust — the load-testing framework used for all runs
- Grafana — monitoring used for CPU and memory observations
- `raw-report.md` — companion file containing every measurement verbatim with no interpretation
- `test-scenarios.md` — test design document covering pod/database configuration, ramp shape definitions, and per-query-type scenario specs

## Notes for synthesis

- The two run shapes (open-loop ramp vs. fixed closed-loop) are explicitly not comparable; entity or playbook pages should not mix their numbers.
- Sync vs. async raw HTTP RPS is not a valid comparison — records/min is the correct throughput measure between the two modes for range queries.
- The async memory growth issue is flagged in the source as the "clearest watch item in this whole cycle" and is unresolved — synthesis passes should surface this as an open concern for the Partner API entity.
- The `graphql` Pod-3 regression (worse than Pod-2 on all axes) is anomalous relative to `expression` and `predicate` and warrants further investigation; the report notes it without explaining the cause.
- Ingest API numbers cover only the HTTP insert layer; the full ingestion latency requires combining these numbers with the Celery pipeline benchmarks from `celery/final-report-summary.md`.
- Signature validation was enabled and consent/audit were off during these tests — results may not reflect production configurations with audit enabled.
