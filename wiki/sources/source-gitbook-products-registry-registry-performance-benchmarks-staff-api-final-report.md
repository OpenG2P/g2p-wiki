---
title: Staff API Performance Benchmarks — Final Report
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
  - registry
  - staff-api
  - capacity-planning
  - locust
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: medium
source_hash: afd6401cb02382c85904d8397fd915d454941b0861ae161e2320a339bac0eed0
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/performance-benchmarks/staff-api/final-report
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/performance-benchmarks/staff-api/final-report.md` — the interpretation layer over the raw Locust benchmark results for the OpenG2P Registry `staff-portal-api`, covering Volume-Tier × Pod-Scale runs with the farmer registry.

## Summary

This document is the interpreted final report for a Locust-based performance benchmark of the `staff-portal-api`. It describes a pipeline from raw Locust CSV output through synthesis scripts to curated SLO/PASS-FAIL tables. Tests ran across three Volume-Tiers (Smoke, Primary 10M records, Stretch 50M records; Stress tier still pending), three Pod-Scales (1/2/3), and two ingress paths (end-to-end and in-cluster), covering five workflow scenarios: `register_read`, `cr_create`, `cr_read_and_approve`, `intake_create`, and `intake_read_and_approve`. As of this report, the headline capacity floor is ≥66.3 RPS end-to-end blended at Pod-Scale 1 over the Primary tier, rising to 122.3 RPS at Pod-Scale 3 (≈61% linear efficiency); the full ramp-to-failure SLO ceiling and DB-ceiling sweep (`db-sweep`) remain pending, so the sizing model formula is not yet computable. A key prerequisite fix — the IAM-core JWKS/OIDC-metadata cache (commit `4c1888b`, G2P-5647) — tripled the per-pod concurrent-user capacity and was confirmed in-checkout before these runs.

## Key claims

- **IAM-core cache fix (G2P-5647, commit `4c1888b`):** raised Pod-Scale 1 usable concurrency from ~10 to 30+ Locust users; confirmed applied on the `performance-test` branch of the `iam` repo.
- **Pod-Scale 1 blended floor:** ≥71.0 RPS in-cluster / ≥66.3 RPS end-to-end at 12/20 concurrent Locust users, Primary tier — these are **fixed-concurrency floors**, not ramp-to-failure SLO ceilings.
- **Pod-Scale 3 blended floor:** 123.7 RPS in-cluster / 122.3 RPS end-to-end (efficiency ≈58–61% of linear scaling from Pod-Scale 1).
- **AWE is the shared scaling bottleneck:** endpoints that call out to AWE (Automated Workflow Engine) degrade latency as pod count increases, while endpoints that stay inside registry-platform improve; this caps blended scaling efficiency well below linear.
- **Data-volume sensitivity (Primary 10M → Stretch 50M):** blended throughput and p50/p95 are essentially flat at end-to-end and in-cluster Pod-1; in-cluster Pod-3 shows ≈18% RPS drop (123.7→101.5) and ≈14% p95 increase; soak tail latency (max response time) reaches 285s at Stretch vs. 31s at Primary over an 8h window, with real p99 creep at Stretch that Primary didn't show.
- **Stretch-tier capacity anomaly:** `intake_read_and_approve` at in-cluster Pod-3/Stretch completed zero approvals during the isolated run — no RPS figure is computable for that cell; treated as a genuine capacity finding.
- **Sizing model not yet computable:** requires a ramp-to-failure blended run and a completed `db-sweep`; DB ceiling RPS and bottleneck identity are still blank in the report.
- **Methodology — Little's Law per-record unit:** RPS is calculated as `Locust users ÷ Total time for 1 unit`, where one unit is a fully-handled record journey (e.g., search → all tabs → all pending CRs → all versions). `wait_time = between(0.5, 2.0)` is excluded by construction; fires-per-unit multipliers come from isolated runs to avoid cross-scenario attribution contamination in blended runs.
- **`cr_read_and_approve` caveat:** all three tiers' data for this scenario were captured before a code change that restricts it to pending tasks only; ×/unit ratios and derived figures are expected to shift on re-run.
- **`get_record_history` dropped from `register_read`:** failed 33/33 in the smoke dry run (`SYS-ERR-001` — `change_request_source.value` on a plain `String` column); excluded from all subsequent scenarios.
- **Ingress labelling bug (resolved):** early dry-run results mistakenly labelled end-to-end runs as in-cluster; corrected and results re-segmented by ingress.
- **Blended run weight distribution:** register_read 40%, cr_read_and_approve 20%, intake_read_and\_approve 20%, cr_create 10%, intake_create 10%.

## Terminology introduced

- **Volume-Tier:** dataset size category: Smoke (small seed), Primary (10M farmer records), Stretch (50M), Stress (pending).
- **Pod-Scale:** number of `staff-portal-api` pods deployed (1, 2, or 3).
- **Step 1 (isolated):** a scenario run with only that workload on the pod.
- **Step 2 (blended):** all five scenarios running concurrently on the same pod at a fixed Locust user count.
- **Step 3 (soak):** 8-hour endurance run monitoring memory trend, p95, error rate.
- **db-sweep:** a dedicated database-ceiling sweep test varying tuning parameters (worker count, pool size, indexes, PgBouncer, `max_connections`, gp3 IOPS) to find the threshold RPS at which PostgreSQL becomes the bottleneck.
- **AWE (Automated Workflow Engine):** a downstream service called by task-related endpoints (`list_tasks_for_request`, `submit_task_decision`); its fixed capacity is the primary ceiling on horizontal scaling efficiency.
- **T_real:** the realistic elapsed time a caseworker takes to complete one unit of work (used in Little's Law to convert RPS to real concurrent users).
- **fires-per-unit (×N.NN multiplier):** how many times one endpoint fires per single-record workflow unit (e.g., once per tab the record has).
- **SLO-confirmed ceiling:** the max sustainable RPS at which p95 stays within SLO, determined by ramp-to-failure; not yet measured as of this report.

## Cross-references

- Registry staff portal API (`staff-portal-api`)
- Farmer registry (product context)
- IAM-core module (JWKS/OIDC-metadata caching, commit `4c1888b`, G2P-5647)
- AWE (Automated Workflow Engine) — shared dependency creating scaling ceiling
- PgBouncer / PostgreSQL — targeted in `db-sweep` configuration tuning
- Locust 2.46.3 — load generation tool
- `environment-topology.md` — pod specs and DB configuration reference
- `raw-report.md` — verbatim per-endpoint measurement source
- `test-scenarios.md` — Volume-Tier × Pod-Scale matrix definition
- `seeding-design.md` — seed data design; `change_request_source.value` bug documented there
- `scripts/synthesize_report.py` — post-processing script producing curated CSVs

## Notes for synthesis

- The sizing model formula (headline deliverable #10) has placeholder blanks — DB ceiling RPS, bottleneck, and pod/DB sizing recommendations are not yet populated. Any entity page synthesising capacity numbers from this source must flag them as floors/partial.
- `cr_read_and_approve` figures across all tiers are explicitly marked stale pending a re-run after the pending-tasks-only code change; treat derived RPS/real-user numbers for this scenario with low confidence.
- Pod-3/Stretch `intake_read_and_approve` produced zero completions — this is a capacity ceiling signal, not missing data, and is worth surfacing in any entity or comparison page discussing high-volume intake approval throughput.
- The Stretch-tier Pod-2 blended run is flagged in §5 as broken/unreliable; the 10.2× blended ratio derived from it should not be cited.
- The document is in an in-progress state: Stress tier, `db-sweep`, and ramp-to-failure blended runs are all pending. Confidence is `medium` due to the volume of pending measurements and explicitly stale scenario data.

## Links in the source

- [../locust/api/templates/staff-api/](https://github.com/OpenG2P/farmer-registry/tree/develop/performance-testing/locust/api/templates/staff-api)
- [k8s/soak-job.yaml](https://github.com/OpenG2P/farmer-registry/blob/develop/performance-testing/locust/api/k8s/soak-job.yaml)
- [soak_locustfile.py](https://github.com/OpenG2P/farmer-registry/blob/develop/performance-testing/locust/api/staff-api/blended/soak_locustfile.py)
- [helm/openg2p-awe/values.yaml](https://github.com/OpenG2P/awe/blob/develop/helm/openg2p-awe/values.yaml)
- [postgres-settings/pgbouncer-config.txt](https://github.com/OpenG2P/farmer-registry/blob/develop/performance-testing/postgres-settings/pgbouncer-config.txt)
