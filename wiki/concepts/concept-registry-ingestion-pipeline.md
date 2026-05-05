---
title: Registry Ingestion Pipeline
type: concept
slug: concept-registry-ingestion-pipeline
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/gitbook/products/registry/registry-design/ingestion-pipeline.md
  - raw/gitbook/products/registry/registry-developer-zone/api-documentation/partner-api.md
related:
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-standards
  - source-gitbook-products-registry-registry-design-ingestion-pipeline
  - source-gitbook-products-registry-registry-developer-zone-api-documentation-partner-api
  - concept-registry-change-management
  - concept-functional-id-generation
tags:
  - registry
  - ingestion
  - pipeline
  - async
  - partner-api
  - dci
created: 2026-05-05
updated: 2026-05-05
confidence: medium
---

## Definition

The Registry Ingestion Pipeline is the asynchronous multi-stage processing chain that transforms incoming partner data into persisted change requests within the OpenG2P Registry Gen2 platform. A partner submits a structured payload via the Partner API; the pipeline validates the partner's signature, stores the raw payload, then asynchronously classifies, optionally enriches, and template-transforms it before invoking the Changerequest Controller to commit the result to the register. The pipeline is explicitly decoupled from the synchronous request cycle: the API tier writes to `IncomingRawData` and returns immediately; two Beat-scheduled Worker stages execute the remaining processing in the background.

## Where it appears

- [[entity-openg2p-registry-gen2-core]] — owns the pipeline implementation: the `IncomingModelSignaturePatterns` table for partner/data-model identification, `IncomingRawData`/`IncomingRawDataPayload` for raw storage, `IncomingClassifiedData` for post-Stage-1 state, `IncomingTemplate` for Stage-2 transformation, and the Beat scheduler that polls for PENDING records and emits task IDs to the Worker.
- [[entity-openg2p-registry-gen2-apis]] — the Partner API package hosts the pipeline entry points: `POST /partner/ingest_data` (async ingest, accepts `?data_model=` query param) and `POST /dci/registry/sync/search` (DCI-envelope synchronous search using `DciSearchRequestEnvelope`/`DciSearchResponseEnvelope`).
- [[entity-openg2p-registry-gen2-celery]] — the Celery Beat scheduler and Worker processes execute Stage 1 (classify/enrich) and Stage 2 (template transform + Changerequest call) as background tasks.
- [[entity-openg2p-registry-gen2-standards]] — the Jinja payload template library defines the standardised message shapes that conforming partners must produce; these are the templates applied by Stage 2.
- [[source-gitbook-products-registry-registry-design-ingestion-pipeline]] — GitBook design page describing the pipeline from a configuration and operational standpoint (partner schemas, semantic patterns, templates, enrichers).
- [[source-gitbook-products-registry-registry-developer-zone-api-documentation-partner-api]] — documents the HTTP surface of the pipeline entry points.

## Variants and decisions

**Signature validation strategy**
The pipeline identifies the submitting partner and data model by iterating `IncomingModelSignaturePatterns`. Implementers must configure at least one signature pattern per partner/data-model combination before a partner can successfully submit data. No default or passthrough pattern is documented in available sources.

**Enrichment (optional)**
Stage 1 checks for an `IncomingPayloadEnricher` record keyed on `(data_model_id, register_id, operation_id)`. If found, the payload is enriched before classification proceeds; if not found, the raw payload is classified directly. Enrichment is opt-in per data model and register, not globally required.

**Template transformation**
Stage 2 applies an `IncomingTemplate` keyed on `(data_model, register, operation)` to produce the output forwarded to the Changerequest Controller. Templates are authored in Jinja format and supplied by [[entity-openg2p-registry-gen2-standards]]. The template must be registered before a partner can complete Stage 2; a mismatch between a partner's payload structure and the registered template is a common integration failure mode.

**DCI compliance path**
The `/dci/registry/sync/search` endpoint provides a synchronous, DCI-envelope-compliant search path that bypasses the async ingest pipeline. Partner systems that conform to the DCI registry search standard use this endpoint directly. Systems that do not conform to DCI use `/partner/ingest_data` with a registered data-model/template configuration.

**Asynchronous vs synchronous behaviour**
`/partner/ingest_data` is asynchronous: the API returns after writing `IncomingRawData`; pipeline stages proceed in the background. `/dci/registry/sync/search` is synchronous: it returns search results in the same request. Callers relying on ingest confirmation must poll or subscribe to status; no webhook or callback mechanism is documented in available sources.

## Related concepts

- [[concept-registry-change-management]] — the pipeline's Stage 2 terminal step calls the Changerequest Controller; every ingested record enters the register via the change request system, not through direct writes.
- [[concept-functional-id-generation]] — records that result in approved change requests may subsequently receive functional IDs through an async assignment pipeline triggered post-approval.
