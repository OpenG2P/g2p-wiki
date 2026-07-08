---
title: 'SPAR: Performance & Scale'
type: source
slug: source-gitbook-spar-features-performance-and-scale
sources:
  - gitbook/spar/features/performance-and-scale.md
related:
  - entity-spar
tags:
  - spar
  - performance
  - scalability
  - kubernetes
  - fastapi
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 4db30263da91e27831e5288613b4f6bdd4c664c265e69087c3e72d97cb4a5f46
source_urls:
  - 'https://docs.openg2p.org/latest/spar/features/performance-and-scale'
---
## Origin

GitBook page at `gitbook/spar/features/performance-and-scale.md`, part of the SPAR features documentation.

## Summary

SPAR is a lightweight, high-throughput ID resolution platform built on FastAPI, designed for horizontal scalability via Kubernetes pod scaling. Benchmark tests on the SPAR-mapper component show near-linear throughput scaling: 11,000 ID resolutions/second on a single pod (1 CPU, 2 GB RAM), rising to 26,000 with two pods and 34,000 with four pods. The database tier used in these tests was a single PostgreSQL pod (1 CPU, 1 GB RAM). The source points to a dedicated Performance Testing page under the SPAR Development section for full details.

## Key claims

- SPAR is built on the FastAPI framework.
- SPAR is designed for horizontal scalability using Kubernetes pod scaling.
- The SPAR-mapper achieves 11,000 ID resolutions per second on one pod (1 CPU, 2 GB RAM).
- Two pods yield 26,000 ID resolutions per second.
- Four pods yield 34,000 ID resolutions per second.
- Benchmark tests used a single PostgreSQL pod with 1 CPU and 1 GB RAM.

## Terminology introduced

- **SPAR-mapper** — the SPAR component measured in throughput benchmarks; responsible for ID resolution.
- **ID resolution** — the unit of work measured in SPAR performance tests; mapping an identifier to a payment/destination address.

## Cross-references

- SPAR platform
- FastAPI framework
- Kubernetes
- PostgreSQL
- SPAR Development / Performance Testing page (external docs)

## Notes for synthesis

The scaling numbers show roughly linear-to-sublinear horizontal scaling (2× pods → ~2.4×, 4× pods → ~3.1×), suggesting some shared bottleneck — likely the single PostgreSQL pod. The source does not state whether these are read or write operations, nor the data set size. Full methodology is deferred to the external Performance Testing page, which is not yet ingested. Entity page for SPAR should note the FastAPI basis and the demonstrated horizontal scalability characteristic.
