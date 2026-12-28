---
title: Export Register Data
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
  - performance
  - staff-portal
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 47d38ef1429be52bb7229d0ae23a029feaa60210c5cce91c7e4ae386e1118de5
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/features/export-register-data
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/export-register-data.md`, part of the OpenG2P registry product docs, covering the shipped export pipeline in `registry-platform`.

## Summary

The Export Register Data feature allows Staff Portal users to export the current register result (all/filtered or a manual row selection) as XLSX or ZIP_CSV, delivered as a MinIO presigned URL. Exports include not only the browsed register but also all registers in its `master_register_id` ancestor/descendant tree. The pipeline is asynchronous: Staff API enqueues a row in `g2p_register_export_data_queue`, Celery beat claims PENDING rows on a configurable tick, and a Celery worker pages the database with OFFSET/LIMIT, writes the file to MinIO, and stores a presigned URL back on the queue row. The page also provides detailed performance benchmarks on a ~259 k-row National Social Registry installation and tuning guidance for large exports (format choice, batch size, partial indexes, vacuum, work_mem).

## Key claims

- Export scope options are "all/filtered" (worker replays the current search filters and sort) and "selected" (worker exports specific `internal_record_id` values accumulated across pages); there is no server-side page-window concept for exports.
- Both `export_format` values are `XLSX` and `ZIP_CSV`; XLSX is slower because it uses `openpyxl` write-only mode, while ZIP_CSV is preferred for large dumps.
- History panel shows only the signed-in user's jobs (`requested_by = Keycloak sub`) within the last `exportQueueVisibilityDays` (default 2 days); presigned URLs expire after `exportPresignedUrlExpiryHours` (default 48 hours).
- The "Retry" action in History enqueues a **new** job with **current** Browse Register filters and scope `all`; it does not replay the original selection.
- Worker walks `master_register_id` up to root (ancestors included) and breadth-first down from the **browsed** register only; siblings of the browsed register are excluded.
- Unless `filter_by` already sets `record_status`, the worker forces `record_status = ACTIVE` on the main register and always restricts related registers to `ACTIVE`.
- If `sort_by` is empty, sort defaults to `last_approved_at DESC, internal_record_id ASC`.
- The queue row snapshots the caller's data policies and `batch_size` at enqueue time; changing the Helm `exportBatchSize` does not affect already-queued rows.
- After `exportWorkerMaxAttempts` (default 3) failures, the row is marked `FAILED`; every retry rebuilds the file from scratch (`last_processed_offset` is not a resume checkpoint).
- XLSX raises an error if any single sheet would exceed 1,048,575 data rows.
- The MinIO bucket name is the hard-coded enum value `export-files`; the object prefix defaults to `register-exports/`.
- The platform declares a partial index `idx_<tablename>_export_active` on `(last_approved_at DESC, internal_record_id) WHERE record_status = 'ACTIVE'` on every concrete register table, but `create_all`/`create_migrate()` will not add it to pre-existing tables; operators must run `CREATE INDEX CONCURRENTLY` manually.
- Benchmark on NSR (~259 k individuals, 9 sheets): `exportBatchSize=500`, no tuning → XLSX ~40–50 min; with `exportBatchSize=2000`, partial index, vacuum, work_mem=32 MB, no blank ILIKE → ZIP_CSV 6 min 42 sec, XLSX ~22 min.
- Raising beat frequency or Celery replica count does not speed a single in-flight export; one export is one task.
- The Staff UI lives in `registry-platform ui/staff-ui`, not in a separate `staff-portal` repo.
- Both Staff API endpoints (`POST /register-data/export_register_records` and `POST /register-data/get_export_queue_records`) require `register:export` permission.

## Terminology introduced

- **`SEARCH_FILTER` mode** — export scope where the worker replays the current Browse Register filters; triggered by an empty or omitted `selected_internal_record_ids`.
- **`SELECTED` mode** — export scope where the worker exports specific rows identified by `selected_internal_record_ids`.
- **`g2p_register_export_data_queue`** — the Postgres queue table that holds export job state (PENDING → PROCESSING → COMPLETED / FAILED).
- **`exportBatchSize`** — Helm key controlling the OFFSET/LIMIT page size for the export worker; snapshotted onto the queue row at enqueue.
- **`exportQueueVisibilityDays`** — History panel cutoff; older queue rows are hidden from the UI but remain in the table.
- **`exportPresignedUrlExpiryHours`** — lifetime of the MinIO presigned GET URL for a completed export.
- **`exportWorkerMaxAttempts`** — maximum Celery retry ceiling before a job is marked FAILED.
- **`exportBeatProducerFrequency`** — how often (seconds) Celery beat claims PENDING rows.
- **`export-files`** — hard-coded MinIO bucket name for export objects (not a Helm key).

## Cross-references

- registry-platform (GitHub: `OpenG2P/registry-platform`) — Staff UI, Staff API, Celery beat/worker, Helm chart
- National Social Registry — benchmark installation used for performance metrics
- MinIO — object storage target for export files
- Keycloak — identity source for `requested_by` / `sub` claim used in History filtering
- OpenG2P Registry Staff API — provides `POST /register-data/export_register_records` and `POST /register-data/get_export_queue_records`
- Celery — async task queue used for the export worker pipeline
- Design note: "Exporting to an XLS" at `../design/exporting-to-an-xls.md`

## Notes for synthesis

- The hard-coded bucket name `export-files` (not configurable via Helm) is an operator-surprise worth flagging in any entity page covering registry deployment configuration.
- The platform-declared partial index exists in model code but is **not** applied by migrations to pre-existing tables; this is a known operational gap that should surface in deployment or upgrade playbooks.
- The `last_processed_offset` field on the queue row is described explicitly as an operator progress indicator, not a resume checkpoint — every retry starts from offset 0. This is a non-obvious behaviour that matters for large exports.
- The blank `ILIKE '%%'` predicate mentioned in the performance section implies older worker code may have emitted that predicate; the tuned benchmark explicitly notes it was "omitted in the worker," suggesting a code fix contributed to the improvement. This could be a source of confusion for operators comparing timing across versions.
- Beat frequency and worker replica counts are explicitly called out as **not** helping single large exports — this is counterintuitive and worth capturing in operator guidance.

## Links in the source

- [registry-platform](https://github.com/OpenG2P/registry-platform)
- [registry-platform ui/staff-ui](https://github.com/OpenG2P/registry-platform/tree/develop/ui/staff-ui)
- [src/features/export/register/](https://github.com/OpenG2P/registry-platform/tree/develop/ui/staff-ui/src/features/export/register)
- [src/app/locale/register/type/page.tsx](https://github.com/OpenG2P/registry-platform/blob/develop/ui/staff-ui/src/app/%5Blocale%5D/register/%5Btype%5D/page.tsx)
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
