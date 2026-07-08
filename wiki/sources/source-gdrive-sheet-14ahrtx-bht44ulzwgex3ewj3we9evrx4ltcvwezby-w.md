---
title: SPAR Mapper Performance Testing — Resource Configuration Benchmark
type: source
slug: source-gdrive-sheet-14ahrtx-bht44ulzwgex3ewj3we9evrx4ltcvwezby-w
sources:
  - gdrive/sheet-14aHrtX-bht44ulzwGex3eWj3WE9eVRx4lTCVWeZBy-w.md
related:
  - entity-spar
tags:
  - spar
  - mapper
  - performance
  - benchmarking
  - kubernetes
  - resource-sizing
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 3076d0bb31ab0e7cc4b583b180997feeb8cb5d601b9d4db6a8aca0cac5e483b5
source_urls:
  - >-
    https://docs.google.com/spreadsheets/d/14aHrtX-bht44ulzwGex3eWj3WE9eVRx4lTCVWeZBy-w/edit
---
## Origin

Google Spreadsheet (gdrive_id: `14aHrtX-bht44ulzwGex3eWj3WE9eVRx4lTCVWeZBy-w`) referenced from the SPAR performance testing documentation at `gitbook/spar/development/testing/performance-testing/mapper/README.md`. Source URL: https://docs.google.com/spreadsheets/d/14aHrtX-bht44ulzwGex3eWj3WE9eVRx4lTCVWeZBy-w/edit

## Summary

This spreadsheet captures benchmark results for the SPAR Mapper service under varying Kubernetes pod resource configurations. Three configurations are tested — 1 Mapper pod, 2 Mapper pods, and 4 Mapper pods — each paired with a fixed single Postgres pod. For each configuration, four batch sizes (1,000 / 2,000 / 5,000 / 10,000 IDs per API request) are tested at different concurrency levels. The headline finding is that throughput plateaus around 10,000–34,000 IDs served per second depending on pod count, and that scaling from 1 to 4 Mapper pods roughly triples peak throughput. The Postgres pod is held constant across all runs (0.25 cpu reserved, 1 cpu limit, 1 GB reserved, 2.5 GB limit), making the Mapper pod count the primary scaling variable.

## Key claims

- A single Mapper pod (0.25 cpu reserved, 2 cpu limit, 1 GB / 2 GB memory) with 4 concurrent requests achieves approximately 10,000–11,000 IDs/second across batch sizes of 1,000–10,000.
- Two Mapper pods (aggregate 4 cpu limit) with 14 concurrent requests achieve approximately 26,000–26,400 IDs/second for batch sizes of 1,000–5,000; throughput drops to ~16,000 IDs/second at 10,000-ID batches with 26 concurrent requests.
- Four Mapper pods (aggregate 6 cpu limit) with 22–24 concurrent requests achieve approximately 32,100–34,000 IDs/second for batch sizes of 1,000–5,000; throughput drops to ~21,000 IDs/second at 10,000-ID batches.
- Requests-per-second decreases as batch size increases, but IDs-served-per-second remains roughly stable within a configuration tier, indicating the bottleneck is per-request overhead rather than per-ID processing cost.
- The Postgres pod configuration (0.25 cpu reserved, 1 cpu limit, 1 GB / 2.5 GB memory) is fixed across all test runs; it is not the scaling variable under test.
- CPU is configured with 100% throttle at the limit in all Mapper pod variants; memory is similarly hard-limited.

## Terminology introduced

- **Mapper POD** — Kubernetes pod running the SPAR Mapper service, the component under performance test.
- **Postgres POD** — Kubernetes pod running the PostgreSQL database backing the Mapper.
- **# of ids per API** — number of identity resolution IDs included in a single API request batch.
- **api requests concurrent** — number of simultaneous in-flight API requests during the load test.
- **requests per second** — throughput measured in completed API calls per second.
- **# of ids served per second** — derived throughput: (ids per API) × (requests per second); the primary capacity metric.
- **cpu reserve / cpu limit** — Kubernetes resource request and limit for CPU, respectively.
- **memory reserve / memory limit** — Kubernetes resource request and limit for memory, respectively.
- **100% throttle** — CPU throttling applied at the limit; the pod cannot burst beyond the configured cpu limit.

## Cross-references

- SPAR Mapper service (the component under test)
- SPAR performance testing documentation
- Kubernetes resource configuration (requests and limits)
- PostgreSQL (backing database for the Mapper)

## Notes for synthesis

- The spreadsheet does not specify which SPAR Mapper version or commit was benchmarked; synthesis passes should note this gap when citing specific throughput numbers.
- The 10,000-ID batch size shows a throughput regression at higher pod counts (concurrent requests spike disproportionately), which may indicate a Postgres saturation effect even with a fixed DB pod — worth flagging for the entity page on SPAR Mapper or a future performance concept page.
- No latency (p50/p95/p99) data is present; the sheet records only throughput metrics.
- The drop in IDs/second at 10,000-ID batches with 4 pods (21,000 vs ~33,000 at 5,000-ID batches) is anomalous and warrants investigation — possible Postgres connection pool exhaustion or memory pressure at that batch size.
