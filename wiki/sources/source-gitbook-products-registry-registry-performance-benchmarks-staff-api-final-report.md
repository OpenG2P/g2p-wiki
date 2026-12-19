---
title: Registry Staff API Performance Benchmarks — Final Report
type: source
slug: >-
  source-gitbook-products-registry-registry-performance-benchmarks-staff-api-final-report
sources:
  - >-
    gitbook/products/registry/registry/performance-benchmarks/staff-api/final-report.md
related: []
tags:
  - performance
  - benchmarks
  - staff-portal
  - registry
  - capacity-planning
  - locust
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 709286960bba3b54658cefcaa454766b79c2fc63715d3dc4135181de2b2d2110
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/performance-benchmarks/staff-api/final-report
---
## Origin

GitBook page at `products/registry/registry/performance-benchmarks/staff-api/final-report.md` — the interpreted synthesis layer over raw Locust output for the OpenG2P Registry staff portal API, covering isolated and blended load scenarios across three volume tiers (Smoke, Primary 10M, Stretch 50M) and three pod-scales.

## Summary

This document is an interpretation layer sitting atop `raw-report.md` (verbatim Locust measurements) and curated `synthesize_templates/*.csv` files produced by `scripts/synthesize_report.py`. It defines 12 deliverables — from per-scenario capacity tables and latency-vs-RPS knee charts through soak/endurance reports and a DB-ceiling sweep — and specifies the capacity/sizing model (Little's Law applied per-scenario with a fires-per-unit multiplier) used to convert raw Locust user counts into real-concurrent-user equivalents. The headline result for the Primary volume tier (10M records) is Pod-Scale 1 sustaining ≥66.3 RPS end-to-end blended at near-zero failures, scaling to 122.3 RPS at Pod-Scale 3 (≈61% linear efficiency); data-volume sensitivity from Primary to Stretch (50M records) is mild for throughput and p95 but severe for soak tail latency (max response time 31s→285s over 8 hours). The DB ceiling (`db-sweep`) and stress tier remain pending, leaving the full sizing model formula unpopulated.

## Key claims

- **Pipeline:** raw Locust `--csv` → `scripts/create_raw_report.py` → `raw-report.md` → `scripts/synthesize_report.py` → curated `synthesize_templates/*.csv` (headline endpoints + SLO + PASS/FAIL) → this document.
- **iam-core JWKS/OIDC-metadata cache fix** (commit `4c1888b`, G2P-5647) is applied in this checkout on the `performance-test` branch; the fix was reported to raise Pod-1 capacity from ~10 to 30+ concurrent Locust users.
- **Pod-Scale 1, Primary tier, blended (Step 2):** ≥66.3 RPS end-to-end (20 Locust users, 2 failures, p95 420ms); ≥71.0 RPS in-cluster (12 Locust users).
- **Pod-Scale 3, Primary tier, blended:** 122.26 RPS end-to-end / 123.7 RPS in-cluster. Scaling efficiency vs. Pod-1: Pod-2 ≈70% of linear, Pod-3 ≈61% of linear — both below isolated-tier scaling, consistent with AWE being a shared fixed-capacity bottleneck.
- **Blended workload mix:** register_read 40%, cr_read_and_approve 20%, intake_read_and_approve 20%, cr_create 10%, intake_create 10%.
- **Little's Law RPS method:** `RPS = Locust users (peak) ÷ Total time for 1 unit`; `wait_time = between(0.5, 2.0)` is excluded by construction; fires-per-unit ratios from isolated data are used even for blended runs because per-scenario attribution of shared endpoints is impossible in blended raw counts.
- **cr_create anchor:** two mutually exclusive endpoints (`create_change_request` 93% / `create_change_request_for_core_data` 7%); folded into total time as a share-weighted average.
- **Data-volume sensitivity (Primary→Stretch):** blended throughput and p95 essentially flat at end-to-end and in-cluster Pod-1; in-cluster Pod-3 shows ≈18% RPS drop (123.7→101.5) and ≈14% p95 increase. Soak tail latency (max response time) is 31s at Primary vs. 285s at Stretch over 8 hours; p99 creeps at Stretch while p50/p95 hold.
- **Stretch tier, intake_read_and_approve, Pod-3 isolated:** zero approvals completed despite 64 Locust users running the full step — a genuine capacity finding, not a data artifact; no RPS/real-user figure computable for this cell.
- **Known upstream bug:** `get_record_history` in smoke dry run failed 33/33 (`SYS-ERR-001`) due to `change_request_source.value` on a plain `String` column; the call was dropped from the `register_read` task.
- **Endpoints that call AWE** (`list_tasks_for_request`, `submit_task_decision`) degrade as pods scale (p95 increases Pod-1→Pod-3) while endpoints inside registry-platform improve — bottleneck is the AWE hop, not DB/CPU.
- **DB ceiling and stress tier** remain pending; the capacity/sizing model formula cannot yet be fully populated.
- **cr_read_and_approve scenarios** were captured before a fix limiting the scenario to pending tasks only; ×/unit ratios and derived RPS figures are expected to shift on re-run.
- **Pod-1 blended real-concurrent-user multiplier:** ≈9.2× (Primary) / ≈8.2× (Stretch) — ratio of estimated real users to Locust users.

## Terminology introduced

- **Volume-Tier:** test dataset size class — `smoke` (small), `primary` (10M records), `stretch` (50M records), `stress` (pending).
- **Pod-Scale:** number of `staff-portal-api` pod replicas under test (1, 2, or 3).
- **Step 1 (isolated):** each scenario run alone on the pod; measures ceiling in isolation.
- **Step 2 (blended):** all five scenarios run together at their weighted mix; measures real mixed-workload capacity.
- **Step 3 (soak):** 8-hour endurance run; measures memory trend and tail-latency behaviour over time.
- **db-sweep:** a separate database-ceiling sweep run to find the RPS at which the host PostgreSQL saturates under various tuning/volume/VM combinations.
- **fires-per-unit (×N.NN):** how many times a given endpoint fires per one fully-handled record unit; derived from isolated data as `endpoint Request Count ÷ anchor Request Count`.
- **T_real:** the real-world clock time a case worker takes to complete one unit of work, used in the Little's Law real-concurrent-user estimate.
- **AWE:** the approval workflow engine; called by `list_tasks_for_request` and `submit_task_decision`; a fixed-capacity shared dependency that becomes the scaling bottleneck under blended load.
- **SLO:** service-level objective (latency threshold against which PASS/FAIL is determined in `synthesize_templates/*.csv`).

## Cross-references

- `staff-portal-api` — the OpenG2P Registry staff portal API under test.
- `iam-core` — provides JWKS/OIDC-metadata for token verification; the caching fix (G2P-5647) is load-bearing for this benchmark's validity.
- AWE (Approval Workflow Engine) — shared fixed-capacity bottleneck identified under blended load.
- Locust — the load testing tool (version 2.46.3) used to generate all measurements.
- PgBouncer — connection pooler referenced in the DB-ceiling sweep and sizing model.
- `environment-topology.md` — companion document specifying node types (`m5a.4xlarge` compute, `t3a.2xlarge` host-PG), pod specs, and PostgreSQL/PgBouncer configuration.
- `raw-report.md` — the verbatim per-endpoint measurement layer this document interprets.
- `test-scenarios.md` — specifies the Volume-Tier × Pod-Scale matrix and the 3-Step + `db-sweep` model.
- `seeding-design.md` — documents the `change_request_source.value` bug that caused `get_record_history` failures.

## Notes for synthesis

- The capacity/sizing model formula in §Headline is explicitly unpopulated (`R`, `R₃`, `D`, `T`, `V` are placeholders); any entity page citing a sizing formula from this source must note it is a floor/partial result, not a confirmed ceiling.
- `cr_read_and_approve` data across all tiers was collected before a scenario fix (limiting to pending tasks only); all derived RPS and real-user figures for this scenario are expected to change on re-run. Synthesis passes should flag these figures as provisional.
- Stretch-tier Pod-3 `intake_read_and_approve` has no computable RPS — the blended real-concurrent-user total for that cell is a partial sum over 4 of 5 scenarios.
- Pod-2 Stretch blended run is flagged in §5 as broken; treat the Pod-2 Stretch blended figures as unreliable until a re-run is noted.
- Pod-1 `cr_create` Stretch tier shows `search_in_a_register` at ×0.40 fires-per-unit vs. ×0.20 for Pod-2/Pod-3 — noted as an outlier requiring re-run confirmation.
- Soak data (Step 3) is referenced but the full soak tables are not reproduced in this document; they appear in `raw-report.md` sections. The tail-latency finding (285s max at Stretch) is cited in the executive summary but its detailed time-series is in raw data.
- The document is explicitly an interpretation-in-progress: several sections are stubs pending pending `stress` and `db-sweep` runs. Any wiki page synthesising from this source should mark DB-ceiling and stress-tier claims as `confidence: needs-review`.
