---
title: Test Scenarios for staff-api — Registry Performance Benchmarks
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
  - benchmarks
  - staff-api
  - load-testing
  - locust
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 6eac0c7641aa82168a16d01be6c6286821c34695c977f06f889500f6738e44af
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/performance-benchmarks/staff-api/test-scenarios
---
## Origin

GitBook page at `products/registry/registry/performance-benchmarks/staff-api/test-scenarios.md` in the OpenG2P documentation repository.

## Summary

This document specifies the complete performance benchmark methodology for the OpenG2P Registry `staff-portal-api`. It defines five test objectives (per-pod capacity, time-stability, horizontal scaling factor, database ceiling, and a sizing model) and frames all capacity runs within a **Volume-Tier × Pod-Scale matrix** (tiers: smoke/10K, primary/10M, stretch/50M, stress/100M records; pod scales 1–3). Within each selected matrix cell, three steps repeat: Step 1 isolated (one scenario at a time, SLO/CPU-breach ramp-to-freeze), Step 2 blended (80:20 read:write weighted mix, same ramp mechanics), and Step 3 soak (8-hour fixed-load stability check). A separate `db-sweep` exercise—outside the matrix—varies PostgreSQL configuration and VM sizing to find the database ceiling. Five Locust scenarios cover the dominant read path, change-request creation, change-request approval, intake submission creation, and intake approval; SLOs are per-endpoint-class (Read 800 ms p95, Search 900 ms p95, Write 1000 ms p95, Write+AWE 1200 ms p95).

## Key claims

- The performance testing scope is **staff-api only**; partner-api and Celery async pipeline each have separate test-scenario documents; async pipeline throughput is explicitly out of scope for this round.
- All five test scenarios acquire one OIDC token per simulated user at `on_start`, cached and refreshed on expiry, so the Keycloak token endpoint is not under test.
- The blended load is an **80:20 read:write mix** by user weight: `register_read` 40%, `cr_read_and_approve` 20%, `intake_read_and_approve` 20%, `cr_create` 10%, `intake_create` 10%.
- The ramp-to-freeze mechanic (`SLOStepRampShape`) freezes—never steps down—when any endpoint's p95 **or** p99 exceeds its SLO for two consecutive 30-second windows (minimum 100 successful samples per window), **or** pod CPU exceeds 1.85 vCPU for two consecutive 10-second `kubectl top` polls (quorum: 2-of-3+ pods).
- Failure counts (5xx, timeouts) are logged but never trigger the freeze and do not enter the p95/p99 calculation—only successful request times count.
- The soak run (`SOAK_USERS=36`, `SOAK_MAX_RPS=172`) is **not** derived from the cell's Step 2 measured ceiling; identical values were reused at both `primary` and `stretch` tiers despite Step 2 freezing at different user counts (32 vs. 52) and RPS (123.70 vs. 124.13).
- Scaling factor and data-volume sensitivity are **derived** from the matrix, not separate load-generation runs.
- `db-sweep` is structurally separate from the Volume-Tier × Pod-Scale matrix; it drives blended load from enough app pods to push the DB to failure while varying `postgresql.conf`, PgBouncer, VM size, and disk IOPS.
- The `register_read` scenario fires up to 20+ API calls per user iteration (search, record detail, all tabs with per-tab CR pagination and version history), making it the dominant read path.
- `cr_read_and_approve` deliberately removes the client-side `check_change_request_sequence` pre-check because multiple pending CRs on the same section are no longer possible; the server-side sequence check on `submit_task_decision` remains and is scoped by `internal_record_id`.
- `intake_create` uses non-sticky search anchoring (each generated farmer gets a random anchor), so live-created records are findable by other scenarios.

## Terminology introduced

