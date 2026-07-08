---
title: Input Mechanisms — Registry Intake Form Design Document
type: source
slug: source-gitbook-products-registry-registry-design-intake-forms-input-mechanisms
sources:
  - gitbook/products/registry/registry/design/intake-forms/input-mechanisms.md
related:
  - entity-openg2p-staff-portal-ui
tags:
  - registry
  - intake-forms
  - input-mechanisms
  - celery
  - staff-portal
  - partner-api
  - verifiable-credentials
  - file-import
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: medium
source_hash: 8a96e38ff679e76bd31e13aa5c0d69deeb108ef068248dacce8422bd31ff13c0
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/intake-forms/input-mechanisms
---
## Origin

GitBook design document at `gitbook/products/registry/registry/design/intake-forms/input-mechanisms.md`, describing the consolidation of input mechanism handling across Registry Staff Portal UI, Registry Core, Registry Staff API, Registry Partner API, and Registry Celery.

## Summary

This design document specifies the unification of all record submission pathways in the Registry into a single "Input Mechanisms" abstraction. Record creation is being removed from the Register Route and moved exclusively to the Submissions route. The system exposes three input mechanisms — INTAKE_FORM, IMPORT_FILE, and VERIFIABLE_CREDENTIALS — via a tiered menu UI backed by a new pair of API controllers. The document also defines new data models (`G2PRegistryImportFileConfiguration`, `import_file_process_queue`, `import_file_process_log`), Celery workers for asynchronous file-import processing, and a dual-path ingestion classification logic that bypasses the classification pipeline when `register_id` and `intake_form_id` are already known.

## Key claims

- The Register Route transitions to edit-only for existing records; all new record creation flows through the Submissions route exclusively.
- `get_input_mechanisms(register_id)` returns exactly three mechanisms: INTAKE_FORM, IMPORT_FILE, and VERIFIABLE_CREDENTIALS; this endpoint migrates from the Register Route to the consolidated Input Mechanism interface.
- `G2PInputMechanism.mechanism_type` is being changed from an arbitrary string field to a strict enum restricted to the three mechanism types.
- `G2PRegistryVcConfiguration` gains two new fields: `intake_form_id` and `data_model_id`, enabling the UI to display compatibility context alongside each credential.
- A new `G2PRegistryImportFileConfiguration` model tracks file import templates per register, referencing an intake form and data model.
- File imports are enqueued asynchronously via `enqueue_file_import_into_register` (parameters: `document_store_id`, `register_id`, `intake_form_id`); the file is stored in Minio before enqueuing.
- VC payload routing changes: previously sent to `partner-api/ingest-data`, now sent to `registry-staff-portal-api/ingest-data`.
- Two new Celery components handle file imports: `import_file_process_beat_producer` (polls the queue) and `import_file_process_worker` (retrieves from Minio, processes record-by-record, commits each record independently).
- The ingestion pipeline gains a dual-path optimisation: when `register_id` and `intake_form_id` are provided, data is written directly to `incoming_classified_data` with `Classification_status = PROCESSED`, skipping the classification stage; when absent, data flows through the standard classification pipeline via `incoming_raw_data`.
- Both the Registry Staff API and Registry Partner API `ingest-data` endpoints are enhanced with two new optional parameters: `register_id` and `intake_form_id`.
- The `input_mechanism_metadata_service` handles retrieval of mechanism definitions; the `input_mechanism_data_service` handles actual data processing and ingestion.

## Terminology introduced

- **INTAKE_FORM** — input mechanism type for traditional form-based data entry through an intake form.
- **IMPORT_FILE** — input mechanism type for bulk file upload and asynchronous import.
- **VERIFIABLE_CREDENTIALS** — input mechanism type for data submission via digital credential (VC/VP) verification.
- **G2PInputMechanism** — Registry Core model representing an input mechanism configured for a register; mechanism_type field is enum-constrained.
- **G2PRegistryImportFileConfiguration** — new Registry Core model for file import templates, linking a register to an intake form and data model with a mnemonic identifier.
- **import_file_process_queue** — async job table tracking the state of each file import job (PENDING / PROCESSED / FAILED), including record counts and error details.
- **import_file_process_log** — record-level tracking table for individual rows processed within a file import job.
- **input-mechanism-metadata controller** — new Registry Staff API controller for retrieving mechanism types, file definitions, and VC configurations.
- **input-mechanism-data controller** — new Registry Staff API controller for enqueueing file imports and accepting ingested data.
- **import_file_process_beat_producer** — Celery beat producer that polls `import_file_process_queue` for pending jobs and dispatches them.
- **import_file_process_worker** — Celery worker that retrieves files from Minio, processes records individually, deduplicates via the process log, and calls `ingest-data` per record.
- **incoming_classified_data** — ingestion table written to when classification context (`register_id` + `intake_form_id`) is already known; bypasses the classification pipeline.
- **INTAKE_FORM Mnemonic** — display identifier shown in the VC selection UI to indicate which intake form is compatible with a given credential.
- **Data Model Mnemonic** — display identifier shown in the VC selection UI to indicate which data model a credential conforms to.

## Cross-references

- Registry Staff Portal UI (Submissions route and Register Route)
- Registry Core (G2PInputMechanism, G2PRegistryVcConfiguration, G2PRegistryImportFileConfiguration models)
- Registry Staff API (input-mechanism-metadata controller, input-mechanism-data controller, ingest-data endpoint)
- Registry Partner API (ingest-data endpoint enhancement)
- Registry Celery (import_file_process_beat_producer, import_file_process_worker)
- Inji Verifier (external system for VC/VP verification)
- Minio (file storage service referenced by document_store_id)
- partner-api/ingest-data (endpoint being replaced by staff-portal-api for VC submissions)

## Notes for synthesis

- This document is written prospectively — language throughout is "will be", "is being", "proposed". Entity pages for Registry Core, Registry Staff API, Registry Partner API, and Registry Celery should treat these details as planned/in-progress architecture rather than confirmed current state.
- The VC routing change (from partner-api to staff-portal-api) is architecturally significant: it means VC-based submissions no longer go through the partner ingestion path. Any entity page describing the partner API's ingest-data endpoint should note this planned deprecation for VC traffic.
- The dual-path ingestion optimisation (classified vs unclassified) is a meaningful behavioral contract that the Registry Core entity page should capture under its data model or state/lifecycle section — it describes when the classification pipeline is bypassed.
- The `import_file_process_queue` table schema is described in detail in this document (including all fields and their types); the schema table in this source can be considered authoritative for the data model section of the Registry Celery entity page, but entity pages should characterise rather than reproduce it.
- The document references `ui-helper-controller` as the existing location of endpoints being migrated to the new metadata controller — this prior controller name may be useful for tracing legacy code.
