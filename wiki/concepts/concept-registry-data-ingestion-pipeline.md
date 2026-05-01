---
title: Registry Data Ingestion Pipeline
type: concept
slug: concept-registry-data-ingestion-pipeline
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - raw/repos/openg2p-registry-gen2-celery/README.md
  - raw/repos/openg2p-registry-gen2-standards/README.md
related:
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-standards
  - comparison-registry-gen2-architecture
  - concept-json-schema-driven-forms
  - concept-registry-extension-pattern
tags:
  - ingestion
  - pipeline
  - async
  - gen2
  - concept
created: 2026-05-01
updated: 2026-05-01
confidence: medium
---

## Definition

The Registry Data Ingestion Pipeline is the multi-stage asynchronous process by which OpenG2P Registry Gen 2 accepts structured data from external partner systems and persists it into the registry. An incoming payload arrives at the Partner API HTTP endpoint, is immediately written to `IncomingRawData`, and then flows through two background processing stages driven by a Celery Beat scheduler and a Celery Worker: Stage 1 classifies and optionally enriches the payload; Stage 2 transforms it using a per-register Jinja template and forwards it to the Changerequest Controller for final persistence. The synchronous API call returns quickly; all heavy processing is deferred to the async layer.

## Where it appears

- [[entity-openg2p-registry-gen2-core]] — defines the pipeline logic and the tables that track pipeline state (`IncomingRawData`, `IncomingRawDataPayload`, `IncomingModelSignaturePatterns`, `IncomingModelSemanticPatterns`, `IncomingPayloadEnricher`, `IncomingEnrichedDataPayload`, `IncomingClassifiedData`, `IncomingTemplate`); implements Stage 1 (classify/enrich) and Stage 2 (transform + Changerequest call).
- [[entity-openg2p-registry-gen2-apis]] — the **Partner API** package exposes the `/partner/ingest_data` HTTP entry point and the DCI-compliant `/dci/registry/sync/search` endpoint; the **Staff Portal API** provides `/ingestion-config` endpoints (key paths, semantic patterns, templates, subscription logs) and `/ingestion-data` endpoints for inspecting raw and enriched payloads.
- [[entity-openg2p-registry-gen2-celery]] — provides the Celery Beat scheduler that polls for PENDING pipeline records and the Celery Worker that executes Stage 1 and Stage 2 processing asynchronously.
- [[entity-openg2p-registry-gen2-standards]] — supplies the Jinja payload templates consumed during Stage 2 transformation to produce conformant output payloads.

## Variants and decisions

**Enrichment.** Enrichment is optional and configured per `(data_model_id, register_id, operation_id)` tuple via `IncomingPayloadEnricher`. When no enricher is configured for a given combination, Stage 1 skips enrichment and proceeds directly to classification.

**Signature verification.** Each incoming payload is validated against `IncomingModelSignaturePatterns`, which maps data-model identifiers to partner signature verification rules. This is the primary mechanism for authenticating inbound partner data without requiring a shared secret per request.

**Template selection.** Stage 2 selects an `IncomingTemplate` keyed on `(data_model, register, operation)`. Operators must configure at least one template per expected combination via the Staff Portal API; a missing template causes Stage 2 to fail to transform the payload.

**DCI synchronous search.** The Partner API also exposes a DCI-compliant synchronous registry search path (`/dci/registry/sync/search`, schemas `DciSearchRequestEnvelope` / `DciSearchResponseEnvelope`). This is a read-only query path that bypasses the ingestion pipeline entirely and queries the registry directly.

**Runtime configuration.** Operators configure the pipeline's routing rules — key paths, semantic patterns, templates, and subscription activity logs — at runtime through the Staff Portal API's `/ingestion-config` endpoints, without requiring redeployment of any service.

## Related concepts

- [[concept-json-schema-driven-forms]] — the Staff Portal UI's ingestion-config and ingestion-data views are rendered as dynamic forms driven by the UI Widgets library.
- [[concept-registry-extension-pattern]] — domain-specific registries (Farmer Registry, NSR) inherit the ingestion pipeline unchanged from the base platform; domain customisation occurs at the data model and seed-SQL layer, not within the pipeline itself.
