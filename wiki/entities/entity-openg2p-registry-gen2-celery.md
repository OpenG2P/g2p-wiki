---
title: OpenG2P Registry Gen2 Celery Workers
type: entity
slug: entity-openg2p-registry-gen2-celery
commit_sha: 23b159e7616d2207e976d8f79a40eac55ecdaed3
sources:
  - raw/repos/openg2p-registry-gen2-celery/README.md
related: []
tags: [registry, celery, async, workers, background-jobs]
created: 2026-05-01
updated: 2026-05-01
confidence: low
---

## Purpose

`openg2p-registry-gen2-celery` provides the Celery Beat scheduler and Celery worker processes for the OpenG2P Registry (Generation 2) module. It is a dedicated async task execution layer that offloads background and periodic jobs — such as data synchronisation, batch processing, or scheduled registry operations — away from the synchronous Registry API service. The repository is licensed under the Mozilla Public License 2.0.

## Public surface

No HTTP endpoints, CLI commands, or published events are visible in the available structural files. Celery workers and Beat schedulers conventionally expose task queues consumed from a message broker (typically Redis or RabbitMQ) and are not directly addressable over HTTP. No task signatures were present in the ingested files.

## Data model

No migration files or schema definitions were present in the ingested structural files. As a Celery worker component, this repository is not expected to own a primary data model; it reads from and writes to the Registry module's database indirectly via shared models.

## Dependencies

- **Internal**: OpenG2P Registry Gen2 module (the primary Django/Odoo application whose tasks this service executes).
- **External**: A message broker (Redis or RabbitMQ — standard Celery requirement); the Registry module's database (PostgreSQL, shared with the main Registry service). Specific broker configuration is not visible in the ingested files.

## Deployment shape

No Dockerfile, helm chart, or docker-compose file was present in the ingested structural files. As a Celery component, the expected deployment shape is one or more worker containers and one Beat scheduler container, all sharing the broker and database configuration with the Registry Gen2 API service. Config surface is not quantifiable from available sources.

## Where to read deeper

- `raw/repos/openg2p-registry-gen2-celery/README.md` — the only structural file ingested; contains name and one-line description only.
