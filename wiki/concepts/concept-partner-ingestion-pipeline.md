---
title: "Partner Data Ingestion Pipeline"
type: concept
slug: concept-partner-ingestion-pipeline
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
related:
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-standards
  - comparison-registry-gen2-architecture
  - concept-change-request-workflow
  - source-gitbook-products-registry-registry-design-ingestion-pipeline
  - source-gitbook-products-registry-registry-developer-zone-api-documentation-partner-api
  - source-gitbook-products-registry-registry-design-partner-apis
tags:
  - registry
  - ingestion
  - async
  - partner-api
  - gen2
  - celery
created: 2026-05-05
updated: 2026-05-05
confidence: medium
---

## Definition

The Partner Data Ingestion Pipeline is a two-stage asynchronous processing system that receives structured data payloads from external partner organisations (government agencies, NGOs, other registries), validates and classifies them, optionally enriches them, maps them to OpenG2P schema via stored templates, and dispatches them as Change Requests into the registry. A single HTTP endpoint accepts payloads from any partner; a `?data_model=` query parameter selects the classification, enrichment, and mapping pipeline to apply. Two independent Celery Beat tasks poll for PENDING work and emit tokens to the Worker queue; two Worker handlers drive the pipeline stages. The double-queue design decouples data receipt from semantic processing — each stage can fail and retry independently without blocking the ingest API or the other stage.

The pipeline is owned by [[entity-openg2p-registry-gen2-core]] (staging tables and task logic), exposed at its HTTP entry point by [[entity-openg2p-registry-gen2-apis]] (Partner API), and executed asynchronously by [[entity-openg2p-registry-gen2-celery]] (Beat + Workers). The full pipeline architecture is documented in [[source-gitbook-products-registry-registry-design-ingestion-pipeline]].

## Where it appears

- [[entity-openg2p-registry-gen2-core]] — owns the pipeline end-to-end: eight staging tables (`IncomingModelSignaturePatterns`, `IncomingRawData`, `IncomingRawDataPayload`, `IncomingModelSemanticPatterns`, `IncomingPayloadEnricher`, `IncomingEnrichedDataPayload`, `IncomingClassifiedData`, `IncomingTemplate`), two Beat task definitions, and two Worker task handlers.
- [[entity-openg2p-registry-gen2-apis]] — exposes two ingest-related HTTP endpoints: `POST /partner/ingest_data` (dispatches by `?data_model=` parameter; primary entry point for batch partner data) and `POST /dci/registry/sync/search` (DCI sync-search envelope protocol; a distinct read-side surface for DCI consumers). Full API surface documented in [[source-gitbook-products-registry-registry-developer-zone-api-documentation-partner-api]].
- [[entity-openg2p-registry-gen2-celery]] — provides the runtime: Beat scheduler emits `ingest_id` tokens; Workers consume and execute stage-1 (classify/enrich, writes `IncomingClassifiedData`) and stage-2 (template transform + Changerequest Controller Service dispatch) handlers.
- [[entity-openg2p-registry-gen2-standards]] — provides Jinja templates for serialising payloads to standards-compliant wire format at any outbound serialisation boundaries in the pipeline.
- [[source-gitbook-products-registry-registry-design-partner-apis]] — design stub for the Partner API surface (placeholder at time of ingestion).

## Variants and decisions

**Single endpoint + `data_model` parameter vs. per-partner endpoints.** Gen2 chose a single `POST /partner/ingest_data` where `?data_model=` selects the mapping pipeline. This avoids proliferating partner-specific URLs and centralises the ingest entry point. A new partner data format is onboarded by inserting configuration rows (`IncomingModelSignaturePatterns`, `IncomingModelSemanticPatterns`, `IncomingTemplate`) — not by adding code or endpoints. The trade-off is that all partners share a single surface, making per-partner rate limiting or circuit breaking harder at the HTTP layer.

**Two-stage double-queue vs. single-stage pipeline.** Stage 1 (classify/enrich → `IncomingClassifiedData`) and Stage 2 (template transform → Changerequest dispatch) are independent queue-and-process cycles with separate Beat tasks. A Stage-2 failure does not block Stage-1 processing for subsequent records; each stage retries independently. The cost is two additional staging tables (`IncomingClassifiedData` and the Beat/Worker split) compared to a simpler synchronous or single-queue design.

**Optional enrichment per (data_model, register, operation).** The `IncomingPayloadEnricher` configuration is optional and scoped to a specific triplet. Partners with well-formed payloads skip enrichment entirely; those requiring augmentation (lookup resolution, field derivation) use an enricher without affecting other partners' paths through the pipeline.

**Config-driven template mapping (IncomingTemplate) vs. code-driven.** Stage-2 payload mapping uses stored `IncomingTemplate` records rather than code. New partner/data-model format mappings are added by inserting a template row rather than deploying code. This makes the mapping layer operator-configurable and reduces the blast radius of format changes.

## Related concepts

- [[concept-change-request-workflow]] — stage-2 of the pipeline dispatches transformed payloads to the Changerequest Controller Service; all ingested partner data enters the registry via the change request mechanism.
