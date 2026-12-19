---
title: Farmer Registry Staff API — Performance Test Report (Final Summary)
type: source
slug: >-
  source-gitbook-products-registry-registry-performance-benchmarks-staff-api-final-report-summary
sources:
  - >-
    gitbook/products/registry/registry/performance-benchmarks/staff-api/final-report-summary.md
related: []
tags:
  - registry
  - performance
  - benchmarks
  - staff-api
  - farmer-registry
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: a567e442bd7d8dd1600540125e309468355457c8d7c98685e2a1e2b2e0e339f1
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/performance-benchmarks/staff-api/final-report-summary
---
## Origin

GitBook page at `gitbook/products/registry/registry/performance-benchmarks/staff-api/final-report-summary.md`, part of the OpenG2P Registry product documentation.

## Summary

This document presents the final performance test results for the `staff-portal-api` service of the Farmer Registry, covering five Locust-based workflows (register_read, cr_create, cr_read_and_approve, intake_create, intake_read_and_approve) exercised across a Volume-Tier × Pod-Scale matrix (smoke/primary/stretch/stress × 1/2/3 pods). Tests are executed in three steps: Isolated (single scenario ramped to SLO/CPU breach), Blended (all five at fixed weights), and Soak (8-hour fixed-concurrency run with pass/fail verdict). The environment is a fixed 3-node AWS cluster (reverse proxy on t3a.medium, compute on m5a.4xlarge running RKE2 Kubernetes, storage on t3a.2xlarge hosting PostgreSQL 16 and NFS), with each application pod pinned to fixed resource limits and HPA disabled. At Primary scale (10M farmers, 139.3 GB), 3-pod blended end-to-end throughput supports ~453 computed real users; at Stretch (50M farmers, 715.1 GB) it reaches ~369–424. The 8-hour soak at both tiers passed the error-rate threshold (< 0.001%) but flagged memory not plateauing, Stretch p99 drift (+23%), and a 285-second max latency spike on `search_in_a_register` at Stretch.

## Key claims

- Five Locust workflows cover the read, create, and approve paths of a case worker; blended run weights are register_read 40%, cr_read_and_approve 20%, intake_read_and_approve 20%, cr_create 10%, intake_create 10%.
- Database is seeded to full generation DAGs (not just the farmer table): Primary = 10M farmers / 139.3 GB / ~203M rows; Stretch = 50M farmers / 715.1 GB / ~1B rows; Stress = 100M farmers (pending).
- Pod spec under test: staff-portal-api 2 vCPU/2 GB, AWE 2 vCPU/2 GB, Keycloak 1 vCPU/1 GB; HPA off, requests == limits throughout.
- PostgreSQL is fronted by PgBouncer; connection pooling identified as the typical ceiling on this single-host topology.
- Real user count is derived (not directly measured) via Little's Law: Real users = RPS × Real time, using per-scenario real-world durations of 30s or 60s.
- Isolated register_read at Stretch/3-pod end-to-end: 5.812 RPS / 174 computed real users; in-cluster slightly higher at 6.042 RPS / 181 users.
- Isolated cr_create is the fastest scenario: Primary/3-pod end-to-end reaches 42.007 RPS / 1,260 real users; Stretch in-cluster degrades at scale (27.204 RPS / 816 real users at 3 pods vs. 18.866 / 566 at 1 pod, suggesting contention).
- Blended 3-pod end-to-end: Primary ~453 real users total; Stretch ~369 real users (4 of 5 scenarios, intake_read_and_approve N/A at Stretch/3-pod end-to-end).
- Soak (In-Cluster, Pod-Scale 3, 8h): Primary 36 users, 166–170 RPS, p95 stable at 260–300ms, 34 errors out of 4.7M requests (0.0007%); Stretch 36 users, 149–151 RPS, p95 stable at 300ms, 37 errors out of 4.3M (0.00086%).
- Soak watch items: memory still rising at 8h (+7–10% Primary, +5–10% Stretch); Stretch p99 drifts +23% over the run; Primary max latency climbs to 31.0s (endpoint not yet isolated); Stretch max latency reaches 285s, isolated to `search_in_a_register`; DB connection counts not captured (gap vs. deliverable 7).
- Locust recorded soak stats every 1 second (28,800 rows over 8h in `soak_stats_history.csv`).

## Terminology introduced

- **Volume-Tier** — a named data-volume level for seeding: smoke (10K), primary (10M), stretch (50M), stress (100M farmers).
- **Pod-Scale** — the number of `staff-portal-api` pods under test (1, 2, or 3), with HPA disabled and fixed resource limits.
- **Isolated** — a test step running one scenario at a time, ramped until an SLO or CPU threshold is breached; the frozen user count/RPS at breach is the reported result, not a pass/fail verdict.
- **Blended** — a test step running all five scenarios concurrently at fixed percentage weights; same ramp/freeze logic as Isolated.
- **Soak** — an 8-hour fixed-concurrency run that carries a pass/fail verdict: steady-state p95/p99 ≤ SLO and zero errors sustained for the full run with no upward latency/memory trend.
- **Real users (computed)** — derived via Little's Law from RPS and the real-world task duration (30s or 60s per scenario); not directly observed.
- **Unit-time** — mean time Locust measures for one complete scenario execution cycle.
- **B (Locust users)** — the fractional allocation of total Locust users to a single scenario in a Blended or Soak run, computed by applying the scenario's weight to the total user count.
- **End-to-End ingress** — requests routed through the reverse-proxy hop (t3a.medium) before reaching the compute node.
- **In-Cluster ingress** — requests sent directly to the pod inside the Kubernetes cluster, bypassing the reverse proxy.

## Cross-references

- staff-portal-api (Farmer Registry) — the service under test
- AWE (Async Workflow Engine) — co-deployed pod in the test environment
- Keycloak — identity/auth pod co-deployed in the test environment
- PostgreSQL 16 — host database (not a Kubernetes pod) in the test environment
- PgBouncer — connection pooler fronting PostgreSQL
- RKE2 Kubernetes — the Kubernetes distribution running on the compute node
- Locust — the load generation framework used for all test scenarios
- NFS — network file storage hosted on the storage node alongside PostgreSQL

## Notes for synthesis

- The stress tier (100M farmers) is listed as "pending" — results matrix is incomplete; entity pages should not claim stress-tier numbers.
- The Stretch/3-pod end-to-end Blended run is missing intake_read_and_approve (N/A), making the total comparable only across 4 of 5 scenarios — this is a gap worth flagging when citing Stretch blended capacity numbers.
- Stretch in-cluster cr_create degrades with pod count (18.866 RPS at 1 pod, 24.915 at 2, 27.204 at 3 — sublinear scaling), whereas Primary scales more linearly — the source does not explain this divergence.
- The 285s max latency spike at Stretch for `search_in_a_register` is flagged as a watch item but not diagnosed in this document; a deeper investigation source likely exists in companion documents (`test-scenarios.md`, `environment-topology.md`, `seeding-design.md`).
- DB connection counts are explicitly noted as not captured (gap vs. deliverable 7) — synthesis of capacity claims should acknowledge this instrumentation gap.
- Memory not plateauing at 8h is flagged but not explained — potential memory leak or pool growth; entity pages should note this as an open operational concern.
