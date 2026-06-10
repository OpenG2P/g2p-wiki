---
title: 'Source: Ingestion Pipeline (GitBook Design Doc)'
type: source
slug: source-gitbook-products-registry-registry-design-ingestion-pipeline
sources:
  - gitbook/products/registry/registry/design/ingestion-pipeline.md
related: []
tags:
  - registry
  - ingestion
  - pipeline
  - celery
  - async
  - classification
  - transformation
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: e1fe3bfd7c907c463a4d62b4b81b00d961bf82a7a2a3fd3c3266d9cc9ad3bff3
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/ingestion-pipeline
---
## Origin

GitBook design document at `gitbook/products/registry/registry/design/ingestion-pipeline.md`, describing the end-to-end asynchronous ingestion flow for the OpenG2P Registry Gen2.

## Summary

The ingestion pipeline receives data from external partner systems, classifies and transforms payloads, and creates change requests or intake form submissions in the registry. Processing is fully asynchronous: the FastAPI ingest handler stores raw payloads immediately and returns a `correlation_id`; Celery Beat producers then poll DB status fields to dispatch classification, transformation, and ingestion workers in sequence. The pipeline supports multiple interoperability standards (DCI, national formats, custom schemas) via a configuration-driven data model and semantic pattern system. List payloads are fanned out into individual records sharing a single `correlation_id` for traceability. Every stage has retry logic and a dead-letter path for failed records.

## Key claims

- The `/partner/ingest_data` endpoint persists the raw payload **before any transformation** and returns a `correlation_id`; there is no synchronous processing beyond storage and partner/data-model resolution.
- Async orchestration is DB-status-driven, not a Celery task chain: Beat producers poll for `PENDING` rows and dispatch workers independently for classification, transformation, and ingestion.
- Classification uses a two-pass system: Pass 1 resolves `register_id` and determines ADD vs UPDATE by checking whether the external record already exists; Pass 2 resolves `intake_form_id` (ADD) or `section_id` + `internal_record_id` (UPDATE).
- Enrichment (notification-then-search pattern) runs in the **transformation worker**, not the classification worker; the enricher class is configured per semantic pattern via `raw_payload_enricher_class`.
- Jinja templates stored in MinIO transform enriched payloads into the registry's internal change payload format; templates are looked up by `(data_model_id, register_id)`.
- Optional JSON-LD expansion is supported before Jinja rendering (`jsonld_expansion_required` flag on the template row).
- Classification can be bypassed entirely by supplying both `register_id` and `intake_form_id` as query parameters, writing `incoming_classified_data` directly with `transformation_status = PENDING`.
- Cryptographic signature verification (`_validate_signature`) is implemented but **currently disabled**; partner identity is resolved from the payload sender mnemonic instead.
- For UPDATE records, the ingestion worker creates a `ChangeRequest` with `change_request_source = INGESTION_PIPELINE`; if auto-approval is configured for the section and source channel, the change request is approved immediately.
- Staff portal ingestion uses `POST /input-mechanism-data/ingest-data` — same core service, different IAM permission path.
- Every stage retries up to `worker_max_attempts` before moving failed records to a dead-letter queue.

## Terminology introduced

- **`correlation_id`** — identifier returned to the partner on ingest; shared across all fan-out records from a single list payload for end-to-end traceability.
- **data model** — a named schema variant (e.g. `dci_v1`, `custom_farmer`) with its own key-path extraction config, semantic patterns, Jinja templates, and response template.
- **semantic pattern** — a JSONPath/regex rule in `incoming_model_semantic_patterns` or `incoming_model_register_semantic_patterns` that maps a payload to a target register, intake form, or section.
- **enricher** (`raw_payload_enricher_class`) — a pluggable class (resolved via `G2PPayloadEnricherFactory`) that fetches or resolves additional data when a payload contains only a reference identifier (notification-then-search).
- **Beat producer** — a Celery Beat periodic task that polls a DB status column and dispatches worker tasks; the primary orchestration primitive in this pipeline.
- **`worker_max_attempts`** — retry budget per stage before a record is moved to the dead-letter queue.
- **classification bypass** — query-parameter shortcut that skips the classification worker when `register_id` and `intake_form_id` are both supplied at ingest time.

## Cross-references

- Celery workers and Beat producers (OpenG2P Registry Gen2 Celery component)
- MinIO object storage (template and response template storage)
- Key manager (partner public key storage; referenced but disabled)
- `G2PIntakeFormDataService` (ADD path ingestion)
- `G2PChangeRequestWorkerService` (UPDATE path — change request creation)
- DCI sync-search protocol (one of the supported interoperability standards)
- Staff portal (alternate ingestion entry point with IAM permissions)
- Features doc at `gitbook/products/registry/registry/features/ingestion-pipeline.md`

## Notes for synthesis

- The signature verification being **implemented but disabled** is a notable gap worth flagging on the entity page — it implies partner authentication currently relies solely on sender mnemonic, which is weaker than the key-manager integration suggests.
- The two-pass vs legacy (single-pass) classification split implies backward-compatibility mode exists; the trigger condition (presence/absence of `incoming_model_register_semantic_patterns` rows) should be verified against the code.
- Auto-approval on change requests created from the ingestion pipeline is mentioned but the configuration mechanism is not specified — worth investigating where this is set.
- The dead-letter queue is referenced but no specifics (table name, monitoring path) are given; entity synthesis should check for a `_dead_letter` or similar table in migrations.
