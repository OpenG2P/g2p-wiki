---
title: Export Register Data — Staff Portal Pipeline
type: source
slug: source-gitbook-products-registry-registry-features-export-register-data
sources:
  - gitbook/products/registry/registry/features/export-register-data.md
related: []
tags:
  - registry
  - export
  - celery
  - minio
  - staff-portal
  - performance
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 72d95c23688046375df231cb5651f9e1c99b51fc6b5b133fe7e8a072f9a98891
source_urls:
  - https://docs.openg2p.org/products/registry/registry/features/export-register-data
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/export-register-data.md`, part of the OpenG2P Registry product documentation describing the shipped export pipeline in `registry-platform`.

## Summary

The Staff Portal's Export Register Data feature allows operators to download a register (or row selection) as XLSX or ZIP_CSV, including every related register in the `master_register_id` hierarchy. The pipeline is asynchronous: the Staff API enqueues a row in `g2p_register_export_data_queue`, Celery beat claims PENDING rows on a configurable tick (default 20 s), and a Celery worker pages through the main register via OFFSET/LIMIT, loads related rows, writes the file to MinIO, and stores a presigned URL. Scope is either SEARCH_FILTER (replays current Browse Register filters) or SELECTED (specific `internal_record_id` values). The Export History panel is per-user, shows jobs from the last 2 days by default, and polls every 10 seconds. The source also contains detailed performance benchmarks on a ~258,984-row National Social Registry dataset and operator guidance on indexing, vacuuming, and Postgres `work_mem` tuning.

## Key claims

- Export includes the browsed register **and** all ancestor registers up to the root, plus children of the browsed register (breadth-first downward); siblings of the browsed register are excluded.
- XLSX uses one worksheet per register; ZIP_CSV uses one CSV per register inside a zip. XLSX is significantly slower to write (openpyxl overhead accounts for ~15 min of wall-clock difference at 250k rows).
- `batch_size` is snapshotted onto the queue row at enqueue time from `exportBatchSize` (default 500); changing the Celery worker env var after enqueue has no effect on that job.
- Export enforces data policies: the worker reapplies the caller's data policies on every register touched, so the export cannot contain rows hidden by Browse Register.
- After `exportWorkerMaxAttempts` (default 3) failures, the row becomes FAILED; every retry rebuilds the file from offset 0 — there is no resume checkpoint.
- The Retry button in History enqueues a **new** job using the **current** Browse Register filters with scope `all`; it does not replay the original row selection.
- History visibility is limited to `requested_by = signed-in Keycloak sub` and `queued_at` within `exportQueueVisibilityDays` (default 2 days); presigned URLs expire separately at `exportPresignedUrlExpiryHours` (default 48 h).
- The MinIO bucket name is the hard-coded enum value `export-files`; the object prefix defaults to `register-exports/` and is Helm-configurable via `exportFilesPrefix`.
- The platform declares a partial index `idx_<tablename>_export_active (last_approved_at DESC, internal_record_id) WHERE record_status = 'ACTIVE'` on every concrete register table; `create_all`/`create_migrate()` will not add it to pre-existing tables.
- On the NSR benchmark (258,984 individuals, 9 sheets): tuned run (batchSize=2000, partial index, vacuum, `work_mem=32MB`, no blank ILIKE) achieved ZIP_CSV in 6 min 42 s (~640 rows/s) vs untuned baseline of ~23 min (~180 rows/s); XLSX improved from ~40–50 min to ~22 min.
- `SEARCH_FILTER` default predicate (no extra filters) applies `record_status = 'ACTIVE'` on the main register; related registers are always restricted to ACTIVE.
- Beat frequency and additional Celery replicas do not speed a single in-flight export; one export is one Celery task.

## Terminology introduced

- **SEARCH_FILTER** — export scope that replays the current Browse Register search, filters, and sort.
- **SELECTED** — export scope that exports specific rows identified by `selected_internal_record_ids`.
- **`g2p_register_export_data_queue`** — the Postgres table used as the job queue for export tasks.
- **`exportBatchSize`** — Helm key (default 500) controlling how many main-register rows the worker fetches per OFFSET/LIMIT page; snapshotted onto the queue row at enqueue.
- **`exportQueueVisibilityDays`** — Helm key (default 2) controlling how far back the History panel looks.
- **`exportPresignedUrlExpiryHours`** — Helm key (default 48) controlling how long MinIO download URLs remain valid.
- **`exportWorkerMaxAttempts`** — Helm key (default 3) controlling the retry ceiling before a job is marked FAILED.
- **`exportBeatProducerFrequency`** — Helm key (default 20 s) controlling how often Celery beat claims PENDING rows.
- **master_register_id tree** — the hierarchy linking parent and child registers; export walks this tree to determine which related sheets to include.

## Cross-references

- registry-platform (`registry-platform` GitHub repo) — Staff UI, Staff API, Celery beat, Celery worker, and Helm chart all live here.
- National Social Registry — used as the benchmark environment for performance data.
- MinIO — object storage backend for export files (bucket `export-files`).
- Keycloak — identity provider; `sub` claim used to scope History to the requesting user.
- OpenG2P Registry Staff Portal / Staff API — the UI and backend entry points for the export feature.
- Celery beat and Celery worker — async task infrastructure that drives the export pipeline.
- `openpyxl` — Python library used for XLSX writing; identified as the primary cost driver for XLSX vs ZIP_CSV speed difference.

## Notes for synthesis

- The Retry button behaviour (replays current filters, not original selection) is a non-obvious UX decision worth surfacing in entity pages covering the export feature.
- The partial index is declared in model code but **not** applied to pre-existing tables by migrations — operators must run `CREATE INDEX CONCURRENTLY` manually. This is an operational gap that the entity page for registry-platform should note.
- The source explicitly states that `last_processed_offset` in the worker is a progress indicator for operators, not a resume checkpoint — every retry starts from offset 0. This contradicts what a naive reader might assume from the field name.
- The bucket name `export-files` is a hard-coded enum, not a Helm key — this is easy to miss and worth flagging in the entity page.
- Performance data is from a specific NSR installation; numbers are indicative, not guaranteed for all deployments.

## Links in the source

- [registry-platform](https://github.com/OpenG2P/registry-platform)
- [registry-platform ui/staff-ui](https://github.com/OpenG2P/registry-platform/tree/develop/ui/staff-ui)
- [src/features/export/register/](https://github.com/OpenG2P/registry-platform/tree/develop/ui/staff-ui/src/features/export/register)
- [src/app/locale/register/type/page.tsx](https://github.com/OpenG2P/registry-platform/blob/develop/ui/staff-ui/src/app/\[locale]/register/\[type]/page.tsx)
- [export-register-records/route.ts](https://github.com/OpenG2P/registry-platform/blob/develop/ui/staff-ui/src/app/api/register/export-register-records/route.ts)
- [get-export-queue-records/route.ts](https://github.com/OpenG2P/registry-platform/blob/develop/ui/staff-ui/src/app/api/register/get-export-queue-records/route.ts)
- [helm/openg2p-registry/values.yaml](https://github.com/OpenG2P/registry-platform/blob/develop/helm/openg2p-registry/values.yaml)
- [g2p_register.py](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/models/g2p_register.py)
- [National Social Registry](https://github.com/OpenG2P/national-social-registry)
- [OpenG2P/registry-platform/blob/develop/apis/openg2p-registry-staff-api/src/openg2p_registry_staff_api/controllers/g2p_register_data_controller.py](https://github.com/OpenG2P/registry-platform/blob/develop/apis/openg2p-registry-staff-api/src/openg2p_registry_staff_api/controllers/g2p_register_data_controller.py)
- [OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/services/g2p_register_export_service.py](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/services/g2p_register_export_service.py)
- [OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/models/g2p_register_export_data_queue.py](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/models/g2p_register_export_data_queue.py)
- [OpenG2P/registry-platform/blob/develop/celery/openg2p-registry-celery-beat/src/openg2p_registry_celery_beat/tasks/register_export_beat_producer.py](https://github.com/OpenG2P/registry-platform/blob/develop/celery/openg2p-registry-celery-beat/src/openg2p_registry_celery_beat/tasks/register_export_beat_producer.py)
- [OpenG2P/registry-platform/blob/develop/celery/openg2p-registry-celery-worker/src/openg2p_registry_celery_worker/tasks/register_export_worker.py](https://github.com/OpenG2P/registry-platform/blob/develop/celery/openg2p-registry-celery-worker/src/openg2p_registry_celery_worker/tasks/register_export_worker.py)
- [OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/helpers/register_export.py](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/helpers/register_export.py)
