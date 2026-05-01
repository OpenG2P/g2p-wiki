---
title: Ingestion Pipeline
type: concept
slug: concept-ingestion-pipeline
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-celery/README.md
related:
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-standards
  - entity-openg2p-registry-gen2-deployment
  - comparison-registry-gen2-architecture
  - concept-metadata-driven-extensibility
  - concept-change-management-and-audit
  - concept-functional-id-generation
  - source-gitbook-products-registry-registry-design-ingestion-pipeline
  - source-gitbook-products-registry-registry-features-ingestion-pipeline
  - source-gitbook-products-registry-registry-design-partner-apis
  - source-gitbook-products-registry-registry-developer-zone-api-documentation-partner-api
  - source-gitbook-products-registry-registry-features-cloud-native-deployment-and-scaling
tags: [registry, ingestion, pipeline, async, celery, partner-api, gen2]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Definition

The ingestion pipeline is the multi-stage asynchronous process by which the OpenG2P Registry accepts structured data from external partner systems, validates the payload's authenticity, classifies and optionally enriches the data, transforms it into a register-compatible shape, and creates a change request in the registry's master data store. The pipeline is fully asynchronous: the Partner API responds immediately after signature validation and raw storage, and all downstream processing is handled by Celery Workers driven by a Beat scheduler. This design is documented in [[source-gitbook-products-registry-registry-design-ingestion-pipeline]] and [[source-gitbook-products-registry-registry-features-ingestion-pipeline]].

## Where it appears

- [[entity-openg2p-registry-gen2-core]] — implements the pipeline engine. Defines the data model tables (`IncomingRawData`, `IncomingRawDataPayload`, `IncomingModelSignaturePatterns`, `IncomingModelSemanticPatterns`, `IncomingPayloadEnricher`, `IncomingEnrichedDataPayload`, `IncomingClassifiedData`, `IncomingTemplate`) and the logic of the two processing stages.
- [[entity-openg2p-registry-gen2-celery]] — provides the Celery Beat scheduler and Worker processes. Beat polls `IncomingRawData` (status PENDING) to trigger Stage 1, and `IncomingClassifiedData` (status PENDING) to trigger Stage 2.
- [[entity-openg2p-registry-gen2-apis]] — the Partner API is the pipeline entry point: `POST /partner/ingest_data` (accepts `?data_model=` query parameter), `POST /dci/registry/sync/search` (DCI-compliant synchronous registry search via `DciSearchRequestEnvelope` / `DciSearchResponseEnvelope`), and `GET /ping` (health check).
- [[entity-openg2p-registry-gen2-standards]] — provides the Jinja payload templates used by Stage 2 to transform `IncomingClassifiedData` payloads into the format expected by the Changerequest Controller Service.
- [[entity-openg2p-registry-gen2-deployment]] — deploys Celery Beat Producer and Celery Worker as separate Kubernetes Deployments sharing the same PostgreSQL instance and Redis broker as the Partner API.

## Variants and decisions

**Two-stage pipeline with a persistence boundary**
Stage 1 (classify/enrich) and Stage 2 (transform/submit) are separated by persisting `IncomingClassifiedData` between them. This boundary makes Stage 1 idempotent and independently retriable, and allows operator inspection of classified-but-not-yet-submitted records. A single-stage design would reduce write amplification but lose the retry boundary and intermediate inspection point.

**Async ingestion vs synchronous response**
`POST /partner/ingest_data` is asynchronous: it validates the signature, writes to `IncomingRawData`, and returns immediately. The DCI search endpoint (`POST /dci/registry/sync/search`) is the synchronous read complement. This split enables high-throughput bulk uploads at the cost of deferred ingestion confirmation.

**Signature validation as a pipeline gate**
Incoming payloads are validated against `IncomingModelSignaturePatterns` before being stored. Unsigned or unrecognised payloads are rejected at the API boundary. This requires pre-registering every partner's signature pattern as metadata before a partner can begin sending data.

**Enrichment as optional metadata**
`IncomingPayloadEnricher` maps `(data_model_id, register_id, operation_id)` tuples to enrichment configuration. If no matching enricher exists, Stage 1 proceeds to classification without enrichment. Enrichment is a metadata-configurable opt-in rather than a required pipeline step.

**Horizontal scaling**
Celery Workers are stateless and horizontally scalable; the Beat scheduler is a singleton. The Partner API supports HPA in the deployment chart. This is a stated architectural goal per [[source-gitbook-products-registry-registry-features-cloud-native-deployment-and-scaling]].

## Related concepts

- [[concept-metadata-driven-extensibility]] — `IncomingModelSemanticPatterns` and `IncomingTemplate` are the pipeline's metadata tables; they make the pipeline domain-agnostic without code changes
- [[concept-change-management-and-audit]] — Stage 2 produces change requests; from that point, partner-ingested data is subject to the standard change-management workflow and audit trail
- [[concept-functional-id-generation]] — functional IDs are assigned after change requests created by Stage 2 are approved and committed to the master register table
