---
title: Celery Beat Producers — Developer Install (Registry Gen2)
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-developer-install-celery-beat-producers
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/developer-install/celery-beat-producers.md
related:
  - entity-openg2p-deployment
tags:
  - registry
  - celery
  - developer-install
  - async
  - background-jobs
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 8e25c1fdfc0f9d92ed09b6d068fcc3786a52ed9cbebcdc1a8b7bf08a17ebe284
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/developer-install/celery-beat-producers
---
## Origin

GitBook developer documentation page at `gitbook/products/registry/registry/developer-zone/developer-install/celery-beat-producers.md`, covering local setup of the OpenG2P Registry Celery Beat Producers component.

## Summary

This page is a step-by-step developer installation guide for the `openg2p-registry-gen2-celery` repository's beat-producer component. Celery Beat Producers schedule periodic registry jobs and enqueue them onto a Celery worker queue, using PostgreSQL as the database and Redis as both the broker and result backend. The guide covers system setup, dependency installation, virtual environment creation, Python package installation, and `.env` configuration. Configuration exposes a default beat frequency (in seconds) plus per-pipeline frequency overrides for eleven distinct pipeline types. The component is started via `celery -A main.celery_app worker --beat`.

## Key claims

- Beat Producers are housed in the `openg2p-registry-gen2-celery` repository, under the `openg2p-registry-celery-beat-producers` subdirectory.
- PostgreSQL is the database engine; the connection is configured via `REGISTRY_CELERY_BEAT_DB_*` env vars.
- Redis serves as both the Celery broker and result backend (`REGISTRY_CELERY_BEAT_CELERY_BROKER_URL` / `REGISTRY_CELERY_BEAT_CELERY_BACKEND_URL`).
- Tasks are dispatched to a named worker queue controlled by `REGISTRY_CELERY_BEAT_WORKER_QUEUE` (default shown: `registry_worker_queue`).
- Batch processing is governed by `REGISTRY_CELERY_BEAT_BATCH_SIZE` (default 2000) and `REGISTRY_CELERY_BEAT_NO_OF_TASKS_TO_PROCESS` (default 4).
- `REGISTRY_CELERY_BEAT_DEFAULT_BEAT_PRODUCER_FREQUENCY` (default 20 seconds) is the fallback for any pipeline that does not have its own frequency set.
- Eleven named per-pipeline beat frequencies are configurable: data-transformation, ingest-data, ingest-data-classification, outgest-data-publish, outgest-topic-register, deduplication, intake-form-register-ingest, functional-id-allocation, functional-id-updation, score-compute, and completion-score.
- The beat and worker roles are co-located in a single process: `celery -A main.celery_app worker --beat`.

## Terminology introduced

- **Celery Beat Producers** — the scheduler process that generates periodic tasks and pushes them onto the Celery worker queue for the Registry Gen2 pipeline.
- **`registry_worker_queue`** — the named Celery queue that beat-produced tasks are dispatched to.
- **Beat producer frequency** — the polling interval (in seconds) at which a given pipeline's beat producer fires.
- **`REGISTRY_CELERY_BEAT_BATCH_SIZE`** — number of records processed per task batch.
- **`REGISTRY_CELERY_BEAT_NO_OF_TASKS_TO_PROCESS`** — maximum number of tasks processed concurrently per beat tick.

## Cross-references

- OpenG2P Registry Gen2 Celery repository (`openg2p-registry-gen2-celery`)
- OpenG2P Registry Extensions Python package (`openg2p-registry-extensions`)
- OpenG2P FastAPI Common and FastAPI Auth packages (shared OpenG2P Python libraries)
- Redis (external broker/backend)
- PostgreSQL (external database)

## Notes for synthesis

- The eleven pipeline names exposed as env vars give a clear inventory of the async pipelines the Registry Gen2 stack supports (ingest, outgest, deduplication, intake-form, functional-ID, scoring). This list is useful for entity and flow page synthesis.
- The beat and worker processes are merged into a single command; it is unclear from this source whether production deployments separate them — worth flagging for the deployment entity page.
- No mention of Flower or other monitoring tooling; the only verification signal is terminal log output.
