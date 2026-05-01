---
title: OpenG2P Registry Gen 2 Core
type: entity
slug: entity-openg2p-registry-gen2-core
commit_sha: 825743f3e915676030502ecfd7082f0f34ca83f6
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
related: []
tags:
  - registry
  - ingestion
  - gen2
  - python
  - pipeline
created: 2026-05-01
updated: 2026-05-01
confidence: low
---

## Purpose

openg2p-registry-gen2-core is the second-generation registry ingestion engine for OpenG2P. It accepts structured data from external partners via an HTTP API, validates partner signatures, classifies and optionally enriches the incoming payload, then transforms it using a per-register template before forwarding it to the Changerequest Controller Service for persistence into the OpenG2P data store. The component is designed as a multi-stage asynchronous pipeline: an API tier receives data, a Beat scheduler drives two background stages, and a Worker processes each stage.

## Public surface

The README names one HTTP endpoint category without providing full path signatures:

- **IngestData** — POST endpoint (path unspecified) that accepts an incoming payload from a partner. Iterates `IncomingModelSignaturePatterns` to identify the partner and data model, validates the signature, and writes to `IncomingRawData` / `IncomingRawDataPayload`.

No OpenAPI specification file was present in the ingested sources; paths, methods, and request/response schemas are not determinable from available inputs.

## Data model

Tables inferred from the pipeline description in the README. No migration files were present; no canonical schema file can be cited.

| Table | Role |
|---|---|
| `IncomingModelSignaturePatterns` | Maps data-model identifiers to partner signature verification rules |
| `IncomingRawData` | Header record for each ingest event; carries lifecycle status (PENDING → PROCESSED) |
| `IncomingRawDataPayload` | Raw payload body associated with an `IncomingRawData` record |
| `IncomingModelSemanticPatterns` | Maps data-model IDs to `register_id` and `operation_id` values |
| `IncomingPayloadEnricher` | Optional enrichment configuration keyed on `(data_model_id, register_id, operation_id)` |
| `IncomingEnrichedDataPayload` | Enriched payload produced when a matching enricher is found |
| `IncomingClassifiedData` | Classified record after Stage 1 processing; carries its own PENDING status for Stage 2 |
| `IncomingTemplate` | Template definitions keyed on `(data_model, register, operation)` for output transformation |

## Dependencies

**Internal (OpenG2P)**
- Changerequest Controller Service — Stage 2 Worker calls this service to persist the transformed payload into OpenG2P.

**External**
- A task queue / message broker (implied by Worker/Beat architecture; likely Celery + Redis or RabbitMQ — not confirmed by available sources).
- A relational database (implied by table-based data model — specific engine not stated in the README).

## Deployment shape

No Dockerfile, helm chart, or docker-compose file was present in the ingested sources. The pipeline description implies at minimum three process types:

- **API server** — serves the IngestData endpoint.
- **Beat scheduler** — two sub-services polling `IncomingRawData` (PENDING) and `IncomingClassifiedData` (PENDING) and emitting task IDs to the Worker.
- **Worker** — two logical sub-workers consuming task IDs and executing Stage 1 (classify/enrich) and Stage 2 (template transform + Changerequest call) respectively.

Exact container count, config surface, and infrastructure requirements cannot be determined from the available sources.

## Where to read deeper

- `raw/repos/openg2p-registry-gen2-core/README.md` — sole available source; describes the full pipeline architecture at a conceptual level.
