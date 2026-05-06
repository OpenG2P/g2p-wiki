---
title: OpenG2P Registry Gen2 Celery
type: entity
slug: entity-openg2p-registry-gen2-celery
commit_sha: 23b159e7616d2207e976d8f79a40eac55ecdaed3
sources:
  - raw/repos/openg2p-registry-gen2-celery/README.md
related: []
tags:
  - registry
  - celery
  - async
  - background-tasks
  - python
created: 2026-05-05T00:00:00.000Z
updated: 2026-05-05T00:00:00.000Z
confidence: needs-review
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-celery/blob/23b159e7616d2207e976d8f79a40eac55ecdaed3/README.md
---
## Purpose

`openg2p-registry-gen2-celery` provides the asynchronous background task infrastructure for the OpenG2P Registry (generation 2). It packages Celery Beat (the periodic scheduler) and Celery Workers that offload long-running or scheduled operations away from the synchronous Registry API. By extracting these into a dedicated repository, the registry's HTTP layer stays responsive while heavy jobs — such as bulk data processing, scheduled report generation, or deferred enrichment — run independently and can be scaled or restarted without touching the API service.

## Public surface

This component has no HTTP API surface. It consumes tasks from a message broker (Celery's standard model) and exposes its capabilities through registered task signatures rather than endpoints. The specific task names, queues, and schedules are not captured in the available source files.

## Data model

No migration or schema files were present in the extracted source. This service is expected to read from and write to the Registry's own data store rather than own a separate schema, but the exact tables and lifecycle fields it touches are not derivable from the available source.

## Rationale

Separating Celery workers into their own repository allows the async processing layer to be deployed, scaled, and versioned independently of the Registry API. This is a common pattern when background job load is variable or when jobs need different resource profiles (CPU, memory, concurrency) from the web tier. Source is otherwise silent on specific trade-offs; this section needs review by someone with access to the architectural decision record.

## State and lifecycle

Celery tasks inherently carry execution state (`PENDING → STARTED → SUCCESS / FAILURE / RETRY`). Whether the registry domain surfaces additional lifecycle states through these tasks (e.g., a record moving from `PROCESSING` to `PROCESSED`) is not determinable from the available source.

## Dependencies

**Internal:**
- OpenG2P Registry Gen2 — the primary data owner; this service operates against its store and task definitions.

**External:**
- Celery — distributed task queue framework (Python).
- A message broker — Redis or RabbitMQ (standard Celery transports); specific choice not confirmed in available source.
- PostgreSQL or the Registry's configured database — for reading/writing registry records during task execution.

## Cross-layer flows

- Registry background processing (bulk ingest jobs, scheduled enrichment, deferred computation) — no flow page exists yet.

## Deployment shape

Runs as two process types: a **Celery Beat** process (periodic scheduler, one instance) and one or more **Celery Worker** processes (task executors, horizontally scalable). Both require access to the message broker and the registry database. No Dockerfile, Helm chart, or docker-compose file was present in the extracted source to confirm the exact deployment topology.

## Where to read deeper

- `raw/repos/openg2p-registry-gen2-celery/README.md` — the only available source; one-line description only.
- The Registry Gen2 repository's task definitions and Celery configuration would be the authoritative source for task signatures, queue routing, and schedules — not yet ingested.
