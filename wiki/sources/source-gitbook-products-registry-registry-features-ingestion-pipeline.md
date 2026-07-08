---
title: Ingestion Pipeline — Registry Features
type: source
slug: source-gitbook-products-registry-registry-features-ingestion-pipeline
sources:
  - gitbook/products/registry/registry/features/ingestion-pipeline.md
related:
  - entity-openg2p-deployment
tags:
  - registry
  - ingestion
  - pipeline
  - partner-api
  - celery
  - dci
  - websub
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 3f5eca3dd599c67942824f9ae4d615742fd1b1020bbb23c622d8bf9fc390e188
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/ingestion-pipeline
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/ingestion-pipeline.md`, documenting the operational capabilities of the Registry Gen2 ingestion pipeline.

## Summary

The Registry Gen2 ingestion pipeline accepts data from two entry points: an external partner API (`POST /partner/ingest_data`) and an internal staff portal endpoint (`POST /input-mechanism-data/ingest-data`). Submitted payloads pass through classification, optional enrichment, and transformation stages before becoming intake form submissions (ADD) or change requests (UPDATE). Classification can be bypassed by supplying both `register_id` and `intake_form_id` upfront. A `correlation_id` ties all records from a single API call together, including bulk list fan-outs where each list element gets its own `ingest_id`. Failed pipeline stages retry up to `worker_max_attempts` (default 5) with no separate dead-letter queue; failed rows are inspectable and manually retriable via the staff portal.

## Key claims

- Partner API response bodies are rendered from per-data-model Jinja templates stored in MinIO (`data_models.response_template_file_id`), not from a fixed JSON schema; this allows each interoperability standard (DCI, custom) to return its own response envelope.
- When both `register_id` and `intake_form_id` are supplied on ingest, the classification worker is skipped: `incoming_raw_data.classification_status` is set to `PROCESSED` immediately and the row is inserted directly into `incoming_classified_data` with `transformation_status = PENDING`.
- Classification determines pipeline action: payload whose external record identifier is not found in the registry triggers ADD (creates an intake form submission with `draft_status = FINAL`); a match triggers UPDATE (creates a change request via `G2PChangeRequestWorkerService.create_change_request()`).
- The ingestion beat producer routes to `ingest_data_worker` (ADD) or `change_request_ingest_worker` (UPDATE) based on `pipeline_action` on the classified row.
- UPDATE-triggered change requests enter the standard verification and approval workflow; auto-approval applies when configured for the target section and source channel.
- Bulk list ingestion (`incoming_model_key_paths.is_list = true`) fans out a single API call into multiple `ingest_id` rows, all sharing one `correlation_id`.
- Payload enrichment (for notification-then-search standards such as DCI) is configured via `raw_payload_enricher_class` on `incoming_model_semantic_patterns`, resolved through `G2PPayloadEnricherFactory`, and runs in the transformation worker after business payload extraction and before Jinja rendering.
- The full traceability chain is: `correlation_id` → `ingest_id` → classified data → enriched/transformed data → `intake_form_submission_id` (ADD) or `change_request_id` (UPDATE).
- Worker retry configuration is driven by the `REGISTRY_CELERY_WORKERS_` env prefix; `worker_max_attempts` defaults to 5; there is no broker dead-letter queue.
- The `/ingestion-config` API group covers four configuration surfaces: key paths, semantic patterns, register semantic patterns, and Jinja transformation template references.
- WebSub subscription activity logging is part of the ingestion-config API group under `ingestSubscription:*` permissions.
- Staff ingestion uses permission `intakeSubmission:edit`; observability endpoints use `incomingMessage:view`.

## Terminology introduced

- **correlation_id** — identifier shared by all `ingest_id` records produced from a single API call (including list fan-outs); used for end-to-end traceability.
- **ingest_id** — per-record identifier assigned to each individual payload (or list element) as it enters the pipeline.
- **pipeline_action** — field on the classified row (ADD or UPDATE) that determines which downstream worker handles the record.
- **classification bypass** — skipping the classification worker by supplying both `register_id` and `intake_form_id` on the ingest request.
- **incoming_model_key_paths** — configuration object that defines signature/message key paths and the `is_list` flag for a data model.
- **incoming_model_semantic_patterns** — configuration object that holds the `raw_payload_enricher_class` and other pattern matching config for a data model.
- **G2PPayloadEnricherFactory** — factory that instantiates the correct enricher implementation from extension packages.
- **response_template_file_id** — reference to a Jinja template in MinIO used to render the partner API response envelope.
- **worker_max_attempts** — maximum retry count for a failing pipeline stage before the row is marked FAILED.

## Cross-references

- Registry Gen2 Core (staff portal, ingestion service, Celery workers)
- Registry Gen2 Change Request workflow (UPDATE path enters verification and approval)
- MinIO (stores Jinja response templates)
- DCI sync-search standard (uses the notification-then-search enrichment pattern)
- NSR extension package (`openg2p_registry_nsr_extension`, provides enricher implementations)
- WebSub (subscription activity logging surfaces in ingestion-config API)

## Notes for synthesis

- The document enumerates every endpoint in the `/ingestion-config` group; the entity page for Registry Gen2 Core should characterise this surface (not mirror it) and point here for the full list.
- Auto-approval behaviour for UPDATE change requests is mentioned but the specific configuration mechanism (which field, which model) is not detailed here — the change-request feature doc is the better source for that detail.
- There is an explicit statement that there is no broker dead-letter queue; this is a notable operational constraint worth surfacing in the entity page's deployment/operations section.
- The enricher extension pattern (`G2PPayloadEnricherFactory` + extension packages) indicates a plugin architecture for payload enrichment that is not fully documented in this source alone.
