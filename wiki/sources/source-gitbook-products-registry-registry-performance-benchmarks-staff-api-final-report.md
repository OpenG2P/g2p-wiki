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
  - registry
  - performance
  - benchmarks
  - staff-api
  - capacity-planning
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: medium
source_hash: 7022f1a13e1aeec2a545957f94e7c06651508f0a2988712811f8db42690a61b8
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/performance-benchmarks/staff-api/final-report
---
## Origin

GitBook page at `gitbook/products/registry/registry/performance-benchmarks/staff-api/final-report.md` — the interpreted synthesis layer over raw Locust CSV output for the OpenG2P Registry `staff-portal-api`, covering Volume-Tier × Pod-Scale test cells.

## Summary

This report documents performance benchmark results for the OpenG2P Registry `staff-portal-api` using a 3-Step + `db-sweep` test model across Volume-Tiers (Smoke, Primary 10M records, Stretch 50M records; Stress pending) and Pod-Scales 1–3 (2 vCPU / 2 GB each). It introduces a Little's Law–based methodology to convert Locust throughput into real-concurrent-user equivalents, defining "one unit of work" as a fully-handled record journey across five scenarios: `register_read`, `cr_create`, `cr_read_and_approve`, `intake_create`, and `intake_read_and_approve`. At the Primary 10M-record tier with Pod-Scale 1, the blended workload (Step 2) sustains ≥66.3 RPS end-to-end and ≥71.0 RPS in-cluster at near-zero failures (fixed-concurrency floor, not ramp-to-failure ceiling). Pod-Scale 3 reaches ~122–124 RPS at ~61% linear scaling efficiency, with AWE identified as a shared fixed-capacity bottleneck limiting scaling. Data-volume sensitivity is largely flat on throughput/p95 at Primary vs. Stretch, but soak tests reveal significant tail-latency degradation at 50M records (max response time 285s vs. 31s over 8 hours). The DB ceiling sweep (`db-sweep`) and Stress-tier runs remain pending, leaving the sizing model formula partially unpopulated.

## Key claims

- Pod-Scale 1 (`staff-portal-api` 2 vCPU / 2 GB) sustains **≥66.3 RPS end-to-end** / **≥71.0 RPS in-cluster** blended at Primary (10M) tier — these are fixed-concurrency floors, not ramp-to-failure SLO ceilings.
- Pod-Scale 3 blended capacity: **~122.3 RPS end-to-end** / **~123.7 RPS in-cluster** at Primary; scaling efficiency ≈61% of linear vs. Pod-1.
- AWE (Approval Workflow Engine) is the shared fixed-capacity bottleneck: endpoints that call AWE (`list_tasks_for_request`, `submit_task_decision`) degrade as pod count increases while registry-internal endpoints improve.
- Data-volume effect (Primary 10M → Stretch 50M): blended throughput and p95 are essentially flat end-to-end and in-cluster at Pod-1; in-cluster Pod-3 shows ≈18% RPS drop (123.7→101.5) and ≈14% p95 increase.
- Soak (8h): tail latency at Stretch reaches max 285s vs. 31s at Primary; p99 creeps at Stretch while p50/p95 hold — throughput is stable but the tail degrades meaningfully at 5× record count.
- An IAM-core JWKS/OIDC-metadata cache fix (`iam` commit `4c1888b`, G2P-5647) raised Pod-1 capacity from ~10 to 30+ concurrent Locust users.
- Real-concurrent-user multiplier (blended Locust users → real users): approximately **9–11×** at Primary tier across pod scales.
- `cr_create` scenario has two mutually exclusive anchor endpoints (`create_change_request` / `create_change_request_for_core_data`; ~93%/7% split); both are folded into the per-unit time as a share-weighted average.
- At Stretch tier, `intake_read_and_approve` at Pod-Scale 3 completed **zero approvals** in the isolated run — a genuine capacity finding, not missing data.
- DB ceiling (`db-sweep`) and Stress-tier data are **pending**; the headline sizing model formula remains unpopulated (R, R₃, D, sizing formula all TBD).
- Methodology caveat: `cr_read_and_approve` data was captured before a code change limiting it to pending tasks only — ×/unit ratios and derived figures will shift on re-run.
- A dry-run finding corrected a results-folder ingress label mismatch (`in-cluster` vs. `end-to-end`); results are now segmented by ingress at the top level.
- `register_read`'s `get_record_history` call was dropped from the scenario after failing 33/33 in the smoke run (bug: `change_request_source.value` on a plain `String` column).

