---
title: Registry Celery Workers — Developer Install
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
  - async
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 66e80960001002edbcda420e2b4d1be160ee37065a6971dbd7d211e4a1c54779
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/developer-install/celery-workers
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/developer-install/celery-workers.md`, part of the OpenG2P Registry developer installation documentation.

## Summary

This source describes how developers can set up and run OpenG2P Registry Celery Workers on a local Linux machine. The workers consume tasks enqueued by Celery Beat Producers, using Redis as both the broker and result backend, and PostgreSQL as the database. The install guide covers system dependencies, PostgreSQL and Redis configuration, cloning the registry-platform repository, installing Python packages into a virtual environment, and configuring the worker via a `.env` file. Workers are launched with the `celery worker` command targeting the `celery_jobs_worker_queue` queue.

## Key claims

- Celery Workers execute tasks enqueued by Celery Beat Producers — the two components are separated and the source covers only the worker side.
- Redis serves as both the Celery broker and result backend (`REGISTRY_CELERY_WORKERS_CELERY_BROKER_URL` and `REGISTRY_CELERY_WORKERS_CELERY_BACKEND_URL` both point to Redis).
- The worker targets a named queue: `celery_jobs_worker_queue`.
- The Celery worker code lives at `registry-platform/celery/openg2p-registry-celery-workers` within the `registry-platform` monorepo.
- Key Python packages required: `openg2p-fastapi-common`, `openg2p-fastapi-auth`, `openg2p-registry-extensions`, `openg2p-registry-celery-workers`, plus `celery`, `redis`, `psycopg2`, `asyncpg`, and several support libraries.
- `REGISTRY_CELERY_WORKERS_BATCH_SIZE` defaults to 2000 and `REGISTRY_CELERY_WORKERS_WORKER_MAX_ATTEMPTS` defaults to 5.
- A Functional-ID generation service URL must be configured (`REGISTRY_CELERY_WORKERS_FUNCTIONAL_ID_GENERATION_URL`), pointing to a local or dev instance that issues functional IDs to registrants.
- Workers are started via: `celery -A main.celery_app worker -Q celery_jobs_worker_queue --loglevel=info`.

## Terminology introduced

- **Celery Workers** — the consumer side of the Registry's async task pipeline; pick up and execute jobs from the queue.
- **Celery Beat Producers** — the producer side that enqueues tasks; covered separately from this document.
- `celery_jobs_worker_queue` — the named Celery queue the Registry workers consume from.
- **Functional-ID generation service** — an external service (called at `/v1/idgenerator/{id_type}/id`) that assigns functional IDs to registry records during async processing.

## Cross-references

- OpenG2P Registry platform (`registry-platform` monorepo, `develop` branch)
- Celery Beat Producers (companion component not detailed in this source)
- Redis (broker and backend)
- PostgreSQL (registry database)
- `openg2p-fastapi-common`, `openg2p-fastapi-auth`, `openg2p-registry-extensions` (shared OpenG2P Python libraries)
- Functional-ID generation service (separate OpenG2P service)

## Notes for synthesis

- This document covers only local developer setup — it does not address production deployment, scaling worker concurrency, or Helm-based deployment.
- The Celery Beat Producers are referenced but not documented here; a companion install page likely exists and should be linked when synthesising the async task architecture.
- The Functional-ID generation service is treated as an external dependency with no further explanation of how to run it locally; this is a potential gap for developers following the guide end-to-end.
- The git clone URL in step 5 points to a directory path rather than a repository root (`/tree/develop/celery`), which is unusual and may be a documentation error — the actual repo root is likely `https://github.com/OpenG2P/registry-platform`.
