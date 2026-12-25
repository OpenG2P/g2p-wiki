---
title: Test Scenarios for Celery (Registry Performance Benchmarks)
type: source
slug: >-
  source-gitbook-products-registry-registry-performance-benchmarks-celery-test-scenarios
sources:
  - >-
    gitbook/products/registry/registry/performance-benchmarks/celery/test-scenarios.md
related: []
tags:
  - registry
  - performance
  - celery
  - benchmarking
  - worker-scaling
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 81610a8f294c4318fbd2184003fd847c9b81cac42d8b3ba5b65209a91ed39c2f
source_urls:
  - https://docs.openg2p.org/products/registry/registry/performance-benchmarks/celery/test-scenarios
---
## Origin

GitBook page at `gitbook/products/registry/registry/performance-benchmarks/celery/test-scenarios.md`, part of the OpenG2P Registry performance benchmarks section.

## Summary

This document defines the performance test scenarios for the Registry's Celery-based background processing pipeline, covering drain-time measurement, worker-scaling analysis, and time attribution across beat, workers, Postgres, and external services. Tests are run against a fixed backlog in the `perftest` namespace using `./k8s/run.sh` and `./k8s/populate.sh` scripts. The model is a 3-axis grid: scenario × backlog size × worker-pod count (1, 2, 3), with beat held at 1 pod throughout. Results are captured as per-minute CSVs tracking `pending`, `in_progress`, and `done` rows on a scenario-specific status column. A blend test runs all producers together to measure contention across the full pipeline.

## Key claims

- The unit of measurement is rows on one status column, sampled every minute; the clock starts after workers are ready, the backlog is pinned, and beat has logged that it started.
- Beat sets the in-progress status before sending the Celery task for most scenarios; `intake_register_ingest` is the exception, where the worker sets `PROCESSING`.
- One worker pod runs with `--concurrency=2` (two processes per pod).
- `outgest_topic_register` and `import_file_process` are intentionally excluded from the 1/2/3 worker scaling series: topic registrations are bounded by data model/register count (maximum 9), and import-file tasks are file-scoped and cannot be split across pods.
- `dedup_change_request`, `outgest_topic_register`, and `functional_id_updation` are excluded from the blend run.
- If `./k8s/run.sh` is interrupted after pods start, only `./k8s/collect.sh` should be used to resume CSV collection — not restarting the run script.
- `score_compute` requires a Farmer extension class accepting `contributing_attribute_config`; tasks fail silently if the service still takes `score_config`.
- `functional_id_allocation` contacts the external id-generator service (`POST /{id_type}/id`); `functional_id_updation` only logs the URL it would call and does not actually contact the service.
- Deduplication scenarios (§4 dedup group) are marked "To be added" — no backlog or 1/2/3 worker runs exist yet.
- When 2 and 3 worker pods finish at the same minute, the beat pod is the bottleneck, not worker capacity.
- In the blend, every producer is capped at 3000 tasks per tick, each at 10-second frequency; `ingest_data` and `change_request_ingest` share one producer.

## Terminology introduced

- **Beat pod** — the Celery beat scheduler pod that claims pending rows and sends tasks to `registry_worker_queue`; held at 1 pod throughout all scenarios.
- **Worker pod** — a Celery worker pod running with `--concurrency=2`; varied 1, 2, 3 in the scaling series.
- **Backlog** — a fixed cohort of rows left in `PENDING` status, sized by the third argument to `./k8s/run.sh`.
- **Drain time** — the finish minute, defined as the first `mark_min` where `pending` and `in_progress` are both 0 and `done` equals the backlog.
- **Steady rows/min** — rows added to `done` per minute while `in_progress` stays above zero; a measure of sustained throughput.
- **Blend** — the combined test where all included producers and workers run simultaneously in one clock with per-case rows in a single CSV.
- **`mark_min`** — minutes elapsed since beat logged `beat: Starting`; minute 0 is the first sample taken at that moment.
- **Cohort** — the fixed set of rows pinned as the backlog for a given run.

## Cross-references

- Registry staff-api performance test scenarios (sibling document at `../staff-api/test-scenarios.md`)
- Registry performance environment topology (`../environment-topology.md`)
- id-generator service (GitHub: `OpenG2P/id-generator`) — contacted during `functional_id_allocation`
- WebSub hub at `https://websub.perftest.openg2p.org` — target of `outgest_data_publish`
- Farmer Registry repository (`farmer-registry/performance-testing/locust/celery`) — location of test scripts
- Farmer poverty score service (`farmer-extension/.../score_compute/services/poverty.py`) — must be rebuilt if score API changes

## Notes for synthesis

- Deduplication scenarios are explicitly incomplete ("To be added") — any entity or concept page touching deduplication pipeline performance should note this gap.
- The document treats staff-api read latency as out of scope, drawing a clear boundary: Celery scenarios measure the cost of *producing* results; staff-api scenarios measure the cost of *reading* them.
- The `import_file_process` scenario uses record counts (not queue rows) as its unit, making its CSV columns semantically different from all other scenarios — a subtle inconsistency worth flagging in any cross-scenario analysis.
- The blend configuration table (§7) is the most authoritative statement of which pipeline stages are considered production-representative together and which are excluded for structural reasons.

## Links in the source

- [id-generator](https://github.com/OpenG2P/id-generator)
