---
title: Registry Ingestion Pipeline
type: concept
slug: concept-ingestion-pipeline
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-apis/docs/openapi/openapi-partner.json
  - >-
    raw/repos/openg2p-registry-gen2-apis/src/openg2p_registry_partner_api/ingestion/controllers/g2p_ingest_controller.py
  - source-gitbook-products-registry-registry-design-ingestion-pipeline
  - >-
    source-gitbook-products-registry-registry-developer-zone-api-documentation-partner-api
related:
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-apis
  - concept-change-management
  - concept-registry-data-model
  - concept-openg2p-stack
tags:
  - ingestion
  - pipeline
  - partner-api
  - celery
  - async
  - dci
  - classification
  - enrichment
created: 2026-05-06T00:00:00.000Z
updated: 2026-05-06T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-core/blob/825743f3e915676030502ecfd7082f0f34ca83f6/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/docs/openapi/openapi-partner.json
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/src/openg2p_registry_partner_api/ingestion/controllers/g2p_ingest_controller.py
  - null
  - null
---
## Definition

The Registry Gen2 ingestion pipeline is an asynchronous, multi-stage processing chain that receives raw partner payloads, classifies and enriches them, and persists them into the registry as change requests. The pipeline is designed for high throughput and low-latency intake: the Partner API writes incoming data into `IncomingRawData` with status `PENDING` and returns immediately; all heavy processing runs asynchronously via Celery workers coordinated by two Celery Beat services. Stage 1 classifies a raw record (resolving the partner, data model, register, and operation) and produces `IncomingClassifiedData`. Stage 2 optionally enriches the payload (if an `IncomingPayloadEnricher` is configured for the `(data_model, register, operation)` triple), then applies a Jinja template to transform the payload into OpenG2P schema format, and finally calls the Changerequest Controller to persist the mutation. The `data_model` query parameter on the `/partner/ingest_data` endpoint is the external extension point: a single endpoint accepts any partner payload shape, and the parameter selects the pipeline configuration to apply.

## Where it appears

- [[entity-openg2p-registry-gen2-core]] — owns all staging tables (`IncomingRawData`, `IncomingClassifiedData`, `IncomingEnrichedDataPayload`, `IncomingPayloadEnricher`, `IncomingModelSignaturePatterns`, `IncomingModelSemanticPatterns`, `IncomingTemplate`) and the Beat + Worker services for each stage
- [[entity-openg2p-registry-gen2-apis]] — `POST /partner/ingest_data` is the intake endpoint; dispatches to pipeline based on `?data_model=` param; `POST /dci/registry/sync/search` is the DCI sync-search endpoint for external registry lookups
- [[entity-openg2p-registry-gen2-celery]] — Celery Beat + Workers that execute pipeline stages asynchronously
- [[source-gitbook-products-registry-registry-design-ingestion-pipeline]] — specifies multi-channel intake (staff portal, beneficiary portal, agency app, other registries, partner API) and asynchronous processing into change requests
- [[source-gitbook-products-registry-registry-developer-zone-api-documentation-partner-api]] — documents the three Partner API endpoints: `POST /partner/ingest_data`, `POST /dci/registry/sync/search`, and `/ping`

## Variants and decisions

- **Enrichment is optional** — if no `IncomingPayloadEnricher` row exists for the `(data_model, register, operation)` triple, the pipeline falls back to the raw payload for the template step. Partners with clean-enough data need no enricher configured.
- **Template-driven transformation** — the final stage before Changerequest Controller applies a Jinja template (from [[entity-openg2p-registry-gen2-standards]]) rather than hard-coded schema mapping. Adding a new data model or operation requires only a new template row, not a code deployment.
- **DCI sync-search** — a distinct endpoint (`/dci/registry/sync/search`) that implements the Digital Convergence Initiative (DCI) sync-search envelope protocol. This is not an ingestion endpoint; it is an outbound search surface for DCI-compliant external systems to query the registry.
- **Authentication model** — partner API authentication is handled at the gateway level (API key or OAuth), not via `iam_core` `require_permissions` used on the Staff Portal API. Partner-level auth is not visible in the controller files; it is presumed to be enforced by the Kubernetes ingress/Istio layer or a gateway service.
- **Two-stage beat split** — Beat Service 1 handles PENDING raw records → Stage 1 worker; Beat Service 2 handles PENDING classified records → Stage 2 worker. This allows independent scaling and throttling of each stage.

## Related concepts

- [[concept-change-management]] — the pipeline terminates at the Changerequest Controller; ingested data enters the same staged-mutation model as staff-entered data
- [[concept-registry-data-model]] — staging tables (`IncomingRawData`, `IncomingClassifiedData`, etc.) are part of the Registry data model
- [[entity-openg2p-registry-gen2-standards]] — Jinja templates used at the transformation step
