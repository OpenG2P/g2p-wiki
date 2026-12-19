---
title: Ingestion Pipeline — Registry Features
type: source
slug: source-gitbook-products-registry-registry-features-ingestion-pipeline
sources:
  - gitbook/products/registry/registry/features/ingestion-pipeline.md
related: []
tags:
  - registry
  - ingestion
  - pipeline
  - partner-api
  - classification
  - transformation
  - celery
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 10de6fb443ba52ac74090b46c8cfdca3121bbc87d6a7c8009247fd8fdb78e905
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/ingestion-pipeline
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/ingestion-pipeline.md`, part of the OpenG2P Registry product documentation under Features.

## Summary

This source documents the operational surface of the Registry ingestion pipeline: two ingestion entry points (partner API and staff portal), a multi-stage async pipeline (classification → transformation → ingestion), and a configuration management API for key paths, semantic patterns, and Jinja templates. Partner submissions require JWS signature validation against a registered partner key; staff submissions use IAM authentication instead. Classification can be bypassed when the caller supplies both `register_id` and `intake_form_id`. The pipeline distinguishes ADD from UPDATE actions via register-semantic-pattern lookups, fans out list payloads into per-record `ingest_id` rows sharing a single `correlation_id`, and retries failed records up to a configurable maximum before marking them FAILED with no dead-letter queue.

## Key claims

- Partner data enters via `POST /partner/ingest_data`; the request body is arbitrary JSON validated only by configured key paths and patterns, not by the API layer itself.
- Signature validation is on by default (`REGISTRY_PARTNER_API_SIGNATURE_VALIDATION_ENABLED`); the sender identity is resolved at `key_path_for_sender` and must be an active partner in Partner Management.
- Staff data enters via `POST /input-mechanism-data/ingest-data` (permission `intakeSubmission:edit`); same pipeline, plain JSON response (no Jinja template rendering).
- Supplying both `register_id` and `intake_form_id` skips classification: `classification_status` is set to `PROCESSED` immediately and the row enters transformation as `PENDING`.
- ADD vs UPDATE is determined by looking up the external record identifier (first `functional_record_id`, then `foundational_id` if the register model has it); no matching register pattern defaults to ADD only when the data model has no register-pattern rows.
- Activity registers are explicitly excluded from the ADD/UPDATE lookup and cannot be ingested as records.
- List payloads (`is_list = true` on the key path) fan out into one `ingest_id` per element; all share one `correlation_id`.
- Payload enrichment is an optional extension point configured per semantic pattern via `raw_payload_enricher_class`; it runs in the transformation worker before Jinja rendering.
- Partner response envelopes are rendered from a per-data-model Jinja template stored in `g2p_registry_documents` (TEMPLATES bucket), referenced by `data_models.response_template_document_id`.
- Worker retry cap is `worker_max_attempts` (default 5); after exhaustion the row is marked FAILED; there is no broker dead-letter queue.
- Failed records can be manually retried by resetting the relevant status field to `PENDING`.
- Traceability chain runs: `correlation_id` → `ingest_id` → classified data → enriched/transformed data → `intake_form_submission_id` (ADD) or `change_request_id` (UPDATE).
- The ingestion-config API covers four resource groups: key paths (`ingestKeyPath:*`), semantic patterns (`ingestExpression:*`), templates (`ingestTemplate:*`), and WebSub subscription activity logs (`ingestSubscription:*`).

## Terminology introduced

- **correlation_id** — identifier shared by all records produced from a single API call; enables end-to-end traceability across a bulk/list ingest.
- **ingest_id** — per-record identifier assigned during fan-out; a single correlation_id maps to N ingest_ids for list payloads.
- **pipeline_action** — ADD or UPDATE flag assigned during classification based on register-semantic-pattern lookup results.
- **classification bypass** — behaviour when both `register_id` and `intake_form_id` are supplied; skips the classification worker.
- **key_path** — a configured pointer into the JSON payload identifying the sender, signature, signature payload, or other structural fields.
- **semantic pattern** — a configured rule that matches incoming payload fields to route and classify records.
- **register semantic pattern** — a semantic pattern variant that also drives the ADD/UPDATE lookup against a specific register.
- **raw_payload_enricher_class** — extension-point class that resolves a reference-only payload (e.g. DCI notification) into a full business record before Jinja rendering.
- **REGISTRY_PARTNER_API_SIGNATURE_VALIDATION_ENABLED** — environment switch controlling JWS validation on the partner API.
- **worker_max_attempts** — retry limit per pipeline row before the row is marked FAILED.
- **TEMPLATES bucket** — the MinIO bucket in `g2p_registry_documents` that holds Jinja response and transformation templates.

## Cross-references

- Partner Management (partner registry, partner key storage, active-partner checks)
- IAM / `iam_core` (staff authentication and permission enforcement)
- G2PChangeRequestWorkerService (UPDATE path: change-request creation and verification workflow)
- MinIO / `g2p_registry_documents` (TEMPLATES bucket for Jinja response templates)
- DCI sync-search / NSR extension (`openg2p_registry_nsr_extension`, notification-then-search enricher pattern)
- Celery beat and worker queues (async pipeline scheduling, retry logic)
- Staff portal (`/input-mechanism-data/ingest-data` entry point)
- Intake form submissions (ADD pipeline terminal artefact: `intake_form_submission_id`)
- Change requests (UPDATE pipeline terminal artefact: `change_request_id`)

## Notes for synthesis

- The source states there is no dead-letter queue; failed records rely entirely on manual status resets. This is a notable operational gap worth surfacing in an entity page on the Registry.
- The document references `Partner APIs — Authentication` (design/partner-apis.md) for signature verification details but does not reproduce that content here; synthesis should cross-link to the corresponding source page when available.
- The enricher extension point (`raw_payload_enricher_class`) is described as running in the transformation worker but the factory (`G2PPayloadEnricherFactory`) lives in an extension package — the boundary between core and extension is not fully specified here.
- Activity registers being explicitly refused by the ADD/UPDATE lookup is a non-obvious constraint that entity pages for the Registry should capture.
- The distinction between `incoming_model_semantic_patterns` (no register patterns → always ADD) and register-semantic-pattern rows (drives ADD/UPDATE lookup) is subtle and could be a source of implementer confusion; worth flagging in concept or entity pages.
