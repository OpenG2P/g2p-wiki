---
title: Partner API Performance Benchmarks — README
type: source
slug: >-
  source-gitbook-products-registry-registry-performance-benchmarks-partner-api-readme
sources:
  - >-
    gitbook/products/registry/registry/performance-benchmarks/partner-api/README.md
related: []
tags:
  - registry
  - partner-api
  - performance
  - benchmarks
  - dci
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 8d734ac6baa7c96d59e21af826735d19ee12e1002a69a2969015523d539b3a2e
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/performance-benchmarks/partner-api
---
## Origin

GitBook page at `gitbook/products/registry/registry/performance-benchmarks/partner-api/README.md` — the index page for the partner-api performance-testing section of the Registry product documentation.

## Summary

This page is a navigation hub for the partner-api performance-testing artefacts. It describes a performance-testing plan, execution, and results covering the DCI-compliant farmer search API (both sync and async modes) and the partner ingest endpoint. The section comprises four child documents: a test-scenarios page (plan, pod/DB config, ramp/SLO shape, runbook), a raw Locust report (verbatim measurements), a final report (interpreted results across four DCI query types plus the Ingest API), and a final-report summary (condensed methodology and headline results).

## Key claims

- Performance testing covers the partner-api service, specifically DCI-compliant farmer search and the partner ingest endpoint.
- The test plan specifies sync vs. async pass criteria, pod and database configuration, search-term provenance, and ramp/SLO shape.
- Four DCI-compliant query types are under test: Single Farmer Search using ID, `expression` range, `graphql` range, and `predicate` range.
- Raw results were recorded by Locust and are stored verbatim in a separate sub-page (auto-generated, no interpretation).
- The final report provides sync vs. async throughput comparison, scaling behaviour, and CPU/Memory findings.
- A condensed final-report summary captures methodology, test environment, and per-query-type headline results.

## Terminology introduced

- **DCI-compliant query types** — the four search query shapes the partner-api exposes that conform to the DCI (Data Exchange for Social Protection) standard: ID lookup, `expression` range, `graphql` range, `predicate` range.
- **Sync vs. async** — two execution modes for farmer search, each with separate pass criteria in the test plan.
- **Partner ingest endpoint** — the API endpoint through which partners push data into the registry; included alongside search in the benchmark scope.
- **Locust** — the load-testing tool used to generate and record the raw performance measurements.

## Cross-references

- Registry partner-api service
- DCI (Data Exchange for Social Protection) standard
- Partner ingest API
- Locust (load-testing tool)

## Notes for synthesis

This README is purely structural — it lists child pages without containing any numeric results itself. The substantive performance data lives in the sibling pages (`test-scenarios.md`, `raw-report.md`, `final-report.md`, `final-report-summary.md`), none of which are ingested here. Any entity or concept page drawing on benchmark numbers should source from those child documents, not this one.
