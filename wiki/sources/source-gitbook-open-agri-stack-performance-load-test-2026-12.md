---
title: Open Agri Stack Performance and Capacity
type: source
slug: source-gitbook-open-agri-stack-performance-readme
sources:
  - gitbook/open-agri-stack/performance/README.md
related:
  - source-gitbook-open-agri-stack-performance-load-test-2026-12
tags:
  - open-agri-stack
  - performance
  - capacity-planning
  - composite
  - sizing
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: aa95dc51a39445e4d301ddf8e3871d67afa00043213647e36e0d53794b29a82b
source_urls:
  - 'https://docs.openg2p.org/latest/open-agri-stack/performance'
---
## Origin

GitBook page at `gitbook/open-agri-stack/performance/README.md`, serving as the top-level capacity guide for the Open Agri Stack; it summarises findings from the December 2026 load test and provides production sizing recommendations.

## Summary

This page distils the December 2026 load-test findings into actionable sizing guidance for production Open Agri Stack deployments. The primary metric is Composite queries per second, measured for the `loan-profile` use case (4 registry calls). One Composite pod sustains ~10 q/s; two pods raise the ceiling to 16–17 q/s (plan on 13). The recommended minimum production setup is 2 Composite pods with matched downstream scaling, anti-affinity pod placement, and edge/per-partner rate limits aligned to the deployment's throughput ceiling. Per-service ceiling tables and a linear scaling model for going beyond 2 Composite pods are provided. The guide explicitly scopes its figures to the `loan-profile` use case and notes that the load generator bypassed nginx and Istio ingress.

## Key claims

- 1 Composite pod: ~10 q/s ceiling, p95 ~1.5 s; 2 Composite pods: ~16–17 q/s, plan on 13.
- 2 Composite pods is the minimum recommended production setup for rolling upgrades and real partner volumes.
- One `loan-profile` query costs ~0.8 CPU-seconds across the stack; 13 q/s requires ~13 CPU free across nodes.
- Crop Sown Registry partner API is the most expensive downstream service: 3.2 CPU for 2 pods at 16 q/s (0.19 CPU-s/query).
- Exchange Consent Manager partner API needs 2 pods at 16 q/s (~1.1 CPU); each department's Consent Manager partner API also needs 2 pods due to bursts above 1 CPU.
- Pod anti-affinity between Composite pods, registry pods, and Consent Manager pods is required; node sharing cut throughput by ~20% in tests.
- Each additional Composite pod beyond 2 adds ~8 q/s; downstream services scale linearly per the table provided.
- Edge rate limit (`edgeRateLimit`) should be set to the deployment's throughput ceiling; per-partner `rate_per_partner` limits must sum below it.
- Audit Manager capacity is ~1,000 events/s per pod (after the fix); at 16 q/s the Exchange generates ~100 events/s, well within one pod.
- Partner-to-Composite leg through nginx and Istio ingress is not covered by the load test; add ~10–20 ms for TLS termination and routing in production estimates.

## Terminology introduced

- **Composite** — exchange-layer aggregator that fans out partner queries to registry partner APIs and returns a combined response.
- **loan-profile** — the reference use case: 4 registry calls per query (Farmer ×1, Crop Sown ×2, Livestock ×1, last three in parallel).
- **edgeRateLimit** — cluster-wide rate limit on the Composite; overload is refused at the edge rather than propagating through the stack.
- **rate_per_partner** — per-partner request rate limit enforced by the Composite.
- **CPU-s/query (CPU-seconds per query)** — the capacity-planning unit used throughout; a service's average CPU divided by its throughput.

## Cross-references

- Open Agri Stack Composite
- Farmer Registry
- Crop Sown Registry
- Livestock Registry
- Consent Manager (Commons Services, Exchange and per-department)
- Audit Manager (Commons Services)
- Partner Management
- Load Test December 2026 detail page (`gitbook/open-agri-stack/performance/load-test-2026-12.md`)

## Notes for synthesis

- This page is intentionally a summary/redirect to the detail load-test page; entity or playbook pages on agri-stack deployment capacity should cite both sources but can rely on this page's tables as the canonical sizing reference.
- The Audit Manager per-pod ceiling stated here (~1,000 events/s, post-fix) differs from what the December 2026 test actually ran (19 events/s in build `0.0.0-develop.26`); synthesis of Audit Manager entity pages must distinguish the tested build from the current capability.
- Figures are explicitly scoped to `loan-profile`; synthesis should not generalise them to other use cases without a qualifying statement.
- The ingress leg caveat (~10–20 ms) is an estimate, not a measured value; flag accordingly if used in latency budgets.
