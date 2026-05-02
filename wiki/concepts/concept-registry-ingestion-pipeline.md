---
title: "Registry Ingestion Pipeline"
type: concept
slug: concept-registry-ingestion-pipeline
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/gitbook/products/registry/registry-design/ingestion-pipeline.md
  - raw/gitbook/products/registry/registry-design/readme.md
  - raw/gitbook/products/registry/registry-developer-zone/api-documentation/partner-api.md
related:
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-celery
  - concept-change-management
  - concept-functional-id-generation
  - source-gitbook-products-registry-registry-design-ingestion-pipeline
  - source-gitbook-products-registry-registry-developer-zone-api-documentation-partner-api
tags:
  - registry
  - gen2
  - ingestion
  - async
  - pipeline
  - celery
  - partner-api
created: 2026-05-02
updated: 2026-05-02
confidence: high
---

## Definition

The Registry ingestion pipeline is an asynchronous multi-stage process that accepts structured data payloads from external partner systems, validates the partner's identity via signature matching, classifies and optionally enriches the payload, transforms it using a per-register template, and finally forwards the result to the Changerequest Controller Service for staged persistence into the registry. The pipeline is owned by [[entity-openg2p-registry-gen2-core]] and driven by [[entity-openg2p-registry-gen2-celery]] (Beat scheduler + Worker). It is the canonical path for bulk data entering the registry from external sources.

## Where it appears

- [[entity-openg2p-registry-gen2-core]] — implements all pipeline stages, owns the pipeline data tables (`IncomingRawData`, `IncomingRawDataPayload`, `IncomingModelSignaturePatterns`, `IncomingClassifiedData`, `IncomingEnrichedDataPayload`, `IncomingTemplate`), and calls the Changerequest Controller Service at pipeline completion.
- [[entity-openg2p-registry-gen2-apis]] — the Partner API exposes `/partner/ingest_data` (accepts a `?data_model=` query parameter) as the HTTP entry point for the pipeline; the Staff Portal API exposes `/ingestion-config` (manage templates, semantic patterns, key paths, subscriptions) and `/ingestion-data` (inspect raw, enriched, and summary data) as the administrative surface over the pipeline.
- [[entity-openg2p-registry-gen2-celery]] — provides the Beat processes that poll `IncomingRawData` (PENDING) for Stage 1 and `IncomingClassifiedData` (PENDING) for Stage 2, emitting task IDs to the Worker.
- [[source-gitbook-products-registry-registry-design-ingestion-pipeline]] — design documentation covering the ingestion pipeline architecture, partner payload handling, and async stages.
- [[source-gitbook-products-registry-registry-developer-zone-api-documentation-partner-api]] — documents the Partner API entry point and references the OpenAPI specification in `openg2p-registry-gen2-apis`.

## Variants and decisions

**Entry mode — bulk vs synchronous search.** The primary ingestion path is asynchronous bulk (`/partner/ingest_data`). The Partner API also exposes a DCI-compliant synchronous search endpoint (`/dci/registry/sync/search`) using `DciSearchRequestEnvelope` / `DciSearchResponseEnvelope` schemas; this does not pass through the ingestion pipeline and produces no `IncomingRawData` record.

**Partner identification.** The pipeline uses `IncomingModelSignaturePatterns` — a table mapping data-model identifiers to signature verification rules — to identify the source partner. A payload that matches no pattern is rejected at the API tier before it enters the pipeline.

**Optional enrichment.** An `IncomingPayloadEnricher` record, keyed on `(data_model_id, register_id, operation_id)`, triggers optional payload enrichment between Stage 1 and Stage 2. If no matching enricher exists, the classified payload proceeds directly to template transformation.

**Template transformation.** Stage 2 applies an `IncomingTemplate` (keyed on `(data_model, register, operation)`) to produce the output shape before calling the Changerequest Controller Service. This decouples partner payload schemas from the registry's internal data model.

**Lifecycle status.** Both `IncomingRawData` (PENDING → PROCESSED) and `IncomingClassifiedData` (PENDING → consumed) carry explicit status fields polled by the Beat scheduler, enabling reliable at-least-once processing and visibility into pipeline backlogs via the Staff Portal API's `/ingestion-data/get_ingestion_summary_data` endpoint.

## Related concepts

- [[concept-change-management]] — the pipeline's terminal action is a call to the Changerequest Controller Service; the resulting change request may require approval before the data is committed to the master register table.
- [[concept-functional-id-generation]] — functional IDs are assigned to records after a change request is approved, downstream of the ingestion pipeline.
- [[concept-registry-extension-pattern]] — domain products (Farmer Registry, NSR) configure their own `IncomingTemplate` and `IncomingModelSemanticPatterns` entries during DB seeding to make the pipeline domain-aware.
