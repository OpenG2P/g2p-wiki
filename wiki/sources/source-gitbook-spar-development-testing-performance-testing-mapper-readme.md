---
title: SPAR Mapper Performance Testing
type: source
slug: source-gitbook-spar-development-testing-performance-testing-mapper-readme
sources:
  - gitbook/spar/development/testing/performance-testing/mapper/README.md
related:
  - concept-openg2p-deployment
  - entity-openg2p-deployment
  - entity-spar
tags:
  - spar
  - mapper
  - performance-testing
  - benchmarking
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: low
source_hash: 448e338a97f14ff3d6f6eed7cdb576618ec05e682ba34b01711d758a890a6ffc
source_urls:
  - >-
    https://docs.openg2p.org/latest/spar/development/testing/performance-testing/mapper
---
## Origin

GitBook page at `gitbook/spar/development/testing/performance-testing/mapper/README.md`, part of the SPAR development/testing section documenting mapper performance benchmarks.

## Summary

This document describes a performance testing exercise for the SPAR Mapper component, varying two dimensions: number of concurrent API requests and payload size. Testing was run on a V4 deployment architecture with 2 nodes, using a single Mapper POD with autoscaling suppressed. The configuration that achieved maximum throughput at 100% resource utilisation (CPU or Memory) in either the Mapper or PostgreSQL POD is reported per API in an external Google Sheets spreadsheet. Test tooling consisted of Locust for load generation and Grafana/Prometheus for resource monitoring. Detailed machine specifications and PostgreSQL tuning parameters are marked as TBD, indicating the document is incomplete.

## Key claims

- Benchmarks vary two axes: number of concurrent API requests and payload size.
- Maximum throughput was measured at the point of 100% CPU or Memory utilisation in one of the two PODs (Mapper or PostgreSQL).
- Single-POD configuration: Mapper POD — 0.250 CPU reserved / 2 CPU limit / 1 GB mem reserved / 2 GB mem limit; PostgreSQL POD — 0.250 CPU reserved / 1 CPU limit / 1 GB mem reserved / 2.5 GB mem limit.
- Autoscaling was suppressed during the first round of measurements to isolate single-POD behaviour.
- Test infrastructure: V4 deployment architecture on 2 nodes; underlying machine specs are TBD.
- Locust was used to generate API load; Grafana and Prometheus were used to monitor and measure POD resource utilisation.
- Results are recorded per API in an external Google Sheets document (Drive ID: `14aHrtX-bht44ulzwGex3eWj3WE9eVRx4lTCVWeZBy-w`).
- The only API explicitly listed as tested is the Resolve API (linked to a sub-page `resolve-api.md`).

## Terminology introduced

- **Mapper POD** — the Kubernetes pod running the SPAR Mapper service under test.
- **100% utilisation configuration** — the benchmark operating point at which either the Mapper or PostgreSQL POD reaches full CPU or Memory saturation; used as the throughput ceiling metric.
- **V4 deployment architecture** — a specific OpenG2P cluster deployment model referenced as the test environment baseline.

## Cross-references

- SPAR Mapper (feature component being benchmarked)
- PostgreSQL (database pod co-located with mapper under test)
- Locust (external load-generation tool)
- Grafana and Prometheus (monitoring stack used for resource measurement)
- SPAR Resolve API (sub-page; specific API covered by the benchmark)
- V4 deployment architecture (cluster topology used for the test environment)

## Notes for synthesis

- Machine specifications for the 2-node cluster are explicitly marked TBD — the benchmark results in the linked spreadsheet cannot be fully contextualised without this.
- PostgreSQL configuration is also TBD, meaning database tuning choices that may have affected results are undocumented.
- Only the Resolve API is listed; it is unclear whether other Mapper APIs were tested and omitted, or whether they have not yet been benchmarked.
- The primary results artifact is an external Google Sheets file, not content in this GitBook page — the page itself provides setup context only, not numeric results.
- Confidence is `low` due to the multiple TBD gaps and the fact that actual benchmark numbers live in an external spreadsheet not reproduced here.
