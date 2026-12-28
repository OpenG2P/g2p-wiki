---
title: SPAR Mapper Performance Testing
type: source
slug: source-gitbook-spar-development-testing-performance-testing-mapper-readme
sources:
  - gitbook/spar/development/testing/performance-testing/mapper/README.md
related: []
tags:
  - spar
  - mapper
  - performance-testing
  - benchmarking
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: low
source_hash: 77c77e86a0651010760d2f365e506bf4c079b417a7905924dde86df972059d9a
source_urls:
  - >-
    https://docs.openg2p.org/products/spar/development/testing/performance-testing/mapper
---
## Origin

GitBook documentation page at `gitbook/spar/development/testing/performance-testing/mapper/README.md`, part of the SPAR module's development/testing section. References a Google Sheets benchmark results document and links to sub-pages for individual APIs.

## Summary

This page documents the performance testing methodology and infrastructure setup for the SPAR Mapper component. It describes benchmark measurements taken under varying concurrent API request counts and payload sizes, targeting the configuration that achieves maximum throughput at 100% resource utilisation. Testing was conducted on a V4 deployment architecture with two nodes and a single Mapper POD (autoscaling suppressed). Full benchmark results are stored in an external Google Sheets document. Machine specifications for the underlying nodes are noted as TBD.

## Key claims

- Benchmarks vary two parameters: number of concurrent API requests and payload size.
- The configuration reported is the one that yielded maximum throughput at 100% CPU or Memory utilisation in either the Mapper POD or the PostgreSQL POD.
- Testing used a V4 deployment architecture with 2 nodes.
- First measurement round used a single Mapper POD with autoscaling suppressed.
- Mapper POD resource configuration: 0.250 CPU reserved, 2 CPU limit, 1 GB memory reserved, 2 GB memory limit.
- PostgreSQL POD resource configuration: 0.250 CPU reserved, 1 CPU limit, 1 GB memory reserved, 2.5 GB memory limit.
- Load generation tool: Locust.
- Monitoring tools: Grafana and Prometheus for POD resource utilisation.
- Benchmark results are published per-API in a linked Google Sheets document (ID: `14aHrtX-bht44ulzwGex3eWj3WE9eVRx4lTCVWeZBy-w`).
- Sub-page exists for the Resolve API (`resolve-api.md`).
- PostgreSQL configuration details are marked TBD.

## Terminology introduced

- **Mapper POD** — the Kubernetes pod running the SPAR Mapper service.
- **100% utilisation** — the benchmark stopping criterion; either CPU or Memory of one of the two PODs (Mapper or PostgreSQL) is fully saturated.
- **V4 deployment architecture** — the deployment topology used for this testing round; details not specified in this document.

## Cross-references

- SPAR Mapper feature (`spar-mapper`)
- PostgreSQL (database backend for Mapper)
- Locust (load testing tool)
- Grafana and Prometheus (monitoring stack)
- Resolve API (sub-page under this section)

## Notes for synthesis

- Underlying machine specifications for the two-node cluster are marked TBD — the benchmark results cannot be fully contextualised without this.
- PostgreSQL tuning configuration is also TBD, limiting the reproducibility of the results.
- Only one API sub-page (Resolve API) is listed; it is unclear whether other Mapper APIs were tested or if results are pending.
- Confidence set to `low` because the source is primarily a setup description with TBD fields; actual quantitative results live in an external Google Sheets document that cannot be read from this source file.
