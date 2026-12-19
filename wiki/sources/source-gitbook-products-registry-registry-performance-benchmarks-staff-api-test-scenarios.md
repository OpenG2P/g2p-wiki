---
title: 'Registry Staff-API Performance Benchmark: Test Scenarios'
type: source
slug: >-
  source-gitbook-products-registry-registry-performance-benchmarks-staff-api-test-scenarios
sources:
  - >-
    gitbook/products/registry/registry/performance-benchmarks/staff-api/test-scenarios.md
related: []
tags:
  - registry
  - performance
  - benchmarking
  - staff-api
  - load-testing
  - locust
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 9ca31c2919df9b5daec6b16a4d66ef51c9449fdecfebbd1071827fb82c53508f
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/performance-benchmarks/staff-api/test-scenarios
---
## Origin

GitBook page at `products/registry/registry/performance-benchmarks/staff-api/test-scenarios.md`, part of the OpenG2P Registry performance benchmarking documentation.

## Summary

This document defines the complete load-testing methodology for the OpenG2P Registry `staff-portal-api`. It establishes a two-axis matrix (Volume-Tier × Pod-Scale) across which a repeating 3-Step plan (isolated ramp, blended ramp, 8-hour soak) measures per-pod API capacity, time-stability, and horizontal scaling efficiency. Five Locust scenarios — `register_read`, `cr_read_and_approve`, `intake_read_and_approve`, `cr_create`, and `intake_create` — are run in isolation for Step 1 and in an 80:20 read:write weighted blend for Steps 2 and 3. Each endpoint carries its own p95/p99 SLO, and the ramp freezes (rather than aborts) on SLO or CPU breach, then holds a steady-state window for reporting. A separate `db-sweep` exercise outside the matrix sweeps PostgreSQL tuning and VM sizing to identify database-side ceilings.

## Key claims

- The benchmark measures **per-pod API capacity** (max RPS before SLO or CPU headroom is exhausted), **time-stability** over an 8-hour soak, **horizontal scaling factor** (Pod-Scale 1→2→3), and **database ceiling** via `db-sweep` — four distinct objectives.
- Volume tiers are: `smoke` (10K records, harness validation only), `primary` (10M), `stretch` (50M), `stress` (100M).
- The matrix runs `smoke`/`primary` at all three Pod-Scales (feeds the scaling-factor calculation); `stretch`/`stress` run only at Pod-Scale 3.
- Step 1 (isolated) and Step 2 (blended) use `SLOStepRampShape` / `BlendedRampShape`: the ramp freezes — not stops on failure — when an endpoint's SLO is breached for 2 consecutive 30-second windows (minimum 100 successful samples per window) **or** pod CPU exceeds 1.85 vCPU for 2 consecutive polls (quorum: 2-of-3+ pods).
- Step 3 (soak) is plain Locust at fixed `SOAK_USERS=36` / `SOAK_MAX_RPS=172` regardless of Volume-Tier; these values are CPU-band-targeted (~1.7–1.8 of the 2-vCPU limit), not derived from the cell's Step 2 result. The same values were used at both `primary` and `stretch` despite different Step 2 freeze points.
- The blended mix is 80% read (register_read 40%, cr_read_and_approve 20%, intake_read_and_approve 20%) and 20% write (cr_create 10%, intake_create 10%).
- Scaling factor and data-volume sensitivity are **derived** from already-captured Step 1/2 numbers — no separate load runs.
- `db-sweep` is a separate dimension outside the matrix: same blended load while varying `postgresql.conf` tuning, PgBouncer, VM size, and gp3 IOPS; run at one fixed (typically `stress`/`1`) cell.
- SLO bands: Read p95/p99 = 800/1000 ms; Search = 900/1000 ms; Write = 1000/1200 ms; Write+AWE = 1200/1400 ms.
- Failures (5xx, timeouts) are **logged** throughout but never trigger the ramp freeze; only successful request times feed the p95/p99 evaluated by the shape.
- Soak pass criteria: p95/p99 ≤ SLO **and** error rate = 0 **and** flat memory/latency for the full 8 hours.
- OIDC tokens are cached per simulated user (one per user, refreshed on expiry) so the Keycloak token endpoint is not inadvertently benchmarked.
- Async pipeline throughput (Celery ingestion, outgestion, dedup) is explicitly out of scope for this round.
- The `register_read` scenario models search + full record drill-down across every tab, including pending change requests and version history — the most API-call-dense scenario.
- `intake_create` is the scenario that seeds live-created farmer data; other read/approve scenarios depend on its prior runs.

