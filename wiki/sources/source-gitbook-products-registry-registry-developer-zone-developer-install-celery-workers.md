---
title: Celery Workers — Developer Install (Registry Gen2)
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-developer-install-celery-workers
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/developer-install/celery-workers.md
related: []
tags:
  - registry
  - celery
  - developer-install
  - workers
  - redis
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 2a92596b8125a0912a6219e608d8017dcaff8f0db61e7f8de9a4e38961d08d1c
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/developer-install/celery-workers
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/developer-install/celery-workers.md` — developer guide for running OpenG2P Registry Gen2 Celery Workers locally.

## Summary

This source is a step-by-step developer install guide for the `openg2p-registry-gen2-celery` Celery Workers component. The workers consume tasks enqueued by Celery Beat Producers and require PostgreSQL (as the database engine) and Redis (as the Celery broker and result backend). Installation involves cloning the repository, creating a Python virtual environment, installing a set of OpenG2P and Celery Python packages, and configuring a `.env` file with database, broker, queue, and functional-ID generation service parameters. The worker process is launched targeting a specific queue (`celery_jobs_worker_queue`) and verified by observing broker connectivity and task pickup in terminal logs.

## Key claims

- The workers are part of the `openg2p-registry-gen2-celery` repository, in the `openg2p-registry-celery-workers` subdirectory.
- Redis serves as both the Celery broker (`CELERY_BROKER_URL`) and result backend (`CELERY_BACKEND_URL`).
- PostgreSQL is the database engine; the worker connects using credentials in the `.env` file under `REGISTRY_CELERY_WORKERS_DB_*` keys.
- The worker listens on the queue named `celery_jobs_worker_queue` (configured via `REGISTRY_CELERY_WORKERS_WORKER_QUEUE`).
- Batch processing size is configurable via `REGISTRY_CELERY_WORKERS_BATCH_SIZE` (default shown: 2000).
- The worker has a retry mechanism with a configurable maximum attempts count (`REGISTRY_CELERY_WORKERS_WORKER_MAX_ATTEMPTS`, default shown: 5).
- A functional-ID generation service URL is required at runtime (`REGISTRY_CELERY_WORKERS_FUNCTIONAL_ID_GENERATION_URL`), indicating the workers generate or update functional IDs as part of task processing.
- Python dependencies include `openg2p-fastapi-common`, `openg2p-fastapi-auth`, `openg2p-registry-extensions`, `openg2p-registry-celery-workers`, `celery`, `redis`, `python-jose`, `fastnanoid`, `psycopg2`, and `asyncpg`.
- The worker is started with `celery -A main.celery_app worker -Q celery_jobs_worker_queue --loglevel=info`.

## Terminology introduced

- **Celery Beat Producers** — the counterpart component that enqueues tasks; the workers consume what producers dispatch.
- **celery_jobs_worker_queue** — the specific Celery queue name this worker listens on.
- **REGISTRY_CELERY_WORKERS_BATCH_SIZE** — env var controlling how many records the worker processes per batch.
- **REGISTRY_CELERY_WORKERS_FUNCTIONAL_ID_GENERATION_URL** — env var pointing to the functional-ID generation service consumed during task execution.

## Cross-references

- `openg2p-registry-gen2-celery` repository (GitHub: `github.com/OpenG2P/openg2p-registry-gen2-celery`)
- OpenG2P Registry Gen2 core (the system whose tasks these workers execute)
- Celery Beat Producers (the enqueuing side of the same async processing pipeline)
- Functional-ID generation service (external dependency called during worker task execution)
- `openg2p-fastapi-common` and `openg2p-fastapi-auth` (shared OpenG2P Python libraries)
- `openg2p-registry-extensions` (OpenG2P registry extension package)

## Notes for synthesis

- The guide shows Redis used for both broker and backend on the same URL (`redis://127.0.0.1:6379/0`); production deployments may split these — the source does not address this.
- No mention of how many worker processes or concurrency settings are recommended for production; this is a local-dev guide only.
- The functional-ID generation service dependency (`REGISTRY_CELERY_WORKERS_FUNCTIONAL_ID_GENERATION_URL`) implies the workers are involved in assigning functional IDs to registrants — a significant domain responsibility not elaborated here.
- The `REGISTRY_CELERY_WORKERS_ID_GENERATION_UPDATION_PATH` env var is left empty in the example, suggesting ID update flows may be optional or not yet implemented.
