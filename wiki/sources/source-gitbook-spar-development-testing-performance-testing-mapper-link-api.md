---
title: SPAR Mapper Link API Performance Testing
type: source
slug: source-gitbook-spar-development-testing-performance-testing-mapper-link-api
sources:
  - gitbook/spar/development/testing/performance-testing/mapper/link-api.md
related:
  - entity-spar
tags:
  - spar
  - mapper
  - performance-testing
  - link-api
  - load-test
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: low
source_hash: 08989971252a3b69e92913ff477367a79823b15fc8ae74c1a4f455eca5bb17cb
source_urls:
  - https://docs.openg2p.org/products/spar/development/testing/performance-testing/mapper/link-api
---
## Origin

GitBook page at `spar/development/testing/performance-testing/mapper/link-api.md` documenting the load-test approach for the SPAR Mapper Link API.

## Summary

This source describes the methodology for load-testing the SPAR Mapper Link API by creating 10 million ID-to-financial-account (ID-FA) mapping records per run using a configurable number of concurrent threads. Each thread is allocated an equal share of the total record space and submits records in batches (payloads) whose size is also configurable. The test script lives in the `openg2p-spar-mapper-test` repository at tag 1.1.0. The source documents the approach and configuration parameters in detail but the "Readings before test" and "Test scenarios" sections are empty — no actual benchmark results or scenario outcomes are captured here.

## Key claims

- Target scale for each test run is 10 million ID-account mapping records.
- Concurrency is controlled by thread count; tested values include 8, 10, and 12 threads.
- Payload (batch) size is configurable; tested values are 1,000, 2,000, 5,000, and 10,000 records per submission.
- Each thread handles an equal partition of the 10M records: with 8 threads, each thread owns 1.25 million records.
- Number of API invocations per thread = (records per thread) / payload size; e.g., 8 threads × payload 1,000 → 1,250 invocations per thread.
- The `id_fa_mapping` table must be truncated before each test run to ensure a clean baseline.
- The test script is at `https://github.com/OpenG2P/openg2p-spar-mapper-test/tree/1.1.0/load-test`.

## Terminology introduced

- **Link API** — the SPAR Mapper endpoint used to create ID-to-financial-account mapping records at scale.
- **ID-FA mapping** — the stored relationship between a beneficiary identifier and a financial address (account); persisted in the `id_fa_mapping` table.
- **Payload size** — the number of records submitted in a single API call during load testing.
- **Invocation** — a single batch HTTP call to the Link API carrying one payload.

## Cross-references

- SPAR Mapper (the service under test)
- `openg2p-spar-mapper-test` repository (test harness)
- `id_fa_mapping` database table

## Notes for synthesis

The "Readings before test" and "Test scenarios" sections are present as headings but contain no content — only a single incomplete scenario label ("threads = 8, payload size = 1,000, 1 second ramp up time per thread") with no recorded results. This page documents methodology only; actual performance numbers, throughput figures, and pass/fail criteria are absent. Any synthesis pass should treat this as methodology documentation rather than a results report, and flag the gap in benchmark outcomes.

## Links in the source

- [here](https://github.com/OpenG2P/openg2p-spar-mapper-test/tree/1.1.0/load-test)
