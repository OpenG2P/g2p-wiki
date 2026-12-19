---
title: Farmer Registry Celery — Backlog Drain Performance Test Report (Final)
type: source
slug: >-
  source-gitbook-products-registry-registry-performance-benchmarks-celery-final-report
sources:
  - >-
    gitbook/products/registry/registry/performance-benchmarks/celery/final-report.md
related: []
tags:
  - registry
  - celery
  - performance
  - benchmarks
  - backlog-drain
  - worker-scaling
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 170609fcb43329de7f10d27917178045aea8e1eb4b09ba1d68181a62f6c03d55
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/performance-benchmarks/celery/final-report
---
## Origin

GitBook page at `products/registry/registry/performance-benchmarks/celery/final-report.md` — the per-scenario interpretation of Celery beat + worker backlog-drain runs for the Farmer Registry, derived from per-minute CSV data and pod CPU/memory graphs.

## Summary

This report details backlog-drain performance tests for 14 Farmer Registry Celery scenarios across five workflow families: partner ingest, outgest, deduplication, intake ingest, and functional ID allocation. Each scenario was run with the beat held at 1 pod and workers scaled from 1 to 3 pods, against a fixed backlog re-seeded before each pod-count run. A cross-cutting finding is that the live `farmer-registry-celery-beat-producer` deployment overrides all code-level frequency defaults to fire every 10 seconds with per-producer claim sizes of either 3,000 or 20,000 tasks/tick, meaning `pending` reaches 0 early in almost every run and drain time is dominated by worker throughput. Transformation scenarios (`ingest_data_transformation`, `outgest_data_transformation`) are the most CPU-constrained, with worker pods plateauing near the 2 vCPU axis ceiling; `outgest_data_publish` is IO-wait-bound against an external HTTP endpoint rather than CPU-bound. The scenario `dedup_cr_vs_cr` was not measured in this cycle because its JSON-payload-vs-JSON-payload comparison makes a full-backlog run extremely time-consuming. A Blended run covering all 14 scenarios simultaneously is mentioned as the final section but was truncated in the source.

## Key claims

- The live beat deployment fires every **10 seconds** for all producers, overriding the 20s/30s code-level `frequency_s` defaults in `cases.py`.
- Per-producer claim sizes on the live cluster: **3,000 tasks/tick** for classification, transformation, dedup, intake-ingest, and functional-ID scenarios; **20,000 tasks/tick** for `ingest_data`, `change_request_ingest`, and outgest scenarios.
- Scaling 1 → 2 worker pods yields the largest throughput gain in CPU-bound scenarios; 2 → 3 shows diminishing returns (e.g. `ingest_data_classification`: −38% then −13% finish time).
- `ingest_data_transformation` and `outgest_data_transformation` are the most CPU-saturated scenarios, with worker pods plateauing near the 2-vCPU axis ceiling at every pod-scale.
- `outgest_data_transformation` is the slowest-draining scenario overall: ~368 rows/min at 1 pod vs. ~658 rows/min for its sibling `ingest_data_transformation`.
- `change_request_ingest` achieves the highest per-row throughput in the partner-ingest family: 3,353–6,300 rows/min across 1–3 pods.
- `outgest_data_publish` is **not** CPU-bound; worker CPU stays in the 0.9–1.5 cpu band with headroom, consistent with time spent waiting on the external `https://websub.perftest.openg2p.org` publish endpoint.
- `outgest_data_publish` exhibits persistent small `pending` values (1–10 rows) throughout runs at 2- and 3-pod scales, consistent with retry-triggered re-queuing against the external endpoint.
- `dedup_cr_vs_register` workers plateau at only 0.45–0.65 cpu — far from CPU-bound in isolation — contrasting sharply with the blended run's CPU saturation finding.
- `intake_register_ingest` is the only scenario where the beat producer does **not** mark the row before `send_task`; the worker marks it, risking duplicate failed tasks if the beat interval is shortened.
- `dedup_cr_vs_cr` is not yet measured; the scenario is wired up in `cases.py`, `k8s/run.sh`, and the beat/worker code path, but comparing JSON payloads record-by-record makes a full-backlog run extremely time-consuming.
- `ingest_data` and `change_request_ingest` share a single beat producer (`REGISTRY_CELERY_BEAT_INGEST_DATA_BEAT_PRODUCER_FREQUENCY`), isolated by `pipeline_action` column value.
- `ingest_data_transformation` and `outgest_data_transformation` share `REGISTRY_CELERY_BEAT_DATA_TRANSFORMATION_BEAT_PRODUCER_FREQUENCY` — not a contention risk in isolated runs but relevant if both run simultaneously.
- Beat pods show a brief CPU spike at startup then idle for the rest of every run; worker pods carry the sustained load.
- No pod CPU/memory limit threshold lines were drawn in any graph; "likely throttled" judgments are inferred from flat plateaus near the 2-cpu axis top, not from labeled limits.
- The `pod-2/worker-pod-2` CPU/memory screenshot for `outgest_data_transformation` is missing from the results directory and could not be transcribed.

## Terminology introduced

- **Backlog-drain run** — a test where a fixed cohort of rows is re-seeded to `PENDING` and workers drain it completely; measures worker throughput, not beat's enqueue ceiling.
- **Beat claim size** (`..._NO_OF_TASKS`) — the number of rows the beat producer claims per tick before enqueuing.
- **`mark_min`** — the per-minute measurement interval used in the per-scenario CSV data.
- **`pending` / `in_progress` / `done`** — the three task-state counters tracked per minute in the CSV data, reflecting database column status values.
- **`producer_claims_row=False`** — a producer configuration flag (noted for `intake_register_ingest`) indicating the beat producer does not mark the row before `send_task`; the worker marks it instead.
- **Blended run** — a combined test where all 14 measured scenarios ran simultaneously against the same beat and worker pods; described as the final section of the report (source truncated before full content).

## Cross-references

- Farmer Registry Celery beat producer deployment (`farmer-registry-celery-beat-producer`)
- `cases.py` — scenario definitions including `frequency_s`, claim sizes, and `producer_claims_row` flags
- `k8s/run.sh` — test harness script for scenario execution
- Companion documents: `raw-report.md` (raw CSV data source), `test-scenarios.md` (test design), `final-report-summary.md` (summary including confirmed env-var measurements)
- External publish endpoint: `https://websub.perftest.openg2p.org` (used by `outgest_data_publish` scenario)
- Locust (load testing tool used to generate the per-minute CSVs)

## Notes for synthesis

- The source is truncated mid-sentence in the `functional_id_allocation` pod CPU/memory table (pod-3 worker-pod-2 row) and the Blended run section is not present in the ingested content. The functional-ID scenario results (pod-1 through pod-3 throughput rates) are partially present in the data tables but the full observations section and the Blended section are missing.
- Throughput numbers are concrete and well-sourced from CSV data, but the absence of explicit pod CPU/memory limit lines in all graphs means CPU-saturation claims are inferences from plateau shape, not measured facts — the synthesis pass should flag this when making absolute capacity statements.
- The `dedup_cr_vs_cr` gap is an acknowledged open measurement, not a data quality issue; it is a real candidate for `wiki/research-queue.md`.
- The shared beat-producer relationships (ingest_data/change_request_ingest; ingest_data_transformation/outgest_data_transformation; all four dedup producers sharing `REGISTRY_CELERY_BEAT_DEDUPLICATION_BEAT_PRODUCER_FREQUENCY`) have direct implications for production capacity planning when multiple pipelines run concurrently — the entity synthesis pass should capture these coupling points.
