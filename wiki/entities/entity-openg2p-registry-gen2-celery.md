---
title: OpenG2P Registry Gen2 Celery
type: entity
slug: entity-openg2p-registry-gen2-celery
commit_sha: 23b159e7616d2207e976d8f79a40eac55ecdaed3
sources:
  - raw/repos/openg2p-registry-gen2-celery/README.md
  - raw/repos/openg2p-registry-gen2-celery/LICENSE
related:
  - entity-openg2p-registry-gen2-apis
tags:
  - registry
  - celery
  - async
  - background-jobs
  - python
created: 2026-05-05
updated: 2026-05-05
confidence: low
---

## Purpose

`openg2p-registry-gen2-celery` is the background-processing counterpart to the Registry Gen2 API layer. It hosts the Celery Beat scheduler and Celery Workers that execute asynchronous and periodic tasks on behalf of the registry module — offloading long-running or time-triggered operations (bulk imports, sync jobs, scheduled data cleanup, notifications) from the synchronous HTTP request cycle. By living in a separate repository it can be scaled, deployed, and versioned independently of the API tier.

## Public surface

No HTTP surface. This component registers Celery tasks that are invoked either by the Beat scheduler (periodic triggers) or by other services via the broker. The concrete task catalogue is not derivable from the provided source files; it would be visible in task modules under the Python package.

## Data model

No data model is directly owned by this component. Celery relies on an external result backend (typically Redis or a relational database) for task state persistence. Any domain data written by tasks belongs to the registry data model owned by the API layer.

## Rationale

Separating Celery Beat and Workers into a dedicated repository is a standard pattern for independent horizontal scaling — worker pods can be scaled separately from API pods based on queue depth, without redeploying the API tier. It also keeps deployment concerns (worker concurrency, Beat schedule, broker connection) isolated from HTTP-layer configuration. Sources are silent on the explicit design decision; this inference is from the repository split pattern alone.

## State and lifecycle

Celery standard task lifecycle applies: `PENDING → STARTED → SUCCESS / FAILURE / RETRY`. Whether registry-specific lifecycle states are encoded in task results or callbacks is not visible from the available sources.

## Dependencies

- **Internal**: openg2p-registry-gen2 (provides the domain models and task definitions this component executes)
- **External**: Message broker (Redis or RabbitMQ — standard Celery requirement); result backend (Redis or database); Celery library (Python)

Specific broker and backend configuration are not visible in the provided sources.

## Cross-layer flows

No flow pages exist yet. This component would participate in flows involving scheduled registry data synchronisation, bulk beneficiary import/export, and any other async registry operations dispatched from the API layer.

## Deployment shape

Two process roles: `celery beat` (singleton scheduler emitting periodic tasks onto the broker queue) and `celery worker` (one or more replicas consuming and executing tasks). No Dockerfile or helm chart was present in the extracted source files to characterise the production deployment topology further.

## Where to read deeper

- `raw/repos/openg2p-registry-gen2-celery/README.md` — project description (sparse)
- Task modules and `celery.py` / `tasks.py` within the Python package (not extracted) would be the most informative source for the concrete task catalogue and scheduling configuration.
