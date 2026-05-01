---
title: Ingestion Pipeline (Registry Design)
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
  - dci
  - interoperability
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: c9acdff07d369325214b98ec1fe105a9a6d6890804dbfa127665620034015785
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/ingestion-pipeline.md`, part of the OpenG2P Registry product design docs.

## Summary

The ingestion pipeline receives data from external partner systems, classifies and transforms incoming payloads, and creates change requests in the OpenG2P registry. The pipeline is fully asynchronous, using Celery workers for horizontal scalability and high-throughput bulk ingestion. Raw payloads are stored in MinIO before any transformation occurs, ensuring auditability and traceability via a `correlation_id` returned to callers. A four-stage worker chain — API ingestion, classification, transformation, ingestion — processes each payload, with rollback and retry logic (up to `worker_max_attempts`) at every stage before dead-lettering failures.

## Key claims

- The pipeline supports multiple interoperability standards, including DCI and national registry formats, each identified by configurable JSONPath or regex patterns.
- DCI and similar standards use a notification-then-search philosophy: the registry receives an event with an identifier, then an `incoming_payload_enricher` class fetches the full record from the source system before classification.
- Raw payloads are persisted to MinIO before any transformation, satisfying auditability requirements.
- The API layer synchronously validates the request, verifies the cryptographic signature against `incoming_model_signature_patterns`, stores the raw payload, and returns a `correlation_id`, then dispatches a Celery task for async processing.
- Classification workers match payloads to `incoming_model_semantic_patterns` to determine the target `register_id` and `operation_id`.
- Transformation workers apply a Jinja template (referenced via `incoming_templates`) to convert external schemas to the registry's internal change payload format, then validate against the target section's JSON form schema.
- The ingestion worker calls `G2PRegisterService.create_change_log()` to create the change request; if auto-approval is configured for the section and source channel, the change request is approved immediately.
- Every stage supports rollback and retry up to `worker_max_attempts`; failures beyond that threshold go to a dead-letter queue for manual inspection.
- Five configuration tables control pipeline behaviour: `incoming_partners`, `data_models`, `incoming_model_signature_patterns`, `incoming_model_semantic_patterns`, `incoming_templates`, and `incoming_payload_enricher`.

## Terminology introduced

- **incoming_partners** — configuration table mapping partner systems to their key manager references and active status.
- **data_models** — configuration table mapping payload formats (e.g. `dci_v1`, `custom_farmer`) to identification patterns.
- **incoming_model_signature_patterns** — per-data-model JSONPath patterns for extracting sender, signature, and signed payload for cryptographic verification.
- **incoming_model_semantic_patterns** — per-data-model patterns that resolve a payload to a target register and operation, and extract the business payload.
- **incoming_templates** — per-data-model/register/operation Jinja template references stored in object storage.
- **incoming_payload_enricher** — pluggable class (fully qualified name) that fetches full records from source systems for notification-then-search protocols.
- **correlation_id** — identifier returned to the calling partner for end-to-end traceability of an ingested payload.
- **worker_max_attempts** — configurable threshold for stage-level retries before dead-lettering.
- **dead-letter queue** — destination for payloads that exhaust all retry attempts, held for manual inspection.
- **G2PRegisterService.create_change_log()** — internal registry service method called by the ingestion worker to create a change request.

## Cross-references

- OpenG2P Registry (the system this pipeline is part of)
- Celery (async task queue used for worker stages)
- MinIO (object storage for raw payload persistence)
- DCI (Digital Convergence Initiative) interoperability standard
- Key Manager (external service holding partner public keys)
- Registry change request / change log workflow
- Registry sections and operations (target of semantic pattern matching)
- Ingestion pipeline features page (`gitbook/products/registry/registry/features/ingestion-pipeline.md`)

## Notes for synthesis

- The document lists six configuration tables in the prose but the column-level detail covers five distinct tables (`incoming_partners`, `data_models`, `incoming_model_signature_patterns`, `incoming_model_semantic_patterns`, `incoming_templates`) plus `incoming_payload_enricher` — the enricher is described as a table but functions more like a plugin registry; synthesis should clarify whether it is a DB table or a config file.
- Auto-approval behaviour is mentioned but not configured in this document; the conditions governing it should be sourced from the change-request workflow documentation.
- The enricher invocation point is described as occurring during the classification stage, but the notification-then-search fetch logically precedes classification; synthesis should verify the exact ordering from implementation code.
