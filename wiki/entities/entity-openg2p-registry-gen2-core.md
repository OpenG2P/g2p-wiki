---
title: OpenG2P Registry Gen2 Core
type: entity
slug: entity-openg2p-registry-gen2-core
commit_sha: 825743f3e915676030502ecfd7082f0f34ca83f6
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
related:
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-celery
tags:
  - registry
  - gen2
  - ingestion
  - celery
  - pipeline
created: 2026-05-05
updated: 2026-05-05
confidence: medium
---

## Purpose

`openg2p-registry-gen2-core` is the shared foundation of the Gen 2 Registry ingestion system. It defines the data models, ingestion pipeline logic, and the three-service architecture (Partner API, Beat scheduler, Worker) that together move externally-supplied partner data from raw receipt through semantic classification, optional enrichment, template transformation, and final persistence into OpenG2P via the Changerequest Controller Service. The "core" role means the API and Celery repos build on top of the models and business rules defined here rather than duplicating them.

## Public surface

This is a library/framework package, not a standalone HTTP service. Its primary consumer surfaces are:

- The **Partner API** ingest endpoint (`IngestData`) — validates partner signatures against `IncomingModelSignaturePatterns`, then writes to `IncomingRawData` and `IncomingRawDataPayload`.
- The **Beat scheduler** — two scheduled tasks that poll `IncomingRawData` (PENDING) and `IncomingClassifiedData` (PENDING), emitting `ingest_id` tokens onto the worker queue.
- The **Worker** task handlers — two async handlers that drive classification/enrichment (stage 1) and template transformation + Changerequest dispatch (stage 2).

No machine-readable OpenAPI spec was present in the structural files. See `entity-openg2p-registry-gen2-apis` for the HTTP surface layer that exposes the ingest endpoint.

## Data model

The pipeline owns a staged set of tables that track data through each processing phase:

- **`IncomingModelSignaturePatterns`** — registry of known partners and their payload signatures; used at API ingest to authenticate and identify the sender and data model.
- **`IncomingRawData`** — header record per ingest event; carries lifecycle state (PENDING → PROCESSED) and is the unit of work consumed by Beat Service 1.
- **`IncomingRawDataPayload`** — raw payload body attached to `IncomingRawData`; kept separate to allow large blobs without polluting the header table.
- **`IncomingModelSemanticPatterns`** — per data_model rules for determining `register_id` and `operation_id` from the raw payload; the classification config.
- **`IncomingPayloadEnricher`** — optional enrichment config keyed on `(data_model_id, register_id, operation_id)`; when present, transforms the raw payload before classification.
- **`IncomingEnrichedDataPayload`** — result of enrichment; parallel to `IncomingRawDataPayload` but post-enrichment.
- **`IncomingClassifiedData`** — output of stage-1 worker; carries its own PENDING state consumed by Beat Service 2.
- **`IncomingTemplate`** — template per `(data_model, register, operation)` that maps classified data to OpenG2P schema format; consumed by stage-2 worker.

The key design is a **double-queue**: raw receipt and classification are decoupled from template transformation and downstream dispatch. This allows each stage to fail and retry independently.

## Rationale

The two-stage async pipeline (classify/enrich → transform/dispatch) isolates the concerns of "understanding what arrived" from "writing it into OpenG2P". This matters because:
- Signature validation and semantic classification are partner-specific and may require config lookup; keeping them in stage 1 avoids blocking the ingest API.
- The enrichment step (`IncomingPayloadEnricher`) is optional and per-(data_model, register, operation) — the architecture accommodates partners whose payloads need augmentation before they can be mapped to OpenG2P schema, without forcing all partners through an enrichment step.
- Template-based transformation (stage 2) allows new partner/data-model mappings to be added via configuration (`IncomingTemplate`) rather than code changes.

Sources do not explicitly state these rationale points; they are inferred from the structure. `confidence: medium`.

## State and lifecycle

Two independent state machines:

**`IncomingRawData`**
```
PENDING  →  (Beat Service 1 emits ingest_id)  →  Worker stage 1 processes
         →  PROCESSED  (set after IncomingClassifiedData is written)
```

**`IncomingClassifiedData`**
```
PENDING  →  (Beat Service 2 emits ingest_id)  →  Worker stage 2 processes
         →  (state after stage-2 dispatch not described in source)
```

Stage-2 completion state is not documented in the available structural files; an admin should verify whether a terminal state (PROCESSED, FAILED, etc.) exists.

## Dependencies

**Internal (OpenG2P)**
- Changerequest Controller Service — stage-2 worker dispatches transformed records here for persistence into OpenG2P; consumed downstream, not a library dependency.
- `entity-openg2p-registry-gen2-apis` — HTTP layer that exposes the Partner ingest endpoint on top of core's models.
- `entity-openg2p-registry-gen2-celery` — Beat + Worker runtime that executes core's scheduled tasks and async handlers.

**External**
- A message queue / broker (implied by "Emit ingest_id into Worker" and the Celery worker pattern; likely Redis or RabbitMQ, not confirmed in available sources).
- A relational database (all staging tables above).

## Cross-layer flows

- Partner ingest flow (no dedicated flow page yet): Partner API → `IncomingRawData` write → Beat Service 1 → Worker stage 1 (classify/enrich → `IncomingClassifiedData`) → Beat Service 2 → Worker stage 2 (template transform → Changerequest Controller Service).

## Deployment shape

Three logical services share this codebase:
1. **Partner API** — HTTP service accepting partner payload submissions.
2. **Beat** — Celery beat scheduler; two periodic tasks polling PENDING queues.
3. **Worker** — Celery worker; two task handlers for the two pipeline stages.

No Dockerfile, helm chart, or docker-compose was present in the ingested structural files. See `entity-openg2p-registry-gen2-celery` for the deployment artefacts for the async components.

## Where to read deeper

- `raw/repos/openg2p-registry-gen2-core/README.md` — pipeline architecture overview; the primary source for this page.
- `entity-openg2p-registry-gen2-apis` — HTTP ingest surface (Partner API layer).
- `entity-openg2p-registry-gen2-celery` — Beat + Worker runtime and deployment shape.
