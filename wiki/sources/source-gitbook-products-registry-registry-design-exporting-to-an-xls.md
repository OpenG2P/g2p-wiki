---
title: Exporting Registry Records to an XLS File — Design Spec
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
  - design
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 3e651f20c007c2b4b7e950ed1a1cdb215afe9e9ea6fa1ad52445a7c15a265fc3
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/exporting-to-an-xls
---
## Origin

GitBook design document at `gitbook/products/registry/registry/design/exporting-to-an-xls.md`, describing the bulk export feature added to the Browse Register page of the OpenG2P Registry staff portal.

## Summary

This document specifies an asynchronous bulk-export capability for the Registry's Browse Register page. A user applies search/filter criteria (or selects individual rows across pages), then triggers an export that enqueues a background job rather than blocking the UI. A Celery Beat producer claims `PENDING` rows from a new queue table (`g2p_register_export_data_queue`) and dispatches them to a Celery Worker, which iterates the main register in configurable batches, resolves the full register hierarchy (parents and children via `master_register_id`), fetches related rows per batch, writes output incrementally into either an XLSX workbook or a ZIP of CSVs, and uploads the finished file to a dedicated MinIO bucket. The worker re-applies the requesting user's data-policy mnemonics (snapshotted at request time) to every table it touches so that exported rows are strictly bounded by what the user could see interactively. A companion API (`get_export_queue_records`) lets the UI poll status and surface a presigned download link upon completion.

## Key claims

- Export is asynchronous: `export_register_records` inserts a queue row and returns immediately; no synchronous file generation occurs in the API layer.
- Two output formats are supported: `XLSX` (one workbook, one sheet per register) and `ZIP_CSV` (one CSV per register, zipped together); format is a UI input stored on the queue row.
- The queue table `g2p_register_export_data_queue` follows the existing queue-table pattern (UUID PK, status enum, attempts counter, timestamp, error column) and reuses `ProcessStatusEnum` (`PENDING / PROCESSING / COMPLETED / FAILED`).
- Register hierarchy is resolved via the self-referential FK `master_register_id` on `G2PRegisterDefinition`; the correct field is `master_register_id`, not `parent_register_id`.
- Batching paginates only the main register using `last_processed_offset` as a resumable checkpoint; related parent/child rows are fetched per batch in full using `link_internal_record_id IN (batch_ids)`.
- Selection scope applies only to the main register: when the user selects specific rows, related registers export all linked rows for those records without further restriction.
- Data-policy enforcement in the worker mirrors the interactive Browse Register path: `policy_mnemonics` are snapshotted onto the queue row at request time and re-applied via `G2PDataPolicyService` to every table the worker queries.
- Export files land in a new MinIO bucket (`export-files`), addressed via a configurable object-key prefix; presigned URLs and their expiry are persisted on the queue row.
- `get_export_queue_records` filters by `requested_by == current_user_id` and a configurable visibility window (default 2 days); rows beyond the window are not returned, aligning queue-row lifecycle with presigned URL expiry.
- Seven new env-var configuration knobs are introduced, split between `registry_core_*` (MinIO/bucket settings) and package-local beat/worker config.

## Terminology introduced

- **Browse Register page** — the staff-portal view where users search, filter, and paginate register records.
- **`g2p_register_export_data_queue`** — the new queue table tracking export requests through `PENDING → PROCESSING → COMPLETED / FAILED`.
- **`selection_mode`** — a queue-row field distinguishing `SELECTED` (explicit row IDs) from `SEARCH_FILTER` (reproduced query criteria) export scope.
- **`master_register_id`** — the self-referential FK on `G2PRegisterDefinition` pointing to a register's parent; the document explicitly corrects a prior misname of `parent_register_id`.
- **`link_internal_record_id`** — the FK on a concrete register record pointing to its parent record's `internal_record_id`.
- **`export_format`** — UI-controlled field (`XLSX` / `ZIP_CSV`) stored on the queue row and used by the worker to branch output logic.
- **`last_processed_offset`** — resumable batch checkpoint on the queue row; allows a retried worker to continue from where a failed attempt left off.
- **`policy_mnemonics`** — the requesting user's resolved data-policy identifiers, snapshotted onto the queue row at API time and re-applied by the worker to enforce row-level access control.
- **`export_queue_visibility_days`** — configuration controlling how many days back `get_export_queue_records` returns rows (default 2).
- **`DocumentBucket.EXPORT_FILES`** — new enum value added to the existing `DocumentBucket` enum to name the MinIO export bucket.

## Cross-references

- Registry staff portal (Browse Register page)
- Celery Beat producer / Celery Worker pattern (existing: functional-ID allocation, score computation, file-intake ingestion)
- `G2PRegisterDefinition` / `g2p_register_definitions` table
- `G2PRegisterService` and `_search_in_register` / `_count_records_for_register` methods
- `G2PDataPolicyService` and `G2PDataPolicyService.resolve_register_record_policy`
- `RegisterRecordRepository.build_policy_condition`
- `g2p_register_hierarchical_service.py`
- `functional_id_allocation_beat_producer.py` and `functional_id_allocation_worker.py` (reference implementations)
- `MinioClient` / `document_factory.get_document_handler()` in `openg2p_registry_core.helpers.document`
- `DocumentBucket` enum
- `ProcessStatusEnum` (shared across queue tables)
- `RequestResponseHelper` (shared response envelope)
- `G2PFunctionalIdGenerationQueue`, `ImportFileProcessQueue`, score-computation queues (structural precedents)

## Notes for synthesis

- The document is a design spec, not confirmed implemented code; synthesis passes should treat claims about file paths and method names as intended targets rather than verified facts until cross-checked against repo sources.
- The correction of `parent_register_id` → `master_register_id` is a notable precision point worth surfacing in any entity page for the Registry or its data model.
- The data-policy enforcement section (§6.5) describes a non-obvious invariant: worker queries must replicate interactive-search policy filtering, not just run raw SQL. This is easy to miss and worth calling out in an entity or concept page on data policy.
- The document does not specify which existing package(s) are extended (e.g., `openg2p-registry-core`, `openg2p-registry-celery-beat`, `openg2p-registry-celery-worker`); exact package boundaries should be confirmed from repo sources.
- MinIO bucket bootstrap behaviour is described as "presumably already ensures" — an acknowledged gap in the author's knowledge; synthesis should flag this as unverified.
- No mention of authorization scope for `get_export_queue_records` beyond `requested_by == current_user_id`; it is unclear whether admin roles can query other users' exports.
