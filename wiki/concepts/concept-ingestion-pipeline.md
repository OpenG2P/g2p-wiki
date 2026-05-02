---
title: "Ingestion Pipeline"
type: concept
slug: concept-ingestion-pipeline
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/gitbook/products/registry/registry/design/ingestion-pipeline.md
  - raw/gitbook/products/registry/registry/design/partner-apis.md
  - raw/gitbook/products/registry/registry/developer-zone/api-documentation/partner-api.md
  - raw/gitbook/products/registry/registry/features/ingestion-pipeline.md
related:
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-standards
  - entity-farmer-registry
  - entity-national-social-registry
  - source-gitbook-products-registry-registry-design-ingestion-pipeline
  - source-gitbook-products-registry-registry-design-partner-apis
  - source-gitbook-products-registry-registry-developer-zone-api-documentation-partner-api
  - concept-change-management
  - concept-registry-vs-register
  - comparison-registry-gen2-architecture
tags:
  - registry
  - gen2
  - ingestion
  - async
  - pipeline
  - partner-api
created: 2026-05-02
updated: 2026-05-02
confidence: medium
---

## Definition

The ingestion pipeline is the mechanism by which external partner systems push data into the OpenG2P Registry. It is an asynchronous, multi-stage process that validates a partner's identity signature, classifies the payload to a register and operation, optionally enriches it with data from external sources, transforms it using a per-register template, and finally submits the transformed payload to the Changerequest Controller for persistence into the registry data store. The pipeline is designed to absorb schema heterogeneity from multiple partners: a `data_model` parameter selects which signature pattern and template to apply, so the registry can accept payloads in many formats simultaneously.

## Where it appears

- [[entity-openg2p-registry-gen2-core]] — implements the full pipeline: IngestData endpoint, the Stage 1 and Stage 2 Beat-driven workers, and all pipeline data tables (`IncomingRawData`, `IncomingClassifiedData`, etc.).
- [[entity-openg2p-registry-gen2-apis]] — the Partner API exposes the `POST /partner/ingest_data` entry point (with `?data_model=` query parameter) that initiates the pipeline; also exposes `POST /dci/registry/sync/search` as a synchronous, non-pipeline search path.
- [[entity-openg2p-registry-gen2-celery]] — provides the Celery Beat scheduler and Worker containers that execute Stage 1 and Stage 2 asynchronously.
- [[entity-openg2p-registry-gen2-standards]] — provides Jinja payload templates (`IncomingTemplate`) that govern Stage 2 output transformation.
- [[entity-farmer-registry]] and [[entity-national-social-registry]] — both products receive data through the pipeline from partner systems; their register definitions and operation IDs drive the classification and template selection steps.
- [[source-gitbook-products-registry-registry-design-ingestion-pipeline]] — primary design documentation for the pipeline.
- [[source-gitbook-products-registry-registry-developer-zone-api-documentation-partner-api]] — API reference for the Partner API entry point.

## Variants and decisions

**Stage structure:** The pipeline has two background stages driven by the Beat scheduler:
- *Stage 1 (Classify + Enrich):* Reads `IncomingRawData` records in PENDING status. Matches the payload's `data_model` against `IncomingModelSemanticPatterns` to resolve a `register_id` and `operation_id`. If a matching `IncomingPayloadEnricher` exists for `(data_model_id, register_id, operation_id)`, the payload is enriched before classification. Output: an `IncomingClassifiedData` record (also PENDING).
- *Stage 2 (Transform + Persist):* Reads `IncomingClassifiedData` records in PENDING status. Looks up the matching `IncomingTemplate` for `(data_model, register, operation)` and renders the transformed payload. Calls the Changerequest Controller Service, which stages the result as a change request. See [[concept-change-management]].

**Enrichment is optional:** The `IncomingPayloadEnricher` configuration is keyed on `(data_model_id, register_id, operation_id)`. If no enricher is configured for a combination, the pipeline skips enrichment and classifies the raw payload directly.

**Partner identity validation:** The `IncomingModelSignaturePatterns` table maps data-model identifiers to partner signature verification rules. The IngestData endpoint validates the signature before writing to `IncomingRawData`, so invalid payloads are rejected at the API boundary rather than during async processing.

**DCI-compliant synchronous search:** The `/dci/registry/sync/search` endpoint on the Partner API is a separate, synchronous path that does not use the async pipeline. It accepts and returns DCI-envelope request/response pairs (`DciSearchRequestEnvelope` / `DciSearchResponseEnvelope`) and is intended for real-time query use cases rather than bulk data loading. See [[source-gitbook-products-registry-registry-developer-zone-api-documentation-partner-api]] for endpoint details.

**Schema-per-data-model flexibility:** The `?data_model=` query parameter on `/partner/ingest_data` selects the entire processing path — signature pattern, semantic classification, enricher, and template — for a given incoming format. This allows the same registry to accept payloads from multiple partners in different schemas without code changes.

## Related concepts

- [[concept-change-management]] — the downstream destination for Stage 2 output; all ingested data arrives in the registry as change requests.
- [[concept-registry-vs-register]] — the `register_id` resolved in Stage 1 determines which register in the Registry the payload targets.
- [[concept-functional-id-generation]] — once a change request is approved and persisted, functional IDs may be assigned asynchronously to the new record.
