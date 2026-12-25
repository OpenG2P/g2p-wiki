---
title: 'G2P Bridge: Developer Install on Linux'
type: source
slug: >-
  source-gitbook-g2p-bridge-development-developer-install-installing-openg2p-bridge-on-linux
sources:
  - >-
    gitbook/g2p-bridge/development/developer-install/installing-openg2p-bridge-on-linux.md
related: []
tags:
  - g2p-bridge
  - developer-install
  - linux
  - celery
  - postgresql
  - redis
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 73ae639f98d66de53f0d2dfdee592255e27f7a07e3f8216e9e9b39a796b9bad9
source_urls:
  - https://docs.openg2p.org/products/g2p-bridge/development/developer-install/installing-openg2p-bridge-on-linux
---
## Origin

GitBook page at `gitbook/g2p-bridge/development/developer-install/installing-openg2p-bridge-on-linux.md`, part of the G2P Bridge developer documentation.

## Summary

This guide describes how to install and run G2P Bridge on a Linux developer machine. The bridge runs as three separate processes — a FastAPI/Gunicorn HTTP server (Bridge API), a Celery Beat scheduler (Bridge Celery Beat), and a Celery Worker — each in its own Python virtual environment. PostgreSQL is the required database engine and Redis serves as both the Celery broker and backend. G2P Bridge Python packages are no longer published to PyPI and must be installed as editable local installs from the cloned monorepo; only the external `openg2p-fastapi-common` and `openg2p-fastapi-auth` libraries are fetched from PyPI.

## Key claims

- Prerequisites are Python 3, Git, PostgreSQL, Redis, and Celery.
- The G2P Bridge monorepo is cloned from `https://github.com/OpenG2P/g2p-bridge`; module folders live under `core/`, `extensions/`, and `example-bank/` (the `openg2p-g2p-bridge-` package prefix was dropped).
- G2P Bridge Python packages are **no longer published to PyPI** — they must be installed as editable (`-e`) local installs from the cloned repo.
- Only `openg2p-fastapi-common` and `openg2p-fastapi-auth` come from PyPI.
- Bridge API lives at `core/partner-api`, runs via Gunicorn with UvicornWorker on port 8000, and requires a `python3 main.py migrate` step before first start.
- Bridge Celery Beat lives at `core/celery-beat-producers` and depends on `core/models` and `extensions/bank-connectors` (editable installs); it runs with `celery -A main.celery_app worker --beat`.
- Bridge Celery Worker lives at `core/celery-workers`, also depends on `core/models` and `extensions/bank-connectors`; it runs consuming the `g2p_bridge_celery_worker_tasks` queue.
- Celery Beat env configures a SPAR Mapper resolve URL (`G2P_BRIDGE_CELERY_BEAT_MAPPER_RESOLVE_API_URL`) and polling frequencies (mapper resolve, funds available, funds blocked, funds disbursement, MT940 processor) each defaulting to 60 seconds.
- Celery Workers env configures FA deconstruct regex strategies for bank account, mobile wallet, and email wallet financial address types, and bank-specific funds check/block/disbursement URLs pointing at `127.0.0.1:8003` (example bank).
- Redis is started via `sudo systemctl start redis` and used at `redis://127.0.0.1:6379/0` for both broker and backend.

## Terminology introduced

- **Bridge API** — the HTTP server component of G2P Bridge, served by Gunicorn + Uvicorn.
- **Bridge Celery Beat** — the periodic-task scheduler that triggers disbursement pipeline steps at configured frequencies.
- **Bridge Celery Worker** — the async task executor that processes disbursement tasks from the Redis queue.
- **FA deconstruct strategy** — a regex pattern used by the Celery Worker to parse financial address strings into typed fields (account number, branch code, bank code, mobile number, etc.).
- **MT940 processor** — a scheduled task (frequency configurable) for processing MT940 bank statement files.
- **example-bank** — a stub bank implementation bundled in the monorepo at `example-bank/`, used for local development; its endpoints are referenced in the Celery Worker env.

## Cross-references

- SPAR Mapper (resolve API at `http://spar-mapper-api/sync/resolve` referenced in Celery Beat config)
- `openg2p-fastapi-common` and `openg2p-fastapi-auth` (external OpenG2P PyPI libraries)
- G2P Bridge monorepo (`github.com/OpenG2P/g2p-bridge`)
- Example Bank component (stub bank at `example-bank/` in the monorepo)

## Notes for synthesis

- The note that packages are "no longer published to PyPI" implies a prior state where they were; synthesis should flag this as a repo-structure migration if other sources reference PyPI installs.
- The guide is Linux-specific (Ubuntu/Debian `apt`); separate guides may exist for other OSes.
- The `G2P_BRIDGE_CELERY_BEAT_PROCESS_FUTURE_DISBURSEMENT_SCHEDULES=true` env var in Celery Beat suggests a feature flag controlling whether future-dated disbursement schedules are processed — worth surfacing in entity/concept pages covering the disbursement lifecycle.
- Bank-specific URL env vars (`*_EXAMPLE_BANK`) suggest a pluggable bank-connector pattern where each bank gets its own set of funds-check/block/disbursement URLs; the `extensions/bank-connectors` package likely defines the connector interface.

## Links in the source

- [OpenG2P/g2p-bridge](https://github.com/OpenG2P/g2p-bridge)
