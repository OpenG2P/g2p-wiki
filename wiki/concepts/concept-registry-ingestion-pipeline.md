---
title: "Registry Gen 2 Data Ingestion Pipeline"
type: concept
slug: concept-registry-ingestion-pipeline
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-celery/README.md
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - raw/repos/openg2p-registry-gen2-standards/README.md
related:
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-standards
  - entity-farmer-registry
  - entity-national-social-registry
  - concept-registry-thin-wrapper-pattern
  - concept-json-driven-dynamic-forms
  - comparison-registry-gen2-architecture
tags: [registry, ingestion, pipeline, celery, async, dci, concept]
created: 2026-05-01
updated: 2026-05-01
confidence: medium
---

## Definition

The Registry Gen 2 data ingestion pipeline is a multi-stage asynchronous processing architecture for accepting bulk structured data from external partner systems. A synchronous HTTP endpoint (the Partner API's `POST /partner/ingest_data`) validates the partner's identity and data model via signature pattern matching, then writes a raw record and returns immediately. Two subsequent background stages, driven by a Celery Beat scheduler and Celery Workers, process the record asynchronously: Stage 1 classifies the payload against semantic patterns and optionally enriches it with derived or external data; Stage 2 applies a per-register Jinja template transformation and calls the Changerequest Controller Service to persist the result into the OpenG2P data store. Pipeline state is tracked through explicit status fields (`PENDING` → `PROCESSED`) on database records, making each stage independently resumable and auditable. The Partner API additionally exposes a DCI-compliant synchronous search endpoint (`POST /dci/registry/sync/search`) for immediate point-in-time registry queries alongside the async ingestion flow.

## Where it appears

- [[entity-openg2p-registry-gen2-core]] — Defines the pipeline's data model (`IncomingModelSignaturePatterns`, `IncomingRawData`, `IncomingRawDataPayload`, `IncomingModelSemanticPatterns`, `IncomingPayloadEnricher`, `IncomingEnrichedDataPayload`, `IncomingClassifiedData`, `IncomingTemplate`) and the Stage 1 / Stage 2 worker logic.
- [[entity-openg2p-registry-gen2-celery]] — Provides the Celery Beat scheduler and Worker processes that drive the pipeline's background stages; the Beat scheduler polls status fields and emits task IDs to the Worker.
- [[entity-openg2p-registry-gen2-apis]] — The Partner API package exposes the synchronous pipeline entry point (`POST /partner/ingest_data`, accepting a `?data_model=` query parameter) and the DCI-compliant search endpoint (`POST /dci/registry/sync/search`).
- [[entity-openg2p-registry-gen2-deployment]] — Deploys the pipeline as `celery-beat-producer` and `celery-worker` Kubernetes Deployments alongside the Partner API Deployment; the Redis sub-chart provides the Celery message broker.
- [[entity-farmer-registry]] and [[entity-national-social-registry]] — Both domain registries built on the [[concept-registry-thin-wrapper-pattern]] inherit this pipeline unchanged; partner data submitted to either domain flows through the same two-stage processing architecture.

## Variants and decisions

- **Payload enrichment** — Stage 1 optionally enriches the classified payload using an `IncomingPayloadEnricher` row keyed on `(data_model_id, register_id, operation_id)`. Enrichment adds derived or externally fetched data before transformation. It is opt-in per data-model and operation combination; records with no matching enricher proceed directly to Stage 2.
- **Template-driven transformation** — Stage 2 selects an `IncomingTemplate` row keyed on `(data_model, register, operation)`. Different partners can submit data in different shapes, each mapped to a distinct template that produces the canonical OpenG2P payload for the Changerequest Controller. The [[entity-openg2p-registry-gen2-standards]] repository supplies Jinja templates that may be the source for these rows, but this connection is not confirmed by available sources.
- **Signature verification strictness** — All payloads are validated against `IncomingModelSignaturePatterns` at the API tier before any record is written. Partners must be pre-registered with their verification rules. Implementations must decide how to handle key rotation and how quickly unrecognised payloads are surfaced to operators.
- **Synchronous DCI search alongside async ingestion** — The Partner API exposes a DCI-compliant synchronous search endpoint in addition to the async ingest path. Programmes that need immediate lookup responses (e.g., at a service delivery point) can use the search endpoint without waiting for a full ingestion cycle.
- **Broker choice** — The pipeline requires a Celery-compatible message broker. The deployment chart bundles Redis as the default broker sub-chart. Existing installations with RabbitMQ can configure the broker URL in base chart values; the domain registry entities reference RabbitMQ as the broker in their dependency lists.

## Related concepts

- [[concept-registry-thin-wrapper-pattern]] — The ingestion pipeline is fully provided by the `openg2p-registry` base chart. Every thin-wrapper domain registry (Farmer, NSR, and any future domain) inherits it without modification.
- [[concept-json-driven-dynamic-forms]] — The Staff Portal API's ingestion-configuration endpoints (key paths, semantic patterns, template definitions) return JSON data that is rendered in the Staff Portal UI using the [[entity-openg2p-registry-gen2-ui-widgets]] library, making pipeline configuration a dynamic-form operation rather than a code change.
