---
title: Raw Report — Celery (beat + worker backlog drain)
type: source
slug: >-
  source-gitbook-products-registry-registry-performance-benchmarks-celery-raw-report
sources:
  - >-
    gitbook/products/registry/registry/performance-benchmarks/celery/raw-report.md
related: []
tags:
  - registry
  - performance
  - celery
  - benchmarks
  - raw-data
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 9c6b212147cde5e8c82df600ba8f9ff4abd7f498163b5bf08cbea7cee824b4bc
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/performance-benchmarks/celery/raw-report
---
## Origin

GitBook page at `products/registry/registry/performance-benchmarks/celery/raw-report.md`; verbatim per-minute CSV data collected by Locust's companion collector (`./k8s/run.sh`) from `locust/celery/results/pod-<workers>/<scenario>/*.csv`.

## Summary

This document is the uninterpreted data layer for the Registry Celery performance benchmarks. It contains every `mark_min` row recorded during backlog-drain runs, one row per minute per scenario per pod scale (1, 2, or 3 worker pods), tracking `pending`, `in_progress`, and `done` counts until all records drain to `done`. Fourteen distinct scenarios were measured in isolation and then together in a blended run; three scenarios (`outgest_topic_register`, `dedup_cr_vs_cr`, `functional_id_updation`) have no CSV data yet. The companion document `final-report.md` applies PASS/FAIL interpretation and derives summary statistics from these rows; `test-scenarios.md §3` documents column meanings. The blended run (all 14 scenarios concurrently, 10 000-row backlogs each, pod-1 only) reveals significantly longer drain times and stalled in-progress plateaus compared to isolated runs.

## Key claims

- Isolated isolated drain times at pod-1 / pod-2 / pod-3 (minutes to full completion):
  - `ingest_data_classification` (50 000 rows): 24 / 15 / 13 min
  - `ingest_data_transformation` (10 000 rows): 16 / 9 / 7 min
  - `ingest_data` (40 000 rows): 24 / 13 / 10 min
  - `change_request_ingest` (50 000 rows): 16 / 10 / 9 min
  - `outgest_data_transformation` (10 000 rows): 28 / 15 / 11 min
  - `outgest_data_publish` (50 000 rows): 22 / 15 / 13 min
  - `dedup_intake_vs_register` (40 000 rows): 24 / 18 / 13 min
  - `dedup_intake_vs_intake` (40 000 rows): 26 / 15 / 13 min
  - `dedup_cr_vs_register` (40 000 rows): 18 / 11 / 8 min
  - `intake_register_ingest` (10 000 rows): 18 / 11 / 8 min
  - `functional_id_allocation` (50 000 rows): 26 / 15 / 12 min
  - `score_compute` (100 000 rows): 17 / 12 / 12 min
  - `completion_score` (100 000 rows): 17 / 11 / 12 min
  - `import_file_process` (20 000 rows via 2 concurrent workers): 15 min at pod-1
- Scaling from 1 to 2 worker pods reduces drain time by approximately 35–45 % for most scenarios; scaling from 2 to 3 pods yields a further 10–25 % reduction, with diminishing returns.
- `outgest_data_transformation` at pod-1 is the slowest scenario by wall-clock time (28 min for 10 000 rows), slower than all partner-ingest scenarios despite a smaller backlog.
- The blended pod-1 run shows prolonged `in_progress` plateaus (many scenarios stall at round multiples such as 10 000, 7 000, 4 000, 1 000 for extended periods), indicating Celery worker contention under concurrent scenario load.
- In the blended pod-1 run, `ingest_data` does not begin draining until minute 85–86 and does not complete within the 112-minute observation window (2 records still `in_progress` at minute 112), making it the most severely affected scenario under contention.
- `import_file_process` in the blended run completes by minute 32, far ahead of most scenarios, because it processes only 2 files concurrently regardless of backlog size.
- Three scenarios lack CSV data: `outgest_topic_register`, `dedup_cr_vs_cr` (deferred — noted in `final-report.md §Deduplication`), and `functional_id_updation`.
- Each scenario maps to a specific database table and status column: e.g., `ingest_data_classification` → table `incoming_raw_data`, column `classification_status`; `dedup_intake_vs_register` → table `g2p_intake_form_submissions`, column `deduplication_status_vs_register`.

