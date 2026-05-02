---
title: Ingestion Pipeline
type: concept
slug: concept-ingestion-pipeline
sources:
  - raw/gitbook/products/registry/registry-design/ingestion-pipeline.md
  - raw/gitbook/products/registry/registry-features/ingestion-pipeline.md
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/gitbook/products/registry/registry-developer-zone/api-documentation/partner-api.md
related:
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-standards
  - source-gitbook-products-registry-registry-design-ingestion-pipeline
  - source-gitbook-products-registry-registry-features-ingestion-pipeline
  - source-gitbook-products-registry-registry-developer-zone-api-documentation-partner-api
  - concept-change-management
  - concept-metadata-driven-extensibility
  - comparison-registry-gen2-platform-architecture
tags:
  - ingestion
  - pipeline
  - async
  - celery
  - partner-api
  - registry
created: 2026-05-02
updated: 2026-05-02
confidence: high
---

## Definition

The Registry ingestion pipeline is an asynchronous multi-stage system that accepts structured data payloads from external partner systems, validates them against known signature patterns, classifies them by data model and register, optionally enriches them, transforms them using per-register templates, and submits the transformed result as change requests to the core registry. The pipeline operates as three cooperating process types: an API tier receives payloads, a Celery Beat scheduler detects records in pending states and emits task IDs, and a Celery Worker pool executes two logical processing stages. The pipeline is stateless between stages — intermediate results are stored in the database, allowing retries and resumption without losing data.

## Where it appears

- [[entity-openg2p-registry-gen2-core]] — the pipeline implementation: `IngestData` HTTP endpoint, two-stage Beat+Worker chain (Stage 1: classify/enrich, Stage 2: transform and forward to Changerequest Controller Service), and all pipeline-state tables (`IncomingRawData`, `IncomingClassifiedData`, `IncomingEnrichedDataPayload`, `IncomingTemplate`)
- [[entity-openg2p-registry-gen2-celery]] — dedicated Celery Beat scheduler and Celery Worker processes that execute pipeline stages asynchronously; licensed under MPL-2.0
- [[entity-openg2p-registry-gen2-apis]] — the Partner API exposes the HTTP entry point: `POST /partner/ingest_data` (accepts `?data_model=` query param) and the synchronous DCI-envelope search `POST /dci/registry/sync/search`
- [[entity-openg2p-registry-gen2-deployment]] — deploys Celery Beat Producer and Celery Worker as independently scalable Kubernetes Deployments; each is conditioned on its own `enabled` flag
- [[entity-openg2p-registry-gen2-standards]] — provides Jinja payload templates that serve as the `IncomingTemplate` definitions for Stage 2 transformation; this is a template-library repository, not a deployable service
- [[source-gitbook-products-registry-registry-design-ingestion-pipeline]] — design document specifying the full stage sequence, table lifecycle (PENDING → PROCESSED), and enrichment model
- [[source-gitbook-products-registry-registry-features-ingestion-pipeline]] — feature documentation: signature validation, raw-event storage, asynchronous stage processing

## Variants and decisions

**Signature validation scope** — Incoming payloads are matched against `IncomingModelSignaturePatterns` to identify the partner and data model. Payloads that match no known pattern are rejected at the API tier without being stored. This means adding a new partner requires inserting a row in the signature pattern table — a metadata-only change.

**Optional enrichment** — If an `IncomingPayloadEnricher` is configured for the `(data_model_id, register_id, operation_id)` tuple, Stage 1 augments the raw payload before classification. Enrichment is skipped when no configuration exists. The enrichment mechanism is not further specified in available sources; implementers should expect to investigate [[entity-openg2p-registry-gen2-core]] code directly.

**Template-based vs. hardcoded transformation** — Stage 2 applies a Jinja template keyed on `(data_model, register, operation)`. Templates are stored in the `IncomingTemplate` table and managed by [[entity-openg2p-registry-gen2-standards]]. This decouples payload transformation from core pipeline code, allowing format changes by updating a template rather than redeploying services.

**Synchronous search alongside asynchronous ingestion** — The Partner API provides a synchronous DCI-compliant registry search (`POST /dci/registry/sync/search`) in addition to the asynchronous ingest path. These are independent concerns served by the same API service but following different execution paths.

**Asymmetry between ingestion and outgestion** — The ingestion pipeline is documented in detail and backed by concrete entity implementations. The outgestion pipeline (pushing data to external systems) is marked as a stub in both [[source-gitbook-products-registry-registry-design-outgestion-pipeline]] and [[source-gitbook-products-registry-registry-features-outgestion-pipeline]] — no implementation entity exists for it yet.

## Related concepts

- [[concept-change-management]] — all ingested payloads ultimately create change requests via the Changerequest Controller Service
- [[concept-metadata-driven-extensibility]] — signature patterns, semantic patterns, enrichers, and templates are all metadata-table-driven
