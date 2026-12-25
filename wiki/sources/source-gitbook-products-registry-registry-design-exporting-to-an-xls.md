---
title: Exporting Registry Records to XLS
type: source
slug: source-gitbook-products-registry-registry-design-exporting-to-an-xls
sources:
  - gitbook/products/registry/registry/design/exporting-to-an-xls.md
related: []
tags:
  - registry
  - export
  - celery
  - minio
  - async
  - xlsx
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: a62effbd6265a1dae15ccb495650a6d77cd7813b113c844b2b24cdc1a51a5b4d
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/design/exporting-to-an-xls
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/exporting-to-an-xls.md` — a design specification for the bulk-export feature on the Browse Register page of the OpenG2P Registry staff portal.

## Summary

This document is a detailed design spec for adding asynchronous bulk export of register records to the Browse Register page. Users can export a filtered/searched result set (or a subset of selected rows spanning pages) as either an XLSX workbook or a ZIP of CSVs, with one sheet/file per register in the hierarchy. Export is processed out-of-band via a Celery Beat producer / Celery Worker pair, following the existing async queue pattern used by functional-ID allocation, score computation, and file-intake ingestion. Finished files are stored in MinIO and surfaced to the user via pre-signed download URLs; a polling API (`get_export_queue_records`) lets the UI track status transitions from PENDING through PROCESSING to COMPLETED or FAILED.

## Key claims

- The export feature introduces two new API endpoints on the staff-api: `POST /register/export_register_records` (initiates export, returns `export_id` immediately) and `POST /register/get_export_queue_records` (paginated status list filtered to the requesting user).
- The request must carry exactly one of `selected_internal_record_ids` (Mode A — user row selection) or `search_and_filter_condition` (Mode B — reproduce the current search/filter); both or neither is a validation error.
- A new queue table `g2p_register_export_data_queue` is introduced, following the same shape as `G2PFunctionalIdGenerationQueue`, `ImportFileProcessQueue`, and score-computation queues (UUID PK, status enum, attempts counter, latest-timestamp, latest-error).
- The queue row stores `policy_mnemonics` (the caller's resolved data-policy mnemonics at request time) so the worker can re-apply them to every register table it queries, preventing export from surfacing rows the user couldn't see interactively.
- The Celery Beat Producer claims PENDING rows (flips to PROCESSING) and dispatches `register_export_worker` tasks; no `SELECT ... FOR UPDATE` is used, consistent with existing producers.
- The worker resolves the full register hierarchy (parents and children) by walking `G2PRegisterDefinition.master_register_id` (not `parent_register_id` — this is a named correction in the spec) and uses `g2p_register_hierarchical_service.py` traversal.
- Selection scope (Mode A) applies only to the main register being browsed; all related parent/child rows for those records are exported in full without further restriction.
- Batching paginates only the main register via `last_processed_offset`; child/parent rows are fetched per batch for correctness. The offset is checkpointed to the queue row on each commit, enabling retry resume.
- Output format is UI-driven (`XLSX` or `ZIP_CSV`), stored on the queue row, and determines MinIO object extension (`.xlsx` or `.zip`) and Content-Type.
- A new `EXPORT_FILES = "export-files"` bucket is added to the `DocumentBucket` enum; the object key prefix is configurable via `registry_core_export_files_prefix` (default `register-exports/`).
- Pre-signed URL expiry, worker retry ceiling, beat batch size, worker batch size, and queue visibility window are all individually configurable via env vars.
- `get_export_queue_records` returns only the requesting user's rows and only those queued within the last `export_queue_visibility_days` (default 2 days); no separate EXPIRED status is introduced — the row and URL age out together.
- Failure handling mirrors `functional_id_allocation_worker.py`: retry from checkpointed offset up to `export_worker_max_attempts`, then set `FAILED`.

## Terminology introduced

- **Selection mode** — `SELECTED` (Mode A, user-picked rows) vs `SEARCH_FILTER` (Mode B, reproducing the browsed filter criteria).
- **`last_processed_offset`** — the resume checkpoint on the main register, persisted to the queue row after each batch commit.
- **`policy_mnemonics`** — the caller's resolved data-policy mnemonics snapshotted onto the queue row at request time and re-applied by the worker to enforce row-level access control.
- **`master_register_id`** — the correct self-referential FK name on `G2PRegisterDefinition` (the spec explicitly corrects a prior reference to `parent_register_id`).
- **`export_queue_visibility_days`** — the rolling window controlling how far back `get_export_queue_records` looks (default 2 days); the lifecycle boundary after which both the presigned URL and queue row are effectively retired.

## Cross-references

- Browse Register page — the UI surface where the Export action is added.
- `G2PFunctionalIdGenerationQueue` / `ImportFileProcessQueue` / score-computation queues — existing async queue tables whose shape is reused.
- `functional_id_allocation_beat_producer.py` / `functional_id_allocation_worker.py` — the existing Celery Beat/Worker pair used as the implementation template.
- `G2PRegisterDefinition` — register-definition model, traversed to build the parent/child hierarchy.
- `g2p_register_hierarchical_service.py` — existing service with hierarchy traversal reused by the worker.
- `G2PDataPolicyService` / `G2PRegisterService` — data-policy resolution services reused for per-row access control in the worker.
- `MinioClient` / `document_factory` / `DocumentBucket` — existing MinIO helpers extended with the new `EXPORT_FILES` bucket.
- `ProcessStatusEnum` — shared status enum (`PENDING / PROCESSING / COMPLETED / FAILED`) reused for the new queue table.
- `RequestResponseHelper` — shared envelope helper used to construct API responses.
- `g2p_dci_service.py` — referenced for the `offset/limit` pagination pattern reused in `get_export_queue_records`.
- registry-platform repository (`celery/openg2p-registry-celery-beat/` and `celery/openg2p-registry-celery-worker/`) — locations for the new beat producer and worker files.

## Notes for synthesis

- The spec is a design document, not confirmed shipped code; all implementation details are intended/proposed rather than observed in deployed code. Confidence is high for the design intent but the actual implementation may differ.
- The correction of `parent_register_id` → `master_register_id` is flagged explicitly in the spec and is worth surfacing in any entity page covering `G2PRegisterDefinition` to prevent perpetuating the wrong field name.
- The data-policy enforcement section (§6.5) is architecturally significant: it documents that workers operating on queue rows must re-apply the original caller's access policy, not run with elevated privileges. This is a cross-cutting security pattern worth capturing in a concept page.
- The spec does not address concurrent producer claims (no `SELECT ... FOR UPDATE`) — this mirrors existing producers but could be a source of double-processing under high load; worth noting as a gap if a correctness-under-concurrency concept page is created.
- The 2-day visibility window means failed exports also disappear from the UI after 2 days regardless of retry state, which may be unexpected for operators.

## Links in the source

- [celery/openg2p-registry-celery-beat/src/openg2p_registry_celery_beat/tasks/register_export_beat_producer.py](https://github.com/OpenG2P/registry-platform/blob/develop/celery/openg2p-registry-celery-beat/src/openg2p_registry_celery_beat/tasks/register_export_beat_producer.py)
- [celery/openg2p-registry-celery-worker/src/openg2p_registry_celery_worker/tasks/register_export_worker.py](https://github.com/OpenG2P/registry-platform/blob/develop/celery/openg2p-registry-celery-worker/src/openg2p_registry_celery_worker/tasks/register_export_worker.py)