## Terminology introduced

- `mark_min` — the minute index at which a row was recorded by the collector; the measurement granularity throughout all CSVs.
- `pod-N` — a pod-scale label denoting N Celery worker pods (plus one beat pod) running in the test cluster.
- `ingest_data_classification` — partner ingest classification stage; tracks `classification_status` on `incoming_raw_data`.
- `ingest_data_transformation` — partner ingest transformation stage; tracks `transformation_status` on `incoming_classified_data`.
- `ingest_data` — partner ingest into the register (pipeline_action ADD); tracks `ingestion_status` on `incoming_classified_data`.
- `change_request_ingest` — partner ingest that updates an existing record; tracks `ingestion_status` on `incoming_classified_data`.
- `outgest_data_transformation` — outgest payload transformation; tracks `transformation_status` on `outgoing_raw_data`.
- `outgest_data_publish` — outgest publish stage; tracks `publish_status` on `outgoing_raw_data`.
- `dedup_intake_vs_register` — deduplication of intake submissions against the register; tracks `deduplication_status_vs_register` on `g2p_intake_form_submissions`.
- `dedup_intake_vs_intake` — deduplication of intake submissions against other intake submissions; tracks `deduplication_status_vs_intake_forms` on `g2p_intake_form_submissions`.
- `dedup_cr_vs_register` — change-request deduplication against the register; tracks `deduplication_register_status` on `g2p_register_change_requests`.
- `dedup_cr_vs_cr` — change-request deduplication against other change requests; deferred, no data.
- `intake_register_ingest` — approved intake submission ingest into the register; tracks `register_ingest_process_status` on `g2p_intake_form_submissions`.
- `functional_id_allocation` — functional ID generation; tracks `id_allocation_status` on `g2p_functional_id_generation_queue`.
- `functional_id_updation` — functional ID update step; no CSV data yet.
- `score_compute` — score computation queue; tracks `compute_status` on `g2p_score_compute_queue`.
- `completion_score` — completion-score computation; tracks `compute_status` on `g2p_completion_score_computation_queue`.
- `import_file_process` — import-file intake ingestion; tracks `intake_form_ingestion_status` on `import_file_process_queue`.
- `outgest_topic_register` — outgest topic-register step; no CSV data yet.
- Blended run — a combined run with one beat pod and N worker pods executing all 14 measured scenarios concurrently, each seeded to 10 000 rows.

## Cross-references

- Registry (OpenG2P social registry module) — the system under test.
- Celery beat and Celery worker — the async task execution layer being benchmarked.
- Locust — the load-generation and metrics-collection tool used for the test.
- `final-report.md` — the interpreted companion report (PASS/FAIL, derived columns) built from this raw data.
- `test-scenarios.md` — defines the column meanings used throughout all CSVs.

## Notes for synthesis

- The raw data is too granular to replicate in a wiki page; synthesis passes should characterise throughput rates and scaling factors rather than reproduce the tables. The authoritative numbers live in this source.
- The blended run is pod-1 only; there are no pod-2 or pod-3 blended runs in this document, so contention behaviour at higher scales cannot be inferred from this source alone.
- `ingest_data` in the blended pod-1 run does not complete within 112 minutes (2 records remain `in_progress`). Whether this is a stall, a known Celery hang, or expected behaviour under extreme contention is not explained in this document — `final-report.md` likely addresses it.
- The `import_file_process` isolated test uses a backlog of 20 000 rows but the CSV filename is `import_file_process-workers-1-size-2.csv`, suggesting the size field in the filename refers to concurrent worker threads (2), not backlog size; this naming inconsistency could confuse synthesis.
- Rounding artefacts appear in the blended run (pending counts are always exact multiples of 1 000 for several consecutive minutes), suggesting Celery's beat scheduler dispatches tasks in fixed-size chunks, not continuously — this is an observable scheduling behaviour not explicitly described in the document.
