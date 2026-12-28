---
title: 'Load Test, December 2026 — Open Agri Stack Composite and Registries'
type: source
slug: source-gitbook-open-agri-stack-performance-load-test-2026-12
sources:
  - gitbook/open-agri-stack/performance/load-test-2026-12.md
related: []
tags:
  - performance
  - load-test
  - open-agri-stack
  - composite
  - scaling
  - capacity-planning
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: aa95dc51a39445e4d301ddf8e3871d67afa00043213647e36e0d53794b29a82b
source_urls:
  - >-
    https://docs.openg2p.org/products/open-agri-stack/performance/load-test-2026-12
---
## Origin

GitBook documentation page at `gitbook/open-agri-stack/performance/load-test-2026-12.md`, part of the Open Agri Stack performance section. Documents four load-test runs conducted on 11 December 2026 (00:41–05:55 UTC) against a shared cluster.

## Summary

The document reports empirical throughput and latency results for the Open Agri Stack Composite (v0.0.0-develop.86) and the three registries behind it (Farmer, Crop Sown, Livestock), tested using the `loan-profile` use case — one Composite query that makes four registry calls (Farmer Registry once, Crop Sown Registry twice, Livestock Registry once). Four runs were conducted with progressively more capable configurations. The key headline finding is that two Composite pods (each with a 1 CPU limit) serve approximately 16–17 queries per second; the recommended production plan is to size for 13. Node placement proved to account for roughly one-fifth of throughput variance. Across all four runs, 31,018 queries were sent with 45 failures (0.15%). The document includes per-service CPU cost breakdowns, per-pod capacity ceilings, and a recommended production sizing table.

## Key claims

- **1 Composite pod ceiling:** ~10 queries/second, limited by its 1 CPU limit; p95 latency at that rate is ~1.5 s.
- **2 Composite pods ceiling:** ~16–17 queries/second once downstream services are scaled; p95 is 1.9–2.9 s. Plan on 13.
- **Node placement effect:** same pods on crowded nodes (run 3) yielded 13.1 q/s; on separate nodes (run 4) the same configuration yielded 16.6 q/s — roughly 27% more throughput from placement alone.
- **Whole-stack CPU cost:** ~0.8 CPU-seconds per query at 16.6 q/s (not counting Istio ingress, which adds ~0.02 more); 16.6 q/s keeps ~13 CPU busy.
- **Composite CPU cost:** 0.10–0.12 CPU-seconds per query; 2 CPU ÷ 0.12 ≈ 17, matching the measured ceiling.
- **Most expensive registry:** Crop Sown Registry partner API at 0.19 CPU-seconds per query (called twice per `loan-profile` query); uses 3.2 CPU across 2 pods at 16 q/s.
- **Consent Manager partner APIs are a bottleneck:** Exchange CM used ~1.05 CPU at 16 q/s; dept1 CM used ~0.85 CPU with bursts above. Both require 2 pods at these rates.
- **Registry partner API CPU requests are misleading:** default request is 50m but actual use reaches 1.6 CPU per pod for Crop Sown. Kubernetes scheduler places these pods as if idle, causing co-location conflicts.
- **Audit Manager version discrepancy:** the tested version (develop.26) records only ~19 events/second per pod; later versions record ~1,000. The test scaled to 8 Audit Manager pods for the Exchange to compensate.
- **Recommended production setup for ~16 q/s:** 2 Composite pods (CPU limit 1 each), 2 Exchange CM partner API pods, 2 pods per department CM partner API, 2 Crop Sown Registry partner API pods (CPU request 1500m each), 2 Farmer Registry partner API pods (CPU request 1000m each), 2 Livestock Registry partner API pods (CPU request 750m), plus pod anti-affinity or topology spread for the Composite, Crop Sown Registry, and Consent Managers.
- **Scaling beyond 2 Composite pods (extrapolated, not measured):** each additional Composite pod adds ~8 q/s; add a Crop Sown Registry pod per additional 8 q/s, an Exchange CM pod per additional 10 q/s, a Farmer Registry pod per additional 15 q/s.
- **Measured figures are a cautious lower bound:** the cluster was shared with other environments; some nodes were cordoned or being drained during runs.
- **Test scope exclusions:** the partner-to-Composite leg through nginx/Istio ingress was bypassed; results are specific to `loan-profile`; soak tests, failure-under-load, batch queries, and consent-lookup flows were not tested.

## Terminology introduced

- **Composite:** the aggregation service (Open Agri Stack) that accepts a partner query, checks consent, and fans out to multiple registry partner APIs in parallel, assembling a single signed response.
- **loan-profile:** the use case tested — 4 registry calls per query (Farmer Registry × 1, Crop Sown Registry × 2, Livestock Registry × 1, the last 3 in parallel).
- **Concurrent callers:** simulated partners, each sending its next query immediately after receiving the last answer (closed-loop load).
- **CPU-seconds per query:** average CPU divided by queries-per-second for a service; the per-unit cost used to derive capacity ceilings.
- **Throttled:** a pod paused by Kubernetes when it exceeds its CPU limit within a scheduling period.
- **Saturation:** the load level beyond which additional callers no longer increase throughput, only increase latency.
- **Ceiling:** the theoretical maximum queries/second derivable from CPU-seconds-per-query and the pod's CPU limit (or worker count).
- **p50 / p95 / p99:** latency percentiles as seen by the caller; p95 is used as the primary measure of partner experience.
- **CPU millicores (m):** 1000m = 1 full CPU core.
- **Exchange namespace (`agrix`):** the namespace hosting the Composite, Exchange Consent Manager, Partner Management, and Audit Manager.
- **dept1 / trial:** department namespaces each with their own Consent Manager, Partner Management, Audit Manager, and Postgres.

## Cross-references

- Composite (Open Agri Stack aggregation service)
- Farmer Registry
- Crop Sown Registry
- Livestock Registry
- Commons Services (Consent Manager, Audit Manager, Partner Management)
- Exchange Consent Manager partner API
- Audit Manager (references a separate capacity measurement at `platform/platform-services/audit-manager/technical-architecture.md#capacity-envelope`)
- Performance and Capacity page (`open-agri-stack/performance/README.md`) — the recommended setup table is published there as well
- Scripts: `scripts/load_test_composite.py` and `scripts/test_install.py` in the agri-stack repository

## Notes for synthesis

- Results are **use-case-specific**: the `loan-profile` use case with 3 registries (one called twice) is not representative of lighter or heavier use cases. Any entity page for the Composite should warn that capacity figures require per-use-case validation.
- The **Audit Manager version gap** is a notable artefact: develop.26 (~19 events/s) vs. later versions (~1,000 events/s) means the Audit Manager scaling in this test (up to 8 pods) is not relevant to current deployments; entity pages for the Audit Manager should not cite these pod counts as production guidance.
- **Registry partner API CPU requests (50m default) are dangerously under-specified** relative to actual usage (up to ~1.6 CPU per pod). This is called out explicitly in Finding 3; it is a known misconfiguration in the default chart values and should be surfaced in any entity page covering registry deployment.
- The load bypassed nginx and Istio ingress for the partner-to-Composite leg; latency figures do not include that overhead (~0.02 CPU-seconds added per query is noted, but no latency delta is quantified).
- Node topology is an operational variable with large throughput impact; this is unusual and worth flagging in playbooks or deployment guides — not just capacity tables.
- The document describes run 4 as the **recommended production setup** and says those settings are also published in `performance/README.md`; the two should be kept in sync.
