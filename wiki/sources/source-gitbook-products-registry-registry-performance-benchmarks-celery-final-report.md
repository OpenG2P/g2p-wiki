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
  - worker-scaling
  - backlog-drain
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: deca65058fef0bbc387a75ce6b0c6b6cf4c624e1e4eb14ec1cfaf082c56b4656
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/performance-benchmarks/celery/final-report
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/performance-benchmarks/celery/final-report.md`, part of the OpenG2P Farmer Registry performance benchmarking series. Companion documents referenced within: `raw-report.md` (per-minute CSV data), `test-scenarios.md` (test design), and `final-report-summary.md` (deployment env-var confirmation).

## Summary

This report presents per-scenario interpretation of Celery beat + worker backlog-drain runs for the Farmer Registry. Fourteen distinct task scenarios (partner ingest, outgest, deduplication, intake ingest, and functional ID allocation) are each measured against fixed backlogs of 10,000–50,000 rows, with worker pod count varied 1 → 2 → 3 while beat is held at 1 pod. A cross-cutting note establishes that the live deployment overrides all beat producers to fire every 10 seconds with per-producer claim sizes of 3,000 or 20,000 tasks/tick (confirmed from live deployment env vars), which explains why `pending` reaches zero well before the first minute in most scenarios. Throughput scales sub-linearly with worker pods across all scenarios, and the primary bottleneck varies by scenario: transformation workers are CPU-saturated near the 2-vCPU ceiling, dedup and ingest workers show headroom, and outgest-publish workers are IO-wait-bound on external HTTP calls. One scenario (`dedup_cr_vs_cr`) remains unmeasured due to a JSON payload comparison bottleneck that makes full-backlog runs impractical.

## Key claims

- The live beat deployment fires every **10 seconds** per producer (overriding code-level defaults of 20s/30s), with **3,000** tasks/tick for most producers and **20,000** tasks/tick for `ingest_data`, `change_request_ingest`, `outgest_data_transformation`, and `outgest_data_publish`.
- `ingest_data_classification` (50,000-row backlog): 1 worker finishes in 24 min (~2,185 rows/min); 2 workers in 15 min (~3,607 rows/min); 3 workers in 13 min (~3,977 rows/min). Diminishing returns: 1→2 saves 38%, 2→3 saves only 13%. Workers are CPU-bound near the 2-vCPU ceiling.
- `ingest_data_transformation` (10,000-row backlog): 1 worker finishes in 16 min (~658 rows/min); 2 in 9 min (~1,206 rows/min); 3 in 7 min (~1,703 rows/min). Most CPU-saturated scenario in the full set — workers plateau right at the top of the 2-vCPU axis.
- `ingest_data` (40,000-row backlog): 1 worker finishes in 24 min (~1,718 rows/min); 2 in 13 min (~3,154 rows/min); 3 in 10 min (~4,112 rows/min). Workers plateau 1.0–1.8 vCPU with more headroom than transformation, consistent with register writes being cheaper per row.
- `change_request_ingest` (50,000-row backlog): fastest partner-ingest throughput at 3 workers (~6,300 rows/min, finishing in 9 min). Exhibits a distinctive two-batch claim pattern: `pending` drops 50,000 → 10,000 at mark 1 and stays at 10,000 through mark 2 before reaching 0 — a property of the shared `ingest_data` beat producer, not of worker count.
- `outgest_data_transformation` (10,000-row backlog): slowest draining scenario overall — 28/15/11 minutes at 1/2/3 workers (~368/728/1,015 rows/min). CPU-saturated, same signature as `ingest_data_transformation`. One CPU/memory screenshot (`pod-2/worker-pod-2.png`) is genuinely missing from the results directory.
- `outgest_data_publish` (50,000-row backlog): `pending` does not remain at 0 after the initial drain; small groups (1–10 rows) repeatedly cycle back to `PENDING` throughout the run — consistent with retries against the external `https://websub.perftest.openg2p.org` publish endpoint. Workers plateau at 0.9–1.5 vCPU with headroom, confirming IO-wait-bound rather than CPU-bound behaviour.
- `dedup_intake_vs_register` (40,000-row backlog): slowest dedup scenario at 24/18/13 minutes (1/2/3 workers, ~1,758/2,400/3,399 rows/min). Workers plateau ~0.85–1.1 vCPU — not CPU-bound.
- `dedup_intake_vs_intake` (40,000-row backlog): 26/15/13 minutes (1/2/3 workers, ~1,591/2,885/3,155 rows/min). Worker CPU drops to 0.4–0.75 vCPU at 3 pods, no sign of CPU saturation at any scale.
- `dedup_cr_vs_register` (40,000-row backlog): 18/11/8 minutes (1/2/3 workers, ~2,274/3,981/5,580 rows/min). Workers plateau at only 0.45–0.65 vCPU — well under the 2-vCPU limit, with the most headroom of any measured dedup scenario.
- `dedup_cr_vs_cr`: **not measured**. Requires JSON-payload row-by-row comparison with no indexed/structured column to run against — makes a full-backlog run extremely time-consuming. All harness components (cases.py, k8s/run.sh, beat/worker code paths) are in place.
- `intake_register_ingest` (10,000-row backlog): 18/11/8 minutes (1/2/3 workers, ~566/962/1,313 rows/min). The only scenario where the beat producer does **not** mark the row `PROCESSING` before `send_task` — the worker does, after checking `draft_status = FINAL`. This risks duplicate failed tasks in worker logs if the beat interval is shortened; logs were not captured in this cycle.
- `functional_id_allocation` (50,000-row backlog): 26/15/12 minutes (1/2/3 workers). Worker CPU oscillates 0.8–1.4 vCPU with IO-wait-like dips, not flatlined at the ceiling. Completion of an allocation task sets `id_updation_status` to `PENDING`, causing `functional_id_updation_beat_producer` to begin enqueuing follow-on work onto the same queue during the run.
- Beat pods consistently show a brief CPU spike at startup (0.5–1.7 vCPU) then idle to near zero — beat is not the throughput ceiling in any measured scenario (possible exception flagged for `score_compute` in the summary, not covered in this document).
- A **Blended** run where all 14 measured scenarios ran simultaneously is mentioned as a final section in the document, but the full content was truncated before that section was reached.

