---
title: Registry Ingestion Pipeline
type: concept
slug: concept-ingestion-pipeline
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-celery/README.md
related:
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-apis
  - source-gitbook-products-registry-registry-design-ingestion-pipeline
  - source-gitbook-products-registry-registry-features-ingestion-pipeline
  - source-gitbook-products-registry-registry-developer-zone-api-documentation-partner-api
  - source-gitbook-products-registry-registry-design-partner-apis
  - source-gitbook-products-registry-registry-features-standards-compliance
  - concept-change-management
  - concept-metadata-driven-extensibility
  - comparison-registry-gen2-architecture
  - comparison-registry-api-surfaces
tags: [ingestion, pipeline, async, partner-api, dci, celery, registry]
created: 2026-05-02
updated: 2026-05-02
confidence: high
---

## Definition

The OpenG2P Registry ingestion pipeline is a multi-stage asynchronous system that accepts structured data payloads from external partner systems via an HTTP POST endpoint, validates their signatures, classifies and optionally enriches them, transforms them into a canonical register-specific format, and then forwards the result to the Changerequest Controller Service for persistence into the registry master data store. The pipeline decouples receipt (synchronous HTTP) from processing (asynchronous Celery Beat + Worker) so that the API layer is never blocked by downstream processing delays. All raw payloads are persisted before any transformation begins, ensuring no data is silently dropped even if later stages fail. Two background stages run in sequence: Stage 1 classifies and optionally enriches; Stage 2 applies a per-register Jinja template and calls the Changerequest Controller.

## Where it appears

- [[entity-openg2p-registry-gen2-core]] — implements the full pipeline: `IngestData` HTTP endpoint validates the partner signature using `IncomingModelSignaturePatterns`, writes to `IncomingRawData` / `IncomingRawDataPayload`, then Beat drives Stage 1 (classify via `IncomingModelSemanticPatterns`, optionally enrich via `IncomingPayloadEnricher` → `IncomingEnrichedDataPayload`, write `IncomingClassifiedData`) and Stage 2 (transform via `IncomingTemplate`, forward to Changerequest Controller).
- [[entity-openg2p-registry-gen2-celery]] — provides the Celery Beat scheduler and worker processes that drive both background stages; shares the broker and database configuration with the Registry Gen2 API service.
- [[entity-openg2p-registry-gen2-apis]] — exposes the Partner API surface: `POST /partner/ingest_data` (async ingest, accepts `?data_model=` query param), `POST /dci/registry/sync/search` (DCI-compliant synchronous search), plus operator-facing ingestion configuration endpoints under `/ingestion-config/` and ingestion data inspection endpoints under `/ingestion-data/`.
- [[source-gitbook-products-registry-registry-design-ingestion-pipeline]] — specifies the full pipeline design, stage definitions, and data flow.
- [[source-gitbook-products-registry-registry-features-ingestion-pipeline]] — describes the feature from a capability perspective: signature validation, raw event storage, asynchronous staged processing.
- [[source-gitbook-products-registry-registry-developer-zone-api-documentation-partner-api]] — documents the three Partner API endpoints and references the OpenAPI spec in `openg2p-registry-gen2-apis`.

## Variants and decisions

- **Async ingest vs DCI synchronous search**: The Partner API exposes both an asynchronous ingestion path (`/partner/ingest_data`) for bulk data delivery and a synchronous DCI-compliant search path (`/dci/registry/sync/search`) for real-time lookups. Real-time query use cases must use the synchronous path; bulk data delivery must use the async path. Mixing the two (e.g., using sync search to verify every record in a bulk upload) will cause performance problems at scale.
- **Enrichment**: `IncomingPayloadEnricher` is optional and keyed on `(data_model_id, register_id, operation_id)`. Enrichment is appropriate when the partner payload is incomplete and requires cross-referencing another data source before classification. Adding enrichers increases pipeline latency and coupling to external systems.
- **Template transformation**: `IncomingTemplate` objects define how the classified payload maps to the target register's schema. Templates must be seeded as part of the domain extension's metadata. A missing or misconfigured template causes Stage 2 to fail silently (the record stalls in `IncomingClassifiedData`).
- **Signature validation**: Partners must share their signature keys during onboarding; `IncomingModelSignaturePatterns` holds the validation rules. There is no visible self-registration mechanism for new partners — onboarding appears to be an administrative operation.

## Related concepts

- [[concept-change-management]] — the pipeline's final stage writes to the master register via the Changerequest Controller, meaning all partner-ingested data enters the same change request lifecycle as manually entered data and receives the same audit trail.
- [[concept-metadata-driven-extensibility]] — ingestion templates, semantic patterns, and enricher configurations are declared as metadata seeded via the DB Seed job; no code changes are needed to add a new partner data model.