- **Volume-Tier** — the seeded data size for a test run: `smoke` (10K), `primary` (10M), `stretch` (50M), `stress` (100M) farmer records.
- **Pod-Scale** — the number of `staff-portal-api` replicas under test, with HPA disabled and `requests == limits`.
- **SLOStepRampShape** — custom Locust shape class (`locust/api/shared/slo_shape.py`) implementing the ramp-to-freeze logic based on per-endpoint SLO breach and pod CPU breach conditions.
- **BlendedRampShape** — subclass of `SLOStepRampShape` with no logic changes, used for Step 2 to spawn all five weighted scenarios instead of one.
- **SUSTAIN_MINUTES** — the hold window after the ramp freezes; reported stats come from this window, not the ramp.
- **db-sweep** — the separate PostgreSQL-side configuration sweep exercise, outside the Volume-Tier × Pod-Scale matrix.
- **scaling factor** — `max_rps(pod_scale=N) / max_rps(pod_scale=1)`, derived from Step 2 results.
- **scaling efficiency** — `scaling_factor(N) / N`; 1.0 indicates perfect linear scaling.
- **data-volume sensitivity** — percentage change in max RPS and absolute change in p95 latency across Volume-Tiers at fixed Pod-Scale.
- **IN_CLUSTER_SOAK** — environment flag that activates the token-bucket RPS rate cap and pod pinning for soak runs; soak must run in-cluster.
- **Search-text anchoring** — the practice of each simulated user picking and sticking to a fixed 4-character search term from `seed_manifest.json`, so reads spread across a reproducible result set.
- **AWE** — workflow/task engine referenced via `/awe/list_tasks_for_request` and `/awe/submit_task_decision` endpoints; `awe_request_id` links change requests and intake submissions to AWE tasks.

## Cross-references

- Registry staff-portal-api (`registry-platform/apis/...`) — the system under test.
- `environment-topology.md` — single source of truth for pod vCPU/RAM spec and node configuration; referenced but not reproduced here.
- `seeding-design.md` — describes the data generator that produces Volume-Tier datasets and the `seed_manifest.json` used by locustfiles.
- `raw-report.md` and `final-report.md` — output artefacts; `create_raw_report.py` and `synthesize_report.py` regenerate them.
- Partner-api and Celery test-scenario documents (`../partner-api/test-scenarios.md`, `../celery/test-scenarios.md`).
- Keycloak — OIDC token provider on the hot path; monitored but not benchmarked.
- MinIO — object storage for document uploads; used in `cr_create` and `intake_create` via multipart upload.
- Kafka — listed as an out-of-scope provided dependency.
- PostgreSQL — the database under test in `db-sweep`; tuning targets include `shared_buffers`, `work_mem`, `effective_cache_size`, `max_connections`, autovacuum, PgBouncer.
- Prometheus/Grafana and `postgres_exporter` / `pg_stat_statements` — observability stack required before entering any matrix cell.
- Locust — load-testing framework; [`blended_locustfile.py`](https://github.com/OpenG2P/farmer-registry/blob/develop/performance-testing/locust/api/staff-api/blended/blended_locustfile.py), [`soak_locustfile.py`](https://github.com/OpenG2P/farmer-registry/blob/develop/performance-testing/locust/api/staff-api/blended/soak_locustfile.py), `slo_shape.py`, [`rps_gate.py`](https://github.com/OpenG2P/farmer-registry/blob/develop/performance-testing/locust/api/shared/rps_gate.py), [`in_cluster.py`](https://github.com/OpenG2P/farmer-registry/blob/develop/performance-testing/locust/api/shared/in_cluster.py) are the key files in `farmer-registry/performance-testing/`.

## Notes for synthesis

- The soak parameter choice (identical `SOAK_USERS=36`/`SOAK_MAX_RPS=172` at both `primary` and `stretch` despite different Step 2 ceilings) is explicitly flagged in the document as a known inconsistency — the entity/comparison page for Registry performance should note this as a methodology caveat.
- The document references several supporting files (`seed_manifest.json`, [`k8s/soak-job.yaml`](https://github.com/OpenG2P/farmer-registry/blob/develop/performance-testing/locust/api/k8s/soak-job.yaml), `blended-capacity.csv`, `isolated-capacity.csv`, `soak.csv`, `db-sweep.csv`) that are in the `farmer-registry` GitHub repo, not in GitBook; the wiki should point at the repo rather than trying to replicate that content.
- `get_file_url` SLO is explicitly "reserved for future use" — a minor gap worth tracking if a later version of this doc expands coverage.
- The document does not specify the exact pod vCPU/RAM values directly — always defers to `environment-topology.md`. Any entity page summarising the benchmark setup must include that linked doc as a source.
