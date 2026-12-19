---
title: Farmer Registry Celery — Performance Test Report (Final Summary)
type: source
slug: >-
  source-gitbook-products-registry-registry-performance-benchmarks-celery-final-report-summary
sources:
  - >-
    gitbook/products/registry/registry/performance-benchmarks/celery/final-report-summary.md
related: []
tags:
  - registry
  - performance
  - celery
  - benchmarks
  - scaling
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: fc3710290ec99909e0c5cdd1eb1a51c63008360b6db1230d96b7cb615d2a2037
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/performance-benchmarks/celery/final-report-summary
---
## Origin

GitBook page at `gitbook/products/registry/registry/performance-benchmarks/celery/final-report-summary.md`, part of the OpenG2P Registry performance-benchmarks documentation.

## Summary

This report summarises Celery worker performance tests for the Farmer Registry, measuring queue drain-time and horizontal scaling across 14 background processing scenarios. The methodology is drain-time only — there is no PASS/FAIL gate or latency SLO, unlike the companion staff-api tier tests. Each scenario was run in isolation with the worker pod count stepped 1 → 2 → 3 (beat held at 1 pod throughout), against a backlog re-seeded to `PENDING` before each step. A separate Blended run executed all 14 scenarios concurrently with a uniform 10,000-row backlog per scenario to expose contention effects. The register was pre-seeded at the `stretch` volume tier (50M farmer records) carried over from the staff-api cycle. The key contention finding is that `change_request_ingest` and `ingest_data` — which share a single beat producer — are the only scenarios that consistently fail to fully drain in blended runs and actually regress at pod-3 relative to pod-2.

## Key claims

- Beat frequency for every producer on the test cluster is 10 s (read from live deployment env vars, not code defaults which are 20–30 s fallback values).
- Worker pods are configured at `--concurrency=2` (2 processes per pod), 2 vCPU / 4 GiB each, `requests == limits`.
- Backlog sizes are not uniform: `score_compute` and `completion_score` ran at 100,000 rows; `ingest_data` and three dedup scenarios at 40,000; `change_request_ingest`, `ingest_data_classification`, `outgest_data_publish`, `functional_id_allocation` at 50,000; `ingest_data_transformation`, `outgest_data_transformation`, and `intake_register_ingest` at 10,000; `import_file_process` at 20,000 (2 files × 10,000).
- `dedup_cr_vs_cr` has no backlog run at any worker-pod count — the scenario performs a row-by-row JSON payload comparison with no indexed set-based path, making a full drain prohibitively slow; the beat producer is fully configured.
- In isolated runs, most scenarios scale sub-linearly but positively from pod-1 to pod-3 (e.g., `change_request_ingest`: 3,353 → 6,300 tasks/min; `functional_id_allocation`: 1,959 → 4,453 tasks/min).
- `score_compute` and `completion_score` are the fastest scenarios (≈6,000–9,000 tasks/min at pod-1) and do not benefit from going pod-2 → pod-3 (slight drop at pod-3 for both).
- `outgest_data_transformation` is the slowest ingest-side scenario: 368 tasks/min at pod-1, reaching only 1,015 at pod-3.
- In the Blended run, pod-2 showed the clearest CPU saturation: ~2.1 cpu sustained flatline for the last ~10 min of a 64-min window, with worker memory spiking to 950 MiB–1 GiB.
- Blended pod-3 (73 min window) ran *longer* than pod-2 (64 min), caused by `change_request_ingest` and `ingest_data` stalling to 88–89% complete (1,166 and 1,091 rows still `in_progress` out of 10,000).
- `import_file_process` only has pod-1 isolated data (1,398 tasks/min); pod-2 and pod-3 isolated rows are absent. Its blended pod-3 entry is a data artifact (started 29% pre-drained) and should be disregarded.

## Terminology introduced

- **Beat producer** — the Celery beat scheduler component that fires tasks into the queue at a fixed frequency; each scenario has its own producer configured via env vars (e.g., `REGISTRY_CELERY_BEAT_DEDUPLICATION_BEAT_PRODUCER_FREQUENCY`, `..._NO_OF_TASKS`).
- **Drain-time measurement** — test metric tracking how long it takes to empty a pre-seeded queue backlog to zero `pending` and `in_progress` rows; contrasted with latency-SLO-based PASS/FAIL tiers used in the staff-api cycle.
- **Blended run** — a test shape where all 14 scenarios run simultaneously against the same beat and worker pods, to measure cross-scenario resource contention; uses a uniform 10,000-row backlog per scenario rather than the isolated-run sizes.
- **stretch volume tier** — 50M farmer records; the register data volume at which these tests were conducted, inherited from the staff-api cycle (defined in `../staff-api/final-report-summary.md`).
- **`--concurrency=2`** — Celery worker flag setting 2 processes per worker pod, used throughout this test cycle.

## Cross-references

- Registry staff-api performance benchmarks (companion `../staff-api/final-report-summary.md`)
- Registry Celery environment topology (`environment-topology.md`)
- Registry Celery test scenarios definition (`test-scenarios.md`)
- Registry Celery full per-pod-scale measurements (`final-report.md`)
- Farmer Registry (the system under test)
- PostgreSQL (database backend, shared host-based instance at 172.29.2.191)

## Notes for synthesis

- The `dedup_cr_vs_cr` measurement gap is an open item — the feature exists and the beat producer is configured, but no drain-time data exists yet; synthesis of a Celery entity or deduplication concept page should flag this as an unmeasured scenario.
- The blended-run pod-3 regression (longer window than pod-2, stalled `change_request_ingest`/`ingest_data`) is a non-obvious contention finding: scaling workers helps in isolation but can hurt when multiple high-load scenarios compete for the same beat-producer tick or database rows. Worth capturing in any entity page covering the Registry background processing architecture.
- The report explicitly notes beat frequency was read from live deployment env vars, not code defaults — synthesis passes drawing on `cases.py` defaults (20–30 s) would be incorrect for this cluster.
- `import_file_process` has incomplete scaling data (pod-1 only for isolated runs, pod-3 blended row is an artifact); any synthesis claiming pod-2/pod-3 scaling for this scenario should be flagged `needs-review`.
