---
title: Celery Beat Producers — Developer Install
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-developer-install-celery-beat-producers
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/developer-install/celery-beat-producers.md
related: []
tags:
  - registry
  - celery
  - developer-install
  - async
  - background-jobs
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: bbf52cbf0d0baedfc8417b7815fef482499cf4f827739e413f5b21f1f9bf397f
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/developer-install/celery-beat-producers
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/developer-install/celery-beat-producers.md`, part of the OpenG2P Registry developer installation series.

## Summary

This source documents how to install and run the OpenG2P Registry Celery Beat Producers on a local Linux development machine. Celery Beat Producers are a scheduled task component that periodically enqueues registry pipeline jobs onto a Celery worker queue. The setup requires Python 3, PostgreSQL (as the database backend), and Redis (as the Celery broker and result backend). Configuration is entirely environment-variable driven via a `.env` file, with a default beat frequency and per-pipeline frequency overrides. The component is launched as a Celery worker with the `--beat` flag, causing it to both schedule and dispatch tasks simultaneously.

## Key claims

- The Celery Beat Producers schedule periodic registry jobs and enqueue them onto the `registry_worker_queue` Celery queue.
- Redis serves as both the Celery broker (`REGISTRY_CELERY_BEAT_CELERY_BROKER_URL`) and result backend (`REGISTRY_CELERY_BEAT_CELERY_BACKEND_URL`).
- PostgreSQL is the database engine for the beat producer component, configured via `REGISTRY_CELERY_BEAT_DB_*` environment variables.
- The component is sourced from the `openg2p-registry-celery-beat-producers` Python package, cloned from `github.com/OpenG2P/registry-platform` under the `celery/` subdirectory.
- A global default beat frequency (`REGISTRY_CELERY_BEAT_DEFAULT_BEAT_PRODUCER_FREQUENCY`, default 20 seconds) applies to all pipelines; individual pipelines can override this with their own `*_BEAT_PRODUCER_FREQUENCY` variable.
- Eleven named pipeline beat frequencies are configurable: data transformation, ingest data, ingest data classification, outgest data publish, outgest topic register, deduplication, intake form register ingest, functional ID allocation, functional ID updation, score compute, and completion score.
- Batch size (`REGISTRY_CELERY_BEAT_BATCH_SIZE=2000`) and task concurrency (`REGISTRY_CELERY_BEAT_NO_OF_TASKS_TO_PROCESS=4`) are configurable.
- The process is launched with `celery -A main.celery_app worker --beat --loglevel=info`, combining worker and beat scheduler in one process.
- Python dependencies include `openg2p-fastapi-common`, `openg2p-fastapi-auth`, `openg2p-registry-extensions`, and `openg2p-registry-celery-beat-producers` alongside `celery`, `redis`, and `psycopg2`.

## Terminology introduced

- **Celery Beat Producers** — the OpenG2P-specific scheduled task component that produces (enqueues) periodic registry pipeline jobs onto the Celery worker queue.
- **registry_worker_queue** — the named Celery queue that beat-produced tasks are dispatched onto for worker consumption.
- **Beat producer frequency** — the interval (in seconds) at which a given pipeline's beat producer wakes up and enqueues new tasks; configurable globally and per pipeline.

## Cross-references

- OpenG2P Registry platform (`registry-platform` repository, `celery/` subdirectory)
- Celery worker queue (consumer side, not documented in this source)
- Redis (broker and result backend)
- PostgreSQL (registry database)
- `openg2p-fastapi-common`, `openg2p-fastapi-auth`, `openg2p-registry-extensions` (shared OpenG2P Python libraries)

## Notes for synthesis

- This source covers only the beat producer (scheduler/enqueuer) side; the Celery worker (consumer) side is not documented here and warrants a separate source or entity page.
- The eleven pipeline names surfaced in the env vars (deduplication, functional ID allocation/updation, score compute, completion score, etc.) are significant signals for the registry's async processing architecture and should inform any entity page on registry pipelines.
- The `.env` example shows that per-pipeline frequencies are optional — unset variables fall back to the default, which is a meaningful operational detail for operators tuning throughput.
- The `git clone` URL points to a subdirectory path (`/tree/develop/celery`), not a standalone repo; this may cause confusion for developers using standard `git clone`.
