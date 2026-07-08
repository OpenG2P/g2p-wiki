---
title: SPAR Mapper Resolve API — Performance Test Results (Spreadsheet)
type: source
slug: source-gdrive-sheet-1obbcjhrd7clkqm5uptc-5lqfzabgin0o3w-tmijmzig
sources:
  - gdrive/sheet-1OBBCjhRD7ClKqm5UPTC_5LQFzAbGIN0O3W-TMIjmZIg.md
related:
  - entity-spar
tags:
  - spar
  - mapper
  - performance-testing
  - benchmarks
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: ac218968edc5074d37a0c16f81190ce7fa3c639c0de0ea9f87004693793173b8
source_urls:
  - >-
    https://docs.google.com/spreadsheets/d/1OBBCjhRD7ClKqm5UPTC_5LQFzAbGIN0O3W-TMIjmZIg/edit
---
## Origin

Google Sheets spreadsheet (gdrive_id: `1OBBCjhRD7ClKqm5UPTC_5LQFzAbGIN0O3W-TMIjmZIg`) referenced from `gitbook/spar/development/testing/performance-testing/mapper/resolve-api.md`; source URL: https://docs.google.com/spreadsheets/d/1OBBCjhRD7ClKqm5UPTC_5LQFzAbGIN0O3W-TMIjmZIg/edit

## Summary

This spreadsheet contains raw performance benchmark data for the SPAR Mapper Resolve API, measuring throughput and latency under varying load conditions. Rows vary two independent parameters — records per request (1,000 to 20,000) and concurrent users (1 to 8) — and record six resource and performance metrics: mapper CPU, mapper memory, Postgres CPU, Postgres memory, requests per second, and response times (average, 95th, 99th percentile). The data reveals that the mapper process saturates at approximately 2 CPU cores regardless of concurrency level, while Postgres CPU stays well under 1 core for most configurations. Throughput drops sharply as batch size increases: 1,000-record requests achieve ~10 req/s at 4 concurrent users, while 10,000-record requests achieve only ~1 req/s. Latency degrades steeply with both larger batch sizes and higher concurrency, with 99th-percentile response times reaching 5,000 ms at 10,000 records × 4 concurrent users.

## Key claims

- The mapper process CPU saturates at ~2.0 cores (the apparent vCPU ceiling) at 3–4 concurrent users for all batch sizes tested.
- Mapper memory scales with batch size: ~550 MB at 1,000 records/request, ~922 MB at 10,000 records/request, ~964 MB at 20,000 records/request.
- Postgres CPU usage stays below 0.25 cores for most configurations; the sole outlier is 5,000 records × 1 user at 0.993 CPU, likely a measurement anomaly.
- Postgres memory grows modestly with batch size: from ~1.72 GB at 1,000 records to ~1.88 GB at 20,000 records.
- Maximum observed throughput is ~10 requests/second at 1,000 records × 4 concurrent users.
- At 10,000 records × 4 concurrent users, average latency is 4,160 ms and 99th-percentile is 5,000 ms.
- At 20,000 records × 1 user (the largest batch tested), throughput is 0.3 req/s and average latency is 3,779 ms.
- The bottleneck at higher concurrency is mapper CPU saturation, not Postgres — Postgres remains underloaded while the mapper maxes out.

## Terminology introduced

- **Mapper** — the SPAR service handling the Resolve API requests; distinct from the Postgres backing store.
- **Records per request** — the batch size sent in a single Resolve API call (1,000 / 2,000 / 5,000 / 10,000 / 20,000).
- **Concurrent users** — number of parallel clients issuing requests simultaneously during the load test.
- **95th/99th percentile response time** — tail latency metrics used to characterise worst-case user experience under load.

## Cross-references

- SPAR Mapper Resolve API (the endpoint under test)
- SPAR performance testing documentation (`gitbook/spar/development/testing/performance-testing/mapper/resolve-api.md`)

## Notes for synthesis

- Only one data point exists for 20,000 records (single concurrent user); no multi-user data at this batch size — synthesis should flag this gap if drawing conclusions about large-batch scaling.
- The Postgres CPU spike at 5,000 records × 1 user (0.993 vs. ~0.2 elsewhere) is likely a measurement artifact; synthesis should not treat it as a structural finding without corroboration.
- No data exists beyond 4 concurrent users for batch sizes above 2,000 records, limiting conclusions about saturation behaviour at higher concurrency × larger batch combinations.
- These results reflect a specific hardware configuration (implied by the 2-core mapper ceiling); entity pages referencing these numbers should note they are environment-specific.
