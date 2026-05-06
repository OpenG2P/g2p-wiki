---
title: OpenG2P Registry Gen2 Core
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
  - partner-api
  - python
created: 2026-05-05T00:00:00.000Z
updated: 2026-05-05T00:00:00.000Z
confidence: low
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-core/blob/825743f3e915676030502ecfd7082f0f34ca83f6/README.md
---
## Purpose

`openg2p-registry-gen2-core` is the second-generation ingestion engine for the OpenG2P registry. It receives raw beneficiary data from partner systems, classifies and enriches it against configured semantic patterns, and ultimately persists it into the OpenG2P registry through the Changerequest Controller. The repository defines the shared pipeline stages — raw intake, classification, enrichment, and template-driven transformation — that are used across all Gen2 registry deployments.

## Public surface

The repository exposes a **Partner API** with at minimum one ingest endpoint (`IngestData`) that accepts partner payloads. The endpoint iterates `IncomingModelSignaturePatterns` to identify the partner and data model, validates a signature, and writes into `IncomingRawData` / `IncomingRawDataPayload`. No OpenAPI spec file was present in the ingested structural files; the full endpoint list cannot be confirmed from available sources.

## Data model

The pipeline owns several staging tables that form a sequential processing chain:

- **IncomingRawData / IncomingRawDataPayload** — raw partner payload at point of receipt; carries `PENDING → PROCESSED` lifecycle.
- **IncomingClassifiedData** — output of the classification worker; records the resolved `register_id` and `operation_id` for a given ingest.
- **IncomingEnrichedDataPayload** — enriched payload produced when an `IncomingPayloadEnricher` record exists for the `(data_model_id, register_id, operation_id)` triple; falls back to the raw payload when no enricher is configured.
- **IncomingPayloadEnricher** — configuration table mapping a `(data_model, register, operation)` triple to an enrichment rule; its presence gates whether enrichment runs.
- **IncomingModelSignaturePatterns** — lookup table used at ingest time to decode which partner and model a payload belongs to.
- **IncomingModelSemanticPatterns** — lookup table used during classification to resolve a data model into its canonical `register_id` and `operation_id`.
- **IncomingTemplate** — per `(data_model, register, operation)` template that drives the transformation of an enriched payload into OpenG2P schema format before handing off to the Changerequest Controller.

Migration files were not present in the ingested structural files; point at the repository's `migrations/` directory for column-level detail.

## Rationale

The Gen2 design separates raw intake from classification and enrichment into distinct asynchronous stages connected by a beat-scheduler and a worker pool. This decoupling allows the Partner API to remain thin and low-latency (write-and-forget into `IncomingRawData`) while heavy work — signature validation already done at ingest, semantic resolution, enrichment lookups, and template processing — runs asynchronously. The two-worker split (Beat Service 1 picks PENDING raw records → emits to worker; Beat Service 2 picks PENDING classified records → emits to worker) means the pipeline can independently scale or throttle each stage. The template-driven final transformation step avoids hard-coding OpenG2P schema logic in the partner-specific path, enabling new data models and operations to be configured without code changes. Sources are silent on why Gen2 was introduced over Gen1 — `confidence: low` until that rationale is confirmed.

## State and lifecycle

Two independent state machines run in sequence:

**Raw ingestion state** (`IncomingRawData.status`):
`PENDING` → *(Beat Service 1 picks up)* → worker classifies and enriches → `PROCESSED`

**Classification state** (`IncomingClassifiedData.status`):
`PENDING` → *(Beat Service 2 picks up)* → worker transforms via template and calls Changerequest Controller → (terminal state not named in source; implied complete/failed)

A record stays `PENDING` in each table until the corresponding beat service emits it to the worker queue. The two stages are gated — Stage 2 cannot begin until Stage 1 has written `IncomingClassifiedData`.

## Dependencies

**Internal (OpenG2P):**
- Changerequest Controller — receives the final transformed payload; called at the end of Stage 2 to persist data into OpenG2P. Identity of the specific service not confirmed from available sources.

**External:**
- A task queue / message broker (implied by the beat + worker pattern; likely Celery + Redis or RabbitMQ — not confirmed from available sources).
- A relational database for all staging tables.

## Cross-layer flows

- [[flow-partner-ingest]] — Partner ingest flow: partner POST → Partner API → raw staging → classification worker → enrichment → template transform → Changerequest Controller.

## Deployment shape

The repository implies at least three runtime processes: the Partner API (web process), Beat Service (scheduler, two logical services), and Worker Service. A shared database backs all staging tables. Helm chart, Dockerfile, and compose files were not present in the ingested structural files — point at the repository root for deployment artefacts.

## Where to read deeper

- `raw/repos/openg2p-registry-gen2-core/README.md` — pipeline architecture narrative; the only confirmed source for this page.
- `raw/repos/openg2p-registry-gen2-core/migrations/` — staging table schemas (not confirmed present; check the repo).
- `raw/repos/openg2p-registry-gen2-core/` — Dockerfile, helm chart, and pyproject.toml for runtime and dependency detail.
