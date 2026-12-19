---
title: 'Registry Design: Ingestion Pipeline'
type: source
slug: source-gitbook-products-registry-registry-design-ingestion-pipeline
sources:
  - gitbook/products/registry/registry/design/ingestion-pipeline.md
related: []
tags:
  - registry
  - ingestion
  - pipeline
  - async
  - celery
  - classification
  - transformation
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: f71e9187511977996ac00a8dfba5b8d0a0e42494b6063c84cecf2aecb6841165
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/ingestion-pipeline
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/ingestion-pipeline.md`, part of the Registry product design section.

## Summary

The ingestion pipeline is the end-to-end asynchronous pathway through which external partner data enters the registry, proceeding from raw payload receipt through classification, enrichment, transformation, and finally intake form submission or change request creation. Processing is fully decoupled from the HTTP response: the API layer stores raw payloads and returns a `correlation_id`, then Celery Beat producers poll DB status columns to dispatch workers at each stage. The pipeline supports multiple interoperability standards (DCI, national registry formats, custom schemas) through a configuration-driven classification model using JSONPath patterns and Jinja templates stored in MinIO. Two classification strategies exist: a two-pass register-semantic-pattern approach (new) and a legacy single-pass approach. Failed stages are retried up to `worker_max_attempts` before being moved to a dead-letter queue.

## Key claims

- The FastAPI ingest handler stores raw payloads and returns immediately; there is no `send_task` call from the handler — processing begins when Celery Beat producers poll for `PENDING` rows.
- Partner identity is resolved at `key_path_for_sender` against Partner Management; unregistered or inactive partners are rejected with `PARTNER_NOT_REGISTERED` before anything is stored.
- Signature verification (detached JWS) is performed synchronously during API ingestion and is gated by `REGISTRY_PARTNER_API_SIGNATURE_VALIDATION_ENABLED` (on by default).
- List payloads are fanned out into individual `incoming_raw_data` rows sharing a single `correlation_id`.
- Classification bypass is available: supplying both `register_id` and `intake_form_id` query parameters skips classification and writes `incoming_classified_data` directly with `transformation_status = PENDING`.
- Two-pass classification: Pass 1 matches `incoming_model_register_semantic_patterns` to determine ADD vs UPDATE by looking up the extracted record identifier on the target register; Pass 2 matches `incoming_model_semantic_patterns` for the resolved action to select the intake form (ADD) or section (UPDATE).
- Registers with `register_purpose = ACTIVITY` are refused by the ADD/UPDATE lookup and cannot be ingested as records.
- Enrichment (`raw_payload_enricher_class`) runs in the transformation worker, not during classification; it supports the notification-then-search pattern where a payload contains only a reference identifier.
- Jinja templates (looked up by `(data_model_id, register_id)`) are stored in MinIO under the `TEMPLATES` bucket; optional JSON-LD expansion is applied before rendering when `jsonld_expansion_required = true`.
- Three Celery Beat producers drive the pipeline: `ingest_data_classification_beat_producer`, `ingest_data_transformation_beat_producer`, and `ingest_data_beat_producer` (which dispatches either `ingest_data_worker` for ADD or `change_request_ingest_worker` for UPDATE).
- UPDATE path creates a change request via `G2PChangeRequestWorkerService.create_change_request()` with `change_request_source = INGESTION_PIPELINE`; auto-approval may apply if configured for the section and source channel.
- Staff portal uses `POST /input-mechanism-data/ingest-data` with the same core service but IAM authentication rather than partner signature.
- Raw payloads are persisted in `incoming_raw_data_payloads` before any transformation, satisfying auditability requirements.

## Terminology introduced

- **correlation_id** — identifier returned to the caller on ingestion; ties all fanned-out individual records from a list payload together.
- **data_model** — a named schema variant (e.g. `dci_v1`, `custom_farmer`) that controls how a payload is classified and transformed.
- **pipeline_action** — the resolved operation for a classified record: `ADD` (create new intake form submission) or `UPDATE` (create change request on existing record).
- **classification bypass** — supplying `register_id` + `intake_form_id` query parameters to skip the classification worker entirely.
- **notification-then-search** — enrichment pattern where the inbound payload contains only a reference identifier; the enricher fetches the full record from an external system before transformation.
- **two-pass classification** — the newer classification strategy using `incoming_model_register_semantic_patterns` (Pass 1: ADD vs UPDATE) and `incoming_model_semantic_patterns` (Pass 2: intake form or section selection).
- **legacy classification** — the older strategy using only `incoming_model_semantic_patterns`, hardcoding `pipeline_action = ADD`.
- **dead-letter queue** — destination for records that have exhausted `worker_max_attempts` retries at any pipeline stage.
- **PARTNER_NOT_REGISTERED** — rejection code when the sender resolved from the payload is not an active partner in Partner Management.
- **RECORD_IDENTIFIER_EMPTY** — error raised in Pass 1 when a register pattern matches but the extracted identifier is empty.
- **REGISTER_PATTERN_NOT_MATCHED** — error raised in Pass 1 when no register semantic pattern matches the payload.
- **INTAKE_FORM_PATTERN_NOT_MATCHED** — error raised in Pass 2 when no semantic pattern matches the ADD path or the matched pattern has no `intake_form_id`.
- **SECTION_PATTERN_NOT_MATCHED** — error raised in Pass 2 when no semantic pattern matches the UPDATE path.
- **INVALID_RECORD_STATE** — error raised in Pass 1 when a matching register row exists but has no `internal_record_id`.

## Cross-references

- Partner Management (partner registry, signature key storage, partner activation)
- Celery and Celery Beat (async task orchestration)
- MinIO (Jinja template and response template document storage, `TEMPLATES` bucket)
- PostgreSQL (pipeline state tables: `incoming_raw_data`, `incoming_raw_data_payloads`, `incoming_classified_data`, `incoming_enriched_transformed_data`)
- DCI (interoperability standard supported by the pipeline)
- Registry intake form submission service (`G2PIntakeFormDataService`)
- Registry change request service (`G2PChangeRequestWorkerService`)
- Partner APIs (signature verification details, ingestion endpoint)
- Staff Portal (alternate ingestion entry point)

## Notes for synthesis

- The document enumerates configuration table columns in full; the entity synthesis pass should characterise the classification configuration as a pattern-matching pipeline without reproducing the column lists.
- The two-pass vs legacy classification distinction is non-obvious and load-bearing — entity pages for the registry should surface this explicitly.
- Auto-approval on the UPDATE path is mentioned but not fully specified (which config controls it, what the conditions are); this is a gap worth tracking.
- The document cross-references `partner-apis.md#ingestion-signatures` and `partner-apis.md#authentication-and-signature-verification` for signature verification details — those pages should be ingested to complete the security picture.
- The `REGISTRY_PARTNER_API_SIGNATURE_VALIDATION_ENABLED` flag and its `off = warning only` behaviour is a notable operational footgun worth capturing in a concept or entity page on ingestion security.
