---
title: 'Registry Design: Ingestion Pipeline'
type: source
slug: source-gitbook-products-registry-registry-design-ingestion-pipeline
sources:
  - gitbook/products/registry/registry/design/ingestion-pipeline.md
related:
  - concept-ingestion-pipeline
tags:
  - registry
  - ingestion
  - pipeline
  - async
  - celery
  - dci
  - interoperability
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: c9acdff07d369325214b98ec1fe105a9a6d6890804dbfa127665620034015785
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/ingestion-pipeline
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/ingestion-pipeline.md`, describing the end-to-end asynchronous ingestion flow for the OpenG2P Registry.

## Summary

The Registry ingestion pipeline receives data from external partner systems (staff portal, beneficiary portal, agency applications, other registries) and processes it asynchronously into change requests. Incoming payloads may follow different schemas and interoperability standards (e.g. DCI, national registry formats); some standards use a notification-then-search pattern where only an identifier is sent and the full record must be fetched from the source. The pipeline is built on Celery workers for horizontal scalability and high-throughput bulk ingestion. Every raw payload is persisted in MinIO before any transformation, and a `correlation_id` is returned to the caller for end-to-end traceability. Processing moves through four sequential worker stages — API ingestion, classification, transformation, and change-request creation — each with rollback and retry logic up to a configurable `worker_max_attempts` threshold before failing to a dead-letter queue.

## Key claims

- The pipeline accepts data from multiple sources with heterogeneous schemas via the `/partner/ingest_data` endpoint.
- The API layer synchronously validates credentials, verifies cryptographic signatures against `incoming_model_signature_patterns`, stores the raw payload in MinIO unchanged, returns a `correlation_id`, then dispatches a Celery task.
- The classification worker applies semantic pattern matching (`incoming_model_semantic_patterns`) to determine the target `register_id` and `operation_id`, and extracts the business payload via configured JSONPath.
- An `incoming_payload_enricher` (configured by fully qualified class name) can be invoked during classification to fetch the full record from the source system when only a reference identifier was received (notification-then-search).
- The transformation worker applies a Jinja template (referenced by `incoming_templates`, stored in object storage) to convert the external payload to the registry's internal change payload format, then validates against the target section's JSON form schema.
- The ingestion worker calls `G2PRegisterService.create_change_log()` with the transformed payload; if auto-approval is configured for the section and source channel, the change request is approved immediately.
- Every stage retries on failure up to `worker_max_attempts`; exhausted retries move the message to a dead-letter queue for manual inspection.
- Configuration is table-driven: `incoming_partners`, `data_models`, `incoming_model_signature_patterns`, `incoming_model_semantic_patterns`, `incoming_templates`, and `incoming_payload_enricher`.

## Terminology introduced

- **incoming_partners** — configuration table mapping partner systems to their key-manager references and active status.
- **data_models** — configuration table defining known data model mnemonics (e.g. `dci_v1`, `custom_farmer`) and the JSONPath/regex pattern used to identify them from a raw payload.
- **incoming_model_signature_patterns** — per-data-model configuration of JSONPaths for extracting sender ID, signature, and signed payload for cryptographic verification.
- **incoming_model_semantic_patterns** — per-data-model configuration mapping payload patterns to target register and operation, plus JSONPath for the business payload.
- **incoming_templates** — Jinja template files (in object storage) used to transform external payloads into internal registry format, keyed by data model, register, and operation.
- **incoming_payload_enricher** — a pluggable class (configured by fully qualified name) that fetches a full record from a source system when a payload contains only a reference identifier.
- **correlation_id** — opaque identifier returned synchronously to the calling partner for end-to-end traceability through pipeline stages.
- **worker_max_attempts** — configurable retry threshold; stages that exceed it are moved to a dead-letter queue.
- **notification-then-search** — interoperability pattern (used by DCI) where a partner sends only an event with an identifier, and the receiver must call a search API on the source to retrieve the full record.
- **G2PRegisterService.create_change_log()** — internal service method called by the ingestion worker to create a registry change request.

## Cross-references

- DCI (Digital Convergence Initiative) interoperability standard
- MinIO (object storage for raw payload persistence)
- Celery (task queue for asynchronous worker execution)
- Registry change request / change log workflow
- Registry section/operation configuration
- JSON form schema validation
- Key manager (for partner public-key references)
- Registry features ingestion pipeline page (`../features/ingestion-pipeline.md`)

## Notes for synthesis

- The source references a companion features page (`../features/ingestion-pipeline.md`) which likely contains user-facing descriptions complementing this design document; both should be read together when building entity or concept pages.
- Auto-approval behaviour is mentioned but not fully specified here — the conditions under which it applies (which sections, which source channels) are not detailed in this source.
- The dead-letter queue mechanism is mentioned but the tooling or process for manual inspection is not described.
- The exact object-storage path convention for Jinja template files is not specified.