## Terminology introduced

- **Volume-Tier** — the seeded data size dimension of the test matrix: `smoke`, `primary`, `stretch`, `stress`.
- **Pod-Scale** — the number of `staff-portal-api` replicas under test, HPA off, requests == limits.
- **SLOStepRampShape** — custom Locust shape class that ramps users, checks per-endpoint SLOs and pod CPU each step, and freezes (not terminates) on confirmed breach.
- **BlendedRampShape** — subclass of `SLOStepRampShape` with identical logic, spawning all 5 User classes by weight instead of one scenario.
- **db-sweep** — a third-dimension sweep of PostgreSQL configuration (not part of the Volume-Tier × Pod-Scale matrix) to identify database-side ceilings.
- **SUSTAIN_MINUTES** — the hold window after the ramp freezes; the reported stats come from this steady-state window, not mid-ramp.
- **SLO_BREACH_STEPS** — number of consecutive ramp windows (2) an endpoint must exceed its SLO before the freeze is triggered.
- **CPU_BREACH_CORES** / **CPU_BREACH_POLLS** — CPU threshold (1.85 vCPU) and consecutive poll count (2) before a CPU-triggered freeze.
- **IN_CLUSTER_SOAK** — env flag that enables the token-bucket RPS cap and pod pinning; soak is an in-cluster-only step.
- **SOAK_MAX_RPS** — token-bucket rate gate (172) applied during soak to prevent CPU climbing back to ramp ceiling after latency settles.
- **Search anchoring** — sticky-per-user 4-char search term picked at `on_start` from `seed_manifest.json`; keeps read scenarios from scattering across unrelated data.
- **AWE** — approval workflow engine; `awe_request_id` gates conditional `list_tasks_for_request` / `submit_task_decision` calls in approve scenarios.
- **scaling_efficiency(N)** — `scaling_factor(N) / N`; 1.0 is perfect linear scaling.

## Cross-references

- Registry staff-portal-api (`registry-platform/apis/staff-portal-api`)
- OpenG2P Registry platform
- Locust load-testing framework
- PostgreSQL (storage node)
- PgBouncer (connection pooling)
- Keycloak OIDC (token validation on the hot path)
- MinIO (document/file storage, hit by `upload_documents`)
- Celery async pipeline (explicitly out of scope)
- AWE (Approval Workflow Engine)
- Partner API (`partner-api`) — sibling benchmark doc referenced but out of scope here
- Prometheus / Grafana (observability stack)
- `environment-topology.md` — single source of truth for pod spec and node topology
- `seeding-design.md` — data generator and search-term anchor design
- `raw-report.md` / `final-report.md` — output artefacts populated by `create_raw_report.py` / `synthesize_report.py`

## Notes for synthesis

- The soak parameter values (`SOAK_USERS=36`, `SOAK_MAX_RPS=172`) are documented as fixed across tiers despite different Step 2 freeze points — this is an acknowledged design choice, not an oversight, but worth flagging as a potential gap in the soak's representativeness for `stretch`/`stress` tiers.
- The document is explicitly a *methodology* spec, not a results page; actual measured RPS/latency numbers live in `raw-report.md` and `blended-capacity.csv` / `isolated-capacity.csv`, which are not in this source.
- `get_file_url` has a reserved SLO but is not fired by any of the 5 scenarios — noted as future use; entity or concept pages should not treat it as an active load-test endpoint.
- The `check_change_request_sequence` client-side call was **removed** from `cr_read_and_approve` because multiple pending CRs on the same section are no longer possible; this is a subtle invariant worth capturing in any entity page covering change-request lifecycle.
- The soak step's pass criterion (error rate = 0, no 5xx, no timeouts, no DB-connection errors) is stricter than the ramp steps, where failures are logged but never gate anything.
