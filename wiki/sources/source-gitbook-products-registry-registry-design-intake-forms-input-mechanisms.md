---
title: Input Mechanisms Convergence — Registry Design
type: source
slug: source-gitbook-products-registry-registry-design-intake-forms-input-mechanisms
sources:
  - gitbook/products/registry/registry/design/intake-forms/input-mechanisms.md
related: []
tags:
  - registry
  - intake-forms
  - input-mechanisms
  - design
  - ingestion
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 8a96e38ff679e76bd31e13aa5c0d69deeb108ef068248dacce8422bd31ff13c0
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/intake-forms/input-mechanisms
---
## Origin

GitBook design document at `gitbook/products/registry/registry/design/intake-forms/input-mechanisms.md`, describing a proposed consolidation of input mechanism handling across registry modules.

## Summary

This document specifies a refactor that unifies how data enters the OpenG2P registry through a single Submissions UI backed by a consolidated API layer. Three input mechanisms are formalised as an enum — INTAKE_FORM, IMPORT_FILE, and VERIFIABLE_CREDENTIALS — and exposed via a new `input-mechanism-metadata` controller, replacing scattered endpoints in the Register Route and Submissions route. A new asynchronous file-import pipeline (Celery beat producer + worker, backed by `import_file_process_queue` and `import_file_process_log` tables) handles bulk uploads from Minio. The ingestion pipeline gains an optimisation: when `register_id` and `intake_form_id` are provided at ingestion time, data is written directly to `incoming_classified_data` and routed to transformation, bypassing the classification stage. Verifiable Credential submissions are re-routed from the Partner API's `ingest-data` endpoint to the Staff Portal API's `ingest-data` endpoint, consolidating credential-based flows within the staff layer.

## Key claims

- Record creation is being removed from the Register Route and moved exclusively to the Submissions route; the Register Route becomes edit-only for existing records.
- Three input mechanisms are formalised as an enum on `G2PInputMechanism.mechanism_type`: `INTAKE_FORM`, `IMPORT_FILE`, `VERIFIABLE_CREDENTIAL`.
- The API endpoint `get_input_mechanisms(register_id)` is migrated from the Register Route into the new `input-mechanism-metadata` controller.
- A new model `G2PRegistryImportFileConfiguration` is introduced to store file-import template definitions, each linking a register, an intake form, a data model, and a mnemonic identifier.
- `G2PRegistryVcConfiguration` is extended with `intake_form_id` and `data_model_id` to surface compatibility information in the VC selection UI.
- File imports are queued asynchronously: the `enqueue_file_import_into_register` API call requires `document_store_id`, `register_id`, and `intake_form_id`; a Celery beat producer picks up pending jobs and a worker processes them record-by-record with per-record commits to `import_file_process_log`.
- Duplicate detection for file imports is performed by checking `import_file_process_log` before each record is sent to the ingestion service.
- After VC/VP verification by Inji Verifier, the signed payload is sent to `registry-staff-portal-api/ingest-data` instead of the previous `partner-api/ingest-data`.
- The `ingest-data` endpoint is available in both the Staff API (`input-mechanism-data/ingest-data`) and the Partner API, both now accepting two new optional parameters: `register_id` and `intake_form_id`.
- When `register_id` and `intake_form_id` are present on ingestion, data is written to `incoming_classified_data` with `Classification_status = PROCESSED` and proceeds directly to transformation; without them, data goes to `incoming_raw_data` with `Classification_status = UNPROCESSED` through the normal classification pipeline.

## Terminology introduced

- **INTAKE_FORM / IMPORT_FILE / VERIFIABLE_CREDENTIAL** — the three enumerated `mechanism_type` values for `G2PInputMechanism`
- **`G2PRegistryImportFileConfiguration`** — new model managing file-import template definitions
- **`import_file_process_queue`** — table tracking async file-import jobs with PENDING / PROCESSED / FAILED status
- **`import_file_process_log`** — record-level audit table for individual rows processed from an imported file
- **`import_file_process_beat_producer`** — Celery beat task that polls the queue and emits `import_file_id` to workers
- **`import_file_process_worker`** — Celery worker that retrieves, processes, and logs individual file-import records
- **`input_mechanism_metadata_service`** — service layer for mechanism definitions, form lists, and configuration retrieval
- **`input_mechanism_data_service`** — service layer for actual data processing and ingestion from all mechanism types
- **`incoming_classified_data`** — ingestion table written to when classification context is already known (bypasses classification pipeline)
- **`incoming_raw_data`** — ingestion table written to when classification context is absent (goes through full pipeline)
- **INTAKE\_FORM Mnemonic / Data Model Mnemonic** — display labels shown alongside VC options in the UI to indicate form and data-model compatibility

## Cross-references

- Registry Staff Portal (UI changes to Submissions and Register routes)
- Registry Core (model changes to `G2PInputMechanism`, `G2PRegistryVcConfiguration`; new models for file import)
- Registry Staff API (new `input-mechanism-metadata` and `input-mechanism-data` controllers)
- Registry Partner API (`ingest-data` endpoint extended with optional `register_id` and `intake_form_id`)
- Registry Celery (new beat producer and worker for async file import)
- Inji Verifier (external service for VC/VP verification; return payload destination changes)
- Minio (object storage used as file staging area before Celery processing)

## Notes for synthesis

- This is a design/proposal document, not confirmed as fully implemented; entity pages for Registry Core, Registry Staff API, and Registry Celery should treat these details as intended design rather than observed production state until corroborated by code-level sources.
- The VC payload routing change (partner-api → staff-portal-api) is architecturally significant — it centralises all credential-based submissions in the staff layer and may affect Partner API documentation and integration guides.
- The dual-path ingestion optimisation (classified vs. unclassified) is a cross-cutting pattern; the concept of `Classification_status` and the `incoming_classified_data` / `incoming_raw_data` split should be surfaced in any concept page covering the ingestion pipeline.
- The schema table for `import_file_process_queue` is reproduced verbatim from the source; the entity page for Registry Core should characterise this table's role (async job state) and point at migration files rather than duplicating the column list.