## Terminology introduced

- **Volume-Tier** — dataset size category: `smoke` (small), `primary` (10M records), `stretch` (50M records), `stress` (pending).
- **Pod-Scale** — number of `staff-portal-api` pods: 1, 2, or 3.
- **Step 1 (isolated)** — each scenario tested in isolation; produces per-scenario capacity ceilings.
- **Step 2 (blended)** — all five scenarios running concurrently with weighted user distribution; produces realistic mixed-workload capacity.
- **Step 3 (soak)** — 8-hour endurance run; monitors RPS, p95, error rate, pod memory, DB connections.
- **db-sweep** — database capacity sweep: threshold RPS + first bottleneck per tuning/volume/VM scenario.
- **RPS (computed)** — Locust users (peak) ÷ Total time for 1 unit; excludes `wait_time` by construction.
- **T\_real** — real completion time for one unit of work (used in Little's Law: real concurrent users = RPS × T\_real).
- **AWE (Approval Workflow Engine)** — external service called for task-based endpoints; identified as fixed-capacity shared bottleneck.
- **fires-per-unit (×N.NN)** — how many times an endpoint fires per one completed unit of work (endpoint request count ÷ anchor endpoint request count).
- **Blended ratio** — real concurrent users ÷ Locust users; ≈9–11× observed at Primary tier.
- **Knee chart** — latency-vs-RPS curve showing saturation point; pending (requires ramp-to-failure run).
- **SLO** — service level objective; p95 latency threshold; specific value not stated in this document.

## Cross-references

- Registry staff-portal-api (`staff-portal-api`)
- Registry platform (registry-platform)
- AWE (Approval Workflow Engine)
- IAM-core / Keycloak (JWKS/OIDC-metadata cache fix, commit `4c1888b`, G2P-5647)
- Locust (load testing tool, version 2.46.3)
- PgBouncer (PostgreSQL connection pooler, mentioned in sizing model)
- environment-topology.md (pod specs, DB/PgBouncer configuration — referenced but not reproduced)
- raw-report.md (verbatim per-endpoint measurements)
- test-scenarios.md (Volume-Tier × Pod-Scale matrix definition)
- seeding-design.md (seed data design; `change_request_source.value` bug documented there)

## Notes for synthesis

- The sizing model (deliverable #10) is **structurally defined but numerically empty** — R, R₃, D, and the sizing formula are all placeholders. Any entity or concept page referencing this report's capacity numbers should note they are floors from fixed-concurrency runs, not confirmed SLO ceilings.
- `db-sweep` results are pending; no DB bottleneck RPS or sizing recommendation can be derived yet.
- Stress-tier data is entirely absent.
- `cr_read_and_approve` data predates a code change and needs re-run; derived figures for that scenario should be treated as provisional.
- The Stretch-tier `intake_read_and_approve` Pod-3 zero-completions finding is flagged as a genuine capacity issue but has no root-cause diagnosis in this document.
- Pod-3 Stretch-tier `register_read`: Pod-1 had zero CR-related calls due to sparse CR backlog at 50M records — this understates Pod-1's true per-unit cost and is a real data-volume effect worth calling out in capacity guidance.
- Blended Stretch Pod-2 run is flagged as broken/unreliable in §5; its real-user estimate should not be trusted until re-run.
- The report explicitly notes that blended-tier RPS figures are **not** ramp-to-failure SLO ceilings — entities or playbooks should not present them as confirmed maximums.
- confidence is `medium` because large sections of the capacity model are pending (db-sweep, stress tier, ramp-to-failure runs) and several data anomalies are flagged for re-run confirmation.

## Links in the source

- [helm/openg2p-awe/values.yaml](https://github.com/OpenG2P/awe/blob/develop/helm/openg2p-awe/values.yaml)
