---
title: 'OpenAgriStack: Performance and Capacity'
type: source
slug: source-gitbook-open-agri-stack-performance-readme
sources:
  - gitbook/open-agri-stack/performance/README.md
related: []
tags:
  - openagristack
  - performance
  - capacity
  - sizing
  - load-testing
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 14044c0666596ae2e17c5835433dd4582438632b87d177d57a6c77c45486a195
source_urls:
  - 'https://docs.openg2p.org/latest/open-agri-stack/performance'
---
## Origin

GitBook page at `open-agri-stack/performance/README.md` in the OpenG2P documentation repo, covering throughput and sizing guidance for an OpenAgriStack install based on the December 2026 load test.

## Summary

This page documents throughput limits, p95 latency figures, and pod-sizing recommendations for an OpenAgriStack installation, derived from a load test using the `loan-profile` use case (3 registries, 4 registry calls per query). A single Composite pod handles about 10 queries/second; the recommended 2-Composite-pod setup reaches 16–17 queries/second (plan on 13 at 80%). The bottleneck is Composite CPU: each query costs the Composite roughly 0.12 CPU-seconds, so 2 pods at 1 CPU each cap at ≈17 queries/s. The page provides per-service ceiling and planning figures, pod anti-affinity placement guidance, and a linear extrapolation for scaling beyond 2 Composite pods.

## Key claims

- Single pod of each service (default install): ~10 queries/s, p95 1.5 s; bottleneck is Composite CPU limit of 1 CPU.
- Recommended setup (2 Composite pods, 2 pods of each registry partner API, 2 Consent Manager partner API pods): 16–17 queries/s, p95 1.9–2.9 s.
- Conservative planning figure: 13 queries/s (80% of measured ceiling) for the recommended 2-Composite-pod setup.
- Each query costs ~0.8 CPU-seconds across all services; the Composite alone consumes ~0.12 CPU-seconds per query.
- Busy pods sharing a Kubernetes node incur ~20% throughput loss; Composite, Crop Sown Registry, and Consent Manager partner API pods should be placed on different nodes.
- Crop Sown Registry partner API is the most CPU-intensive per-call component: ~3.2 CPU at 16 queries/s (called twice per `loan-profile` query).
- Audit Manager handles ~1,000 events/s per pod; at 16 queries/s the Exchange records ~100 events/s (6 events per query), well within one pod.
- Postgres requires no CPU limit or one sized to peak (~1 CPU for a department serving two registries; ~0.06 CPU-seconds per query).
- Each additional Composite pod adds ~8 queries/s; supporting services scale at their own ratios (Crop Sown ~8 q/s per pod, Farmer ~15 q/s per pod, Exchange Consent Manager ~10 q/s per pod).
- Rate limiting should be set at the edge (~16 q/s) with per-partner limits summing below the edge limit.

## Terminology introduced

- **Composite** — the central service that receives partner queries and fans them out to registry partner APIs; CPU limit is the primary throughput ceiling.
- **loan-profile use case** — the benchmark workload: one partner query that calls 3 registries with 4 registry API calls total.
- **p95 latency** — the latency at the 95th percentile; 95% of queries complete within this time.
- **Exchange Consent Manager** — the Consent Manager instance that belongs to the Exchange (platform-level), distinct from each department's own Consent Manager.
- **Commons Services** — the shared Kubernetes installation layer where Consent Managers and Audit Managers for a department are configured.

## Cross-references

- OpenAgriStack (the broader system this performance guidance belongs to)
- Composite service (central query fan-out component; chart settings documented separately)
- Exchange Consent Manager partner API
- Crop Sown Registry, Farmer Registry, Livestock Registry (the three registries in the benchmark)
- Audit Manager (platform service; capacity envelope measured separately in platform-services documentation)
- December 2026 load test (the source data; linked as `load-test-2026-12.md`)
- Composite rate limiting (`composite/rate-limiting.md`)
- Composite chart settings (`deployment/composite-chart-settings.md`)

## Notes for synthesis

- The figures are from a single load test with one specific use case; the page explicitly warns that use cases calling more or fewer registries will differ.
- "Going beyond 2 Composite pods" section is derived extrapolation, not measured — synthesis should flag this distinction when citing those numbers.
- The Audit Manager capacity figure (1,000 events/s) cross-references `platform/platform-services/audit-manager/technical-architecture.md` as the measurement source; a source page for that doc would let this claim be traced.
- No GPU or memory constraints are discussed; CPU is the stated limiting resource throughout.