## Terminology introduced

- **backlog-drain run**: A test where a fixed-size cohort of rows is pre-seeded to `PENDING` and timed until all rows reach `done`, under a given worker pod count.
- **mark_min**: Per-minute timestamp column in the per-minute CSV data; row at `mark_min N` reflects state at the N-th minute of the run.
- **done this minute**: Derived column (not raw Locust/collector output) representing incremental completions per minute.
- **beat producer**: The Celery beat process that claims rows from a status column and enqueues tasks; fires on a configurable frequency with a configurable claim size per tick.
- **producer_claims_row=False**: Flag on `intake_register_ingest`'s beat producer indicating the beat does not mark the row before `send_task`; the worker marks it, creating a duplicate-enqueue risk.
- **`id_updation_status` leak**: Side effect of `functional_id_allocation` completion — sets `id_updation_status = PENDING`, which activates the sibling updation producer on the same worker queue during an allocation drain run.

## Cross-references

- Farmer Registry (OpenG2P Registry module)
- Celery beat and worker Kubernetes deployments (`farmer-registry-celery-beat-producer`, `farmer-registry-celery-worker`)
- `incoming_raw_data` table (classification_status column)
- `incoming_classified_data` table (transformation_status, ingestion_status columns)
- `outgoing_raw_data` table (transformation_status, publish_status columns)
- `g2p_intake_form_submissions` table (deduplication_status_vs_register, deduplication_status_vs_intake_forms, register_ingest_process_status columns)
- `g2p_register_change_requests` table (deduplication_register_status, deduplication_change_request_status columns)
- `g2p_functional_id_generation_queue` table (id_allocation_status, id_updation_status columns)
- External WebSub endpoint (`https://websub.perftest.openg2p.org`) used by outgest-publish workers
- `cases.py` (test scenario definitions)
- `k8s/run.sh` (scenario orchestration)
- `raw-report.md`, `test-scenarios.md`, `final-report-summary.md` (companion benchmark documents)

## Notes for synthesis

- The document was truncated before the **Blended** section (all 14 scenarios simultaneously), which the report itself calls out as a distinct finding about CPU saturation. The synthesis pass should seek `final-report-summary.md` for blended-run conclusions.
- No pod resource limits are drawn on any CPU/memory graphs — all "likely throttled" or "headroom" judgements are inferred from plateau shapes relative to axis maxima, not from labeled limit lines. This introduces uncertainty in absolute headroom claims.
- The `dedup_cr_vs_cr` gap is an acknowledged open measurement, not a data-collection error — worth tracking in the research queue.
- `outgest_data_transformation` has a known missing data point (`pod-2/worker-pod-2.png`), explicitly called out in the document.
- The two transformation scenarios (`ingest_data_transformation` and `outgest_data_transformation`) share the same beat frequency env var (`REGISTRY_CELERY_BEAT_DATA_TRANSFORMATION_BEAT_PRODUCER_FREQUENCY`) — a potential contention risk if both are run together, not measured in this cycle.
- `ingest_data` and `change_request_ingest` share one beat producer (same table/column, differentiated by `pipeline_action` = ADD vs UPDATE); the two-batch claim pattern on `change_request_ingest` is a direct consequence of that sharing.

## Links in the source

- [poverty.py](https://github.com/OpenG2P/farmer-registry/blob/develop/farmer-extension/src/openg2p_registry_farmer_extension/score_compute/services/poverty.py)
- [celery/openg2p-registry-celery-beat/src/openg2p_registry_celery_beat/config.py](https://github.com/OpenG2P/registry-platform/blob/develop/celery/openg2p-registry-celery-beat/src/openg2p_registry_celery_beat/config.py)
- [farmer-extension/src/openg2p_registry_farmer_extension/templates/dci_to_openg2p_farmer.json.j2](https://github.com/OpenG2P/farmer-registry/blob/develop/farmer-extension/src/openg2p_registry_farmer_extension/templates/dci_to_openg2p_farmer.json.j2)
