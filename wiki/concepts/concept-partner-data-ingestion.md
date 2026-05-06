---
title: Partner Data Ingestion
type: concept
slug: concept-partner-data-ingestion
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - >-
    raw/repos/openg2p-registry-gen2-apis/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/g2p_ingest_controller.py
  - raw/repos/openg2p-registry-gen2-standards/README.md
related:
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-standards
  - entity-openg2p-registry-gen2-deployment
  - concept-registry-async-processing
  - concept-registry-domain-extension
  - source-gitbook-products-registry-registry-design-ingestion-pipeline
  - >-
    source-gitbook-products-registry-registry-developer-zone-api-documentation-partner-api
  - source-gitbook-products-registry-registry-design-partner-apis
tags:
  - registry
  - gen2
  - ingestion
  - partner
  - pipeline
  - async
created: 2026-05-05T00:00:00.000Z
updated: 2026-05-05T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-core/blob/825743f3e915676030502ecfd7082f0f34ca83f6/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/g2p_ingest_controller.py
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-standards/blob/61df448e32ee2d63f8b16fd3fcaefd135ffce90e/README.md
---
## Definition

Partner data ingestion is the process by which external partner systems push beneficiary datasets into the OpenG2P Registry. It is a multi-stage asynchronous pipeline spanning two repositories: [[entity-openg2p-registry-gen2-apis]] provides the thin HTTP intake surface; [[entity-openg2p-registry-gen2-core]] owns the pipeline stages, staging tables, and processing logic. The pipeline proceeds as follows: a partner POST to `/partner/ingest_data` writes the payload into raw staging (`IncomingRawData`); a Beat service picks up `PENDING` raw records and classifies them against `IncomingModelSignaturePatterns` and `IncomingModelSemanticPatterns`, writing `IncomingClassifiedData`; a second Beat service picks up `PENDING` classified records, applies enrichment (if an `IncomingPayloadEnricher` is configured for the `(data_model, register, operation)` triple), renders the payload through an `IncomingTemplate`, and calls the Change Request Controller to persist the record into the master register. [[entity-openg2p-registry-gen2-standards]] supplies the Jinja templates used in the final transformation step. The entire pipeline is stateful with gated stages — Stage 2 cannot begin for a record until Stage 1 has written `IncomingClassifiedData`.

See also: [[source-gitbook-products-registry-registry-design-ingestion-pipeline]], [[source-gitbook-products-registry-registry-developer-zone-api-documentation-partner-api]].

## Where it appears

- [[entity-openg2p-registry-gen2-core]] — owns the pipeline implementation and all staging tables (`IncomingRawData`, `IncomingClassifiedData`, `IncomingEnrichedDataPayload`, `IncomingPayloadEnricher`, `IncomingModelSignaturePatterns`, `IncomingModelSemanticPatterns`, `IncomingTemplate`).
- [[entity-openg2p-registry-gen2-apis]] — exposes `POST /partner/ingest_data` and `POST /dci/registry/sync/search`; the ingest endpoint is the HTTP entry point for all partner data.
- [[entity-openg2p-registry-gen2-standards]] — provides Jinja payload templates consumed at the transformation step.
- [[entity-openg2p-registry-gen2-deployment]] — deploys the Partner API as an independently scalable Kubernetes service; controls access via Istio VirtualService.
- [[entity-farmer-registry]], [[entity-national-social-registry]] — domain instantiations inherit the partner ingestion surface; their extension packages register domain-specific data models with the pipeline's dispatch tables.

## Variants and decisions

**Single-endpoint dispatch on `?data_model=`.** The `/partner/ingest_data` endpoint accepts any partner payload; the `data_model` query parameter selects which classification pattern, enricher, and template to apply. Adding a new partner integration requires only new rows in the configuration tables, not new endpoints or code. This is the primary extension point for partner onboarding.

**DCI sync/search as a parallel protocol.** `POST /dci/registry/sync/search` is not part of the ingestion pipeline; it is a query interface for partners following the DCI (Digital Convergence Initiative) sync-search protocol. It uses a distinct request/response envelope (`DciSearchRequestEnvelope` / `DciSearchResponseEnvelope`), unrelated to the `G2PRequest`/`G2PResponse` pattern used elsewhere. These two endpoints serve different interaction modes: push (ingest) vs pull (search).

**Write-and-forget intake.** The Partner API writes to `IncomingRawData` and returns immediately; all subsequent processing is asynchronous. This keeps the API low-latency and decouples partner submission throughput from pipeline processing capacity. Signature validation happens at ingest time (before the write), not asynchronously.

**Enrichment is optional and configuration-driven.** If no `IncomingPayloadEnricher` row exists for a given `(data_model, register, operation)` triple, the pipeline uses the raw payload directly as the enriched payload. Enrichment rules are table-driven — no code change required to add or remove enrichment for a partner.

**Template-driven final transformation.** The `IncomingTemplate` per `(data_model, register, operation)` maps the enriched payload to OpenG2P's internal schema before the Change Request Controller call. This prevents hard-coded partner-specific schema logic from accumulating in the pipeline codebase.

**Partner authentication** is not visible in the controller files. The partner API does not use `iam_core`'s `@require_permissions` decorator (unlike the Staff Portal API). Authentication likely occurs at the API gateway layer (API key or OAuth), not inside the application.

## Related concepts

- [[concept-registry-async-processing]] — the Beat+Worker topology that drives the pipeline stages.
- [[concept-registry-domain-extension]] — domain extension packages register their data models with the pipeline dispatch table.
