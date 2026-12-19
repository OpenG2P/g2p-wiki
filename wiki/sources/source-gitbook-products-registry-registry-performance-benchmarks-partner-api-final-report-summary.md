---
title: Farmer Registry Partner API — Performance Test Final Report Summary
type: source
slug: >-
  source-gitbook-products-registry-registry-performance-benchmarks-partner-api-final-report-summary
sources:
  - >-
    gitbook/products/registry/registry/performance-benchmarks/partner-api/final-report-summary.md
related: []
tags:
  - performance
  - benchmarks
  - partner-api
  - dci
  - registry
  - farmer-registry
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 3ceb70ae1dc105b0e744902354aeae2d69e15176157896a1d56829e1bf283bb3
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/performance-benchmarks/partner-api/final-report-summary
---
## Origin

GitBook page at `gitbook/products/registry/registry/performance-benchmarks/partner-api/final-report-summary.md` — the final-report summary for the Farmer Registry Partner API performance test cycle.

## Summary

This report benchmarks the OpenG2P Farmer Registry Partner API across the four DCI-compliant query types (`idtype-value`, `expression`, `graphql`, `predicate`), each tested in both sync (`POST /dci/sync/search`) and async (`POST /dci/async/search`) modes, plus the Ingest API (`POST /partner/ingest_data`). The test environment uses a 2 vCPU / 2 Gunicorn-worker pod at three pod-scale levels, with SQLAlchemy → PgBouncer → Postgres for the app database and Kafka/WebSub as the async delivery channel. Sync consistently out-throughputs async on records-per-minute at every pod scale because async's bottleneck is the downstream Kafka/WebSub publish path rather than the partner pod itself. A persistent memory growth issue is identified in async mode (memory carries forward across runs on the same pod), while ingest shows the cleanest scaling of the cycle with p95 latency improving as pods scale.

## Key claims

- Sync and async are tested using an open-loop ramp-and-freeze shape (shared with staff-api) for Single Farmer Search and Ingest, and a fixed closed-loop concurrency of `Pod-Scale × 8` users for range query types.
- Records/min — read from each DCI run's `*_records.csv` — is the only throughput figure comparable between sync and async, because an async request's response time is only the ACK.
- For Single Farmer Search (ID lookup): sync scales from 47.59 RPS (Pod-1, 16 users) to 106.12 RPS (Pod-3, 44 users); async scales RPS similarly but frozen user count stalls at 20 from Pod-2 onward.
- Async memory grows within a run and carries forward across runs on the same pod (Pod-1: ~334→453 MiB; Pod-3 starts at ~477 MiB) — flagged as the clearest watch item. Sync memory stays flat (~285–291 MiB).
- For expression, graphql, and predicate range queries, sync peaks at ~5.4 RPS / ~28,000 records/min (Pod-2); async is flat across all pod scales at ~2.7 RPS / ~14,000–15,000 records/min.
- Async error rates are concentrated at Pod-1 (3.0–3.5%), dropping sharply to ≤0.35% at Pod-2 and Pod-3. Sync error rates are ≤0.22% throughout. All failures are HTTP 503.
- The `graphql` query type is the only one that regresses outright at Pod-3 sync — worse than Pod-2 on RPS, records/min, and every latency percentile.
- Page size 500 (vs. 100 baseline) trades RPS for larger, slower responses (~4× the p100 latency) for approximately the same records/min.
- Async records/min is measured from Kafka, not HTTP response — `fill_kafka_records.py` consumes the `PARTNER_STAFF_PORTAL` WebSub topic and counts `reg_records` per published on-search envelope.
- The Ingest API only writes raw payload to `incoming_raw_data`; classification, transformation, and register ingestion are Celery's responsibility (see `../celery/final-report-summary.md`).
- Ingest API shows the cleanest scaling: 85.74 RPS at Pod-1, 141.13 at Pod-2, 187.91 at Pod-3 (~73% efficiency); p95 latency improves from 330ms to 280ms as pods scale; CPU sits at/near 2 vCPU ceiling per pod.
- Signature validation is on; consent enforcement and audit emission are off during this test cycle.

## Terminology introduced

- **DCI-compliant query types** — the four query formats the Partner API supports: `idtype-value`, `expression`, `graphql`, `predicate`.
- **sync / async search** — `POST /dci/sync/search` returns the full result inline; `POST /dci/async/search` returns only an ACK and publishes results later over WebSub.
- **open-loop ramp-and-freeze shape** — load shape shared with staff-api (`locust/api/shared/slo_shape.py`): ramp users, freeze on a flat RPS step when 1.85 cores are held for 2 polls or a p99 breach occurs.
- **records/min** — throughput unit counted from `*_records.csv` (or Kafka for async), comparable across sync and async modes.
- **Pod-Scale** — the number of partner pods (1, 2, or 3) used in a given test run; closed-loop concurrency is set at `Pod-Scale × 8` users.
- **WebSub / PARTNER_STAFF_PORTAL topic** — the Kafka topic over which async search results are published for downstream consumption.
- **btree_fid** — the index used for single-farmer FID lookups, referenced as the measurement source for the idtype-value equivalent.
- **incoming_raw_data** — the table the Ingest API writes raw payloads to before Celery processing.

## Cross-references

- Farmer Registry (the system under test)
- Partner API (`POST /dci/sync/search`, `POST /dci/async/search`, `POST /partner/ingest_data`)
- DCI (Digital Convergence Initiative) sync-search protocol
- PgBouncer (connection pooler at `172.29.2.191:6432`)
- Kafka / WebSub (async result delivery channel)
- Celery workers (responsible for ingest classification, transformation, and registry ingestion — detailed in `../celery/final-report-summary.md`)
- Staff API (shares the open-loop ramp-and-freeze load shape)
- `../environment-topology.md` (shared compute/storage node spec)
- `final-report.md` and `raw-report.md` (full detail and raw numbers for this same test cycle)

## Notes for synthesis

- Async memory leak/accumulation across runs is an open operational concern and should be surfaced in any entity page covering the Partner API's operational characteristics.
- The graphql query type's Pod-3 regression (worse than Pod-2) is an anomaly worth calling out if an entity page discusses horizontal scaling behaviour.
- The split between what the Ingest API does (write raw payload) and what Celery does (classify/transform/ingest) is a meaningful architectural boundary that entity synthesis should capture distinctly.
- Async bottleneck being Kafka/WebSub rather than the pod itself is a non-obvious architectural constraint worth preserving in any synthesis of the partner API's async path.
