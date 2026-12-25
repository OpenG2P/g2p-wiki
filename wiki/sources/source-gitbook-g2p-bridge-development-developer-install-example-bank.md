---
title: G2P Bridge Example Bank Simulator — Developer Install
type: source
slug: source-gitbook-g2p-bridge-development-developer-install-example-bank
sources:
  - gitbook/g2p-bridge/development/developer-install/example-bank.md
related: []
tags:
  - g2p-bridge
  - example-bank
  - developer-install
  - celery
  - postgresql
  - redis
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: f2224b11f546833cbb5259a49112a7af1c90207df6706ee86a3ea45e96558d76
source_urls:
  - https://docs.openg2p.org/products/g2p-bridge/development/developer-install/example-bank
---
## Origin

GitBook page at `gitbook/g2p-bridge/development/developer-install/example-bank.md`, part of the G2P Bridge developer documentation.

## Summary

This source is a step-by-step installation guide for the G2P Bridge Example Bank Simulator on a Linux developer machine. The Example Bank lives under the `example-bank/` folder of the consolidated `g2p-bridge` monorepo and is not published to PyPI — all in-repo packages must be installed as editable local installs. It comprises two runnable components: a FastAPI-based API server (served via Gunicorn/Uvicorn) and a Celery beat/worker process. Both components share a PostgreSQL database and a Redis broker/backend.

## Key claims

- The Example Bank Simulator targets Linux-based machines only (guide explicitly scoped to Linux).
- The Example Bank lives in the `g2p-bridge` monorepo under `example-bank/`, not in a separate repository.
- Example Bank Python packages (`openg2p-example-bank-models`, `openg2p-example-bank-api`, `openg2p-example-bank-celery-beat-producers`) are **not published to PyPI**; they must be installed as editable installs from local source.
- External dependencies `openg2p-fastapi-common` and `openg2p-fastapi-auth` are available on PyPI.
- Required infrastructure: Python 3, Git, PostgreSQL, Redis, Celery.
- Database user `bankuser` is created with `CREATEDB`, `CREATEROLE`, `REPLICATION` privileges — notably broad for a simulator role.
- The API server runs on `127.0.0.1:8000` (single worker by default).
- The Celery component runs both a beat producer and a worker; the worker listens on the queue `g2p_bridge_celery_worker_tasks`.
- The Celery component has a config key `EXAMPLE_BANK_CELERY_MT940_STATEMENT_CALLBACK_URL` pointing to `http://openg2p-g2p-bridge-api/upload_mt940`, indicating the bank simulator pushes MT940 statements back to the G2P Bridge API.

## Terminology introduced

- **Example Bank Simulator** — a local-only bank simulator used during G2P Bridge development to stand in for a real bank system.
- **MT940** — a bank statement format; the simulator uploads MT940 statements to the G2P Bridge API via a callback URL.
- `openg2p-example-bank-api` — the FastAPI service component of the Example Bank.
- `openg2p-example-bank-celery-beat-producers` — the Celery beat producer component; schedules periodic tasks.
- `openg2p-example-bank-celery-workers` — the Celery worker component (referenced in a comment in the guide).
- `openg2p-example-bank-models` — shared data models package, installed as an editable local dependency by both API and Celery components.
- `g2p_bridge_celery_worker_tasks` — the Celery queue name the Example Bank worker listens on.

## Cross-references

- G2P Bridge API (`openg2p-g2p-bridge-api`) — the Example Bank Celery worker calls back to its `upload_mt940` endpoint.
- G2P Bridge monorepo (`github.com/OpenG2P/g2p-bridge`) — the source repository containing all Example Bank packages.
- `openg2p-fastapi-common` and `openg2p-fastapi-auth` — shared OpenG2P FastAPI libraries consumed by the Example Bank.

## Notes for synthesis

- The callback URL in the Celery `.env` (`http://openg2p-g2p-bridge-api/upload_mt940`) uses an unqualified hostname, implying Docker/compose networking is expected even in the developer setup — worth flagging if a developer runs the API on `127.0.0.1:8000` as instructed, since `openg2p-g2p-bridge-api` won't resolve outside of Docker.
- The PostgreSQL role is granted `REPLICATION` privilege, which is unusually broad for a dev simulator; may be copy-paste from the main G2P Bridge install guide.
- The guide does not mention the `openg2p-example-bank-celery-workers` package installation steps explicitly — only the beat producers directory is shown. The comment in the bash snippet references it, but no `pip install` step is given for it.

## Links in the source

- [OpenG2P/g2p-bridge](https://github.com/OpenG2P/g2p-bridge)
