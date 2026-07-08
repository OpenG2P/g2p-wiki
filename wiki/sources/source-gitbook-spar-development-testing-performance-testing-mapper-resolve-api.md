---
title: SPAR Mapper Resolve API — Performance Testing
type: source
slug: source-gitbook-spar-development-testing-performance-testing-mapper-resolve-api
sources:
  - gitbook/spar/development/testing/performance-testing/mapper/resolve-api.md
related:
  - entity-spar
tags:
  - spar
  - mapper
  - performance-testing
  - resolve-api
  - locust
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_hash: 9f0d081df714ee44113f513a04197b3096420bfdb734c3784ac1e2b95cbed033
source_urls:
  - >-
    https://docs.openg2p.org/latest/spar/development/testing/performance-testing/mapper/resolve-api
---
## Origin

GitBook page at `gitbook/spar/development/testing/performance-testing/mapper/resolve-api.md`, part of the SPAR development documentation on performance testing.

## Summary

This source documents performance testing of the SPAR Mapper's Resolve API against a dataset of 10 million ID-FA records. Tests were conducted using Locust with varying combinations of concurrent users (4–8) and batch sizes (1000–2000 records per request), with readings taken at the 30-minute mark. Across all scenarios, the Mapper POD CPU was throttled to 100% and plateaued at 2 cpu, while Postgres memory grew significantly from a 20 MB baseline to ~1.7 GB. The test script and detailed measurements are referenced externally but the script link is marked TBD in the source.

## Key claims

- The test dataset contains 10 million ID-FA records with sequential integer IDs (1 to 10,000,000).
- Resolve requests use randomly generated integer IDs within the 1–10,000,000 range.
- Locust was used as the load testing tool, allowing configuration of concurrent users and ramp-up time.
- Baseline resource usage before testing: Mapper POD at 0.0225 cpu / 477 MB memory; Postgres POD at 0.0080 cpu / 20 MB memory.
- Under all tested scenarios (4×1000, 8×1000, 4×2000), the Mapper POD CPU reached 100% throttle at the 2 cpu ceiling within 30 minutes.
- Postgres memory under load reached approximately 1.7 GB across all scenarios, regardless of concurrent user count or batch size.
- Postgres CPU under load remained relatively low (0.225–0.25 cpu), indicating the bottleneck is compute on the Mapper side, not database I/O.
- A Google Sheets document holds the summarised measurement table (linked but not reproduced in the source).

## Terminology introduced

- **ID-FA Records** — records mapping an ID to a Financial Address (FA), the core data unit of the SPAR Mapper.
- **Resolve API** — the SPAR Mapper endpoint that resolves a batch of IDs to their associated Financial Addresses.
- **Locust** — the open-source load testing tool used to drive concurrent API requests in these tests.
- **CPU Throttle** — Kubernetes CPU throttling at the configured limit (2 cpu for the Mapper POD), observed at 100% during all test scenarios.

## Cross-references

- SPAR Mapper service (the system under test)
- Postgres (backing database for the Mapper)
- Locust (load testing framework)
- Google Sheets measurement summary (external; linked in source)

## Notes for synthesis

- The test script link is marked "TBD" — the source is incomplete on this point. Any entity page synthesised from this should not claim the script is available.
- All three scenarios hit the same 2 cpu ceiling and 1.7 GB Postgres memory, suggesting the Mapper POD CPU limit is the binding constraint regardless of concurrency or batch size variation in the range tested. This is a meaningful architectural observation but requires corroboration from wider testing ranges to be stated with high confidence.
- No failure rates or error percentages are quoted in the prose; the Locust dashboard screenshots would carry that data but are not machine-readable here.
- The source does not document what Resolve API response times or throughput (RPS) values were achieved — the Locust charts contain this but are referenced only as images.
