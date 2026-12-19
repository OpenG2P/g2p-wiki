---
title: Staff API Performance Benchmarks — README
type: source
slug: >-
  source-gitbook-products-registry-registry-performance-benchmarks-staff-api-readme
sources:
  - >-
    gitbook/products/registry/registry/performance-benchmarks/staff-api/README.md
related: []
tags:
  - registry
  - performance
  - benchmarks
  - staff-api
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 86c7dae9fe63abd482e525f46bfe2d1bec3ca70613ec1731ef8711c8fbc6a855
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/performance-benchmarks/staff-api
---
## Origin

GitBook page at `gitbook/products/registry/registry/performance-benchmarks/staff-api/README.md` — the index page for the staff-api performance benchmarking section.

## Summary

This page is the landing index for performance testing of the `staff-portal-api` service, described as the highest-traffic surface in the registry. It organises the benchmark material into four sub-pages: test scenarios (plan, scope, Volume-Tier × Pod-Scale model, Locust scenarios, SLOs, and execution runbook), a verbatim raw report (all Locust measurements), a final report (capacity/sizing model, bottleneck findings, SLO pass/fail), and a condensed final report summary covering methodology, data seeding, and headline results.

## Key claims

- `staff-portal-api` is identified as the highest-traffic surface in the registry.
- Performance testing uses Locust as the load-generation tool.
- The test model is structured around a Volume-Tier × Pod-Scale matrix.
- Five distinct Locust scenarios are defined.
- SLOs (Service Level Objectives) are defined and used as pass/fail criteria.
- Results are presented in two layers: raw verbatim measurements and an interpreted final report.

## Terminology introduced

- **staff-portal-api** — the backend service powering the registry staff portal; also referred to as `staff-api`.
- **Volume-Tier × Pod-Scale model** — the two-axis test matrix used to vary load volume and deployment scale.
- **SLO (Service Level Objective)** — the performance targets used as pass/fail criteria for the benchmark.

## Cross-references

- Registry (OpenG2P Registry module)
- Staff Portal API (`staff-portal-api`)
- Locust (load testing tool)

## Notes for synthesis

This README is purely structural — it describes what the sub-pages contain but carries no measurements or findings itself. The actual benchmark data, sizing recommendations, and bottleneck analysis live in the linked child pages (`test-scenarios.md`, `raw-report.md`, `final-report.md`, `final-report-summary.md`), which should be ingested separately for substantive claims.
