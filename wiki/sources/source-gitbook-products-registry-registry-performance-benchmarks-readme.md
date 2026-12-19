---
title: 'Performance Benchmarks: OpenG2P Registry (README)'
type: source
slug: source-gitbook-products-registry-registry-performance-benchmarks-readme
sources:
  - gitbook/products/registry/registry/performance-benchmarks/README.md
related: []
tags:
  - registry
  - performance
  - benchmarks
  - testing
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 2c8d6aa99091d763a2d002ccdba1b3dff13d3b3817afd46967bdae2e11772e81
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/performance-benchmarks
---
## Origin

GitBook page at `gitbook/products/registry/registry/performance-benchmarks/README.md` — the index page for the OpenG2P Registry performance-testing programme.

## Summary

This page is a navigation index for the Registry performance-benchmarks section. It identifies five sub-areas covered by the programme: environment and topology (3-node production-equivalent deployment), seeding design (bulk data-seeding strategy and volume tiers), Staff API test plan and results, Partner API test plan and results (covering DCI-compliant sync/async search and the ingest endpoint), and Celery. The Celery section is explicitly marked as deferred and undesigned. No raw measurements or results appear on this index page itself.

## Key claims

- The benchmark targets a production-equivalent 3-node deployment.
- Seeding strategy is organised around "Volume Tiers" with a dedicated bulk data generator.
- Staff API (`staff-portal-api`) and Partner API are the two API surfaces with designed test plans and results.
- Partner API testing covers DCI-compliant search in both sync and async modes, plus the ingest endpoint.
- Celery performance testing is explicitly deferred with no design yet completed.

## Terminology introduced

- **Volume Tier** — a named data-volume level used to bracket seeding and test scenarios.
- **DCI-compliant search** — search surface on the Partner API that follows the DCI (Data-Cooperative Interface or similar) protocol, available in both synchronous and asynchronous variants.

## Cross-references

- OpenG2P Registry (staff-portal-api surface)
- OpenG2P Registry (partner-api surface)
- Registry environment and topology sub-page
- Registry seeding design sub-page
- Celery worker component of the Registry

## Notes for synthesis

This is a pure index page; all substantive benchmark data lives in child pages (`environment-topology.md`, `seeding-design.md`, `staff-api/README.md`, `partner-api/README.md`, `celery/test-scenarios.md`). The Celery section being undesigned is a notable gap to flag when synthesising the Registry entity's operational/performance profile.
