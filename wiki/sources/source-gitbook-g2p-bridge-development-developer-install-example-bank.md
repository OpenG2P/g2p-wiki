---
title: Example Bank Simulator — Developer Install
type: source
slug: source-gitbook-g2p-bridge-development-developer-install-example-bank
sources:
  - gitbook/g2p-bridge/development/developer-install/example-bank.md
related:
  - entity-g2p-bridge
tags:
  - g2p-bridge
  - example-bank
  - developer-install
  - simulator
  - celery
  - postgresql
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: f2224b11f546833cbb5259a49112a7af1c90207df6706ee86a3ea45e96558d76
source_urls:
  - >-
    https://docs.openg2p.org/latest/g2p-bridge/development/developer-install/example-bank
---
## Origin

GitBook page at `gitbook/g2p-bridge/development/developer-install/example-bank.md`, part of the G2P Bridge developer installation guides.

## Summary

This source is a step-by-step installation guide for running the G2P Bridge Example Bank Simulator on a Linux developer machine. The Example Bank is a bank simulator used for testing G2P Bridge disbursement flows locally. It is composed of two runnable components — an API server and a Celery-based async worker — both sourced from the `example-bank/` subdirectory of the `g2p-bridge` monorepo. The guide covers system prerequisites, PostgreSQL database setup, Python virtual environment configuration, and launch commands for each component. A key constraint noted is that the Example Bank Python packages are not published to PyPI and must be installed as local editable installs from the cloned repo.

## Key claims

- The Example Bank Simulator runs on Linux and requires Python3, Git, PostgreSQL, Redis, and Celery.
- The Example Bank lives under the `example-bank/` folder of the consolidated `g2p-bridge` monorepo at `https://github.com/OpenG2P/g2p-bridge`.
- Example Bank Python packages (`openg2p-example-bank-models`, `openg2p-example-bank-api`, `openg2p-example-bank-celery-beat-producers`) are **not on PyPI** and must be installed as editable installs from local source; only `openg2p-fastapi-common` and `openg2p-fastapi-auth` come from PyPI.
- The API component runs via Gunicorn + Uvicorn worker, binding to `127.0.0.1:8000`.
- The Celery component uses Redis as both broker and backend (`redis://127.0.0.1:6379/0`).
- The Celery worker configuration includes an `EXAMPLE_BANK_CELERY_MT940_STATEMENT_CALLBACK_URL` pointing to `http://openg2p-g2p-bridge-api/upload_mt940`, indicating the simulator pushes MT940 bank statements back to the bridge API.
- Database migration is run via `python3 main.py migrate` before starting the API server.
- The Celery beat producer and worker are launched together in the same command, with the worker consuming from the `g2p_bridge_celery_worker_tasks` queue.

## Terminology introduced

- **Example Bank Simulator** — a local bank simulator used to test G2P Bridge disbursement flows without a real banking partner.
- **MT940** — a bank statement file format; the simulator generates MT940 statements and posts them to the bridge API via a callback URL.
- **openg2p-example-bank-api** — the FastAPI-based REST component of the Example Bank.
- **openg2p-example-bank-celery-beat-producers** — the Celery beat/worker component of the Example Bank that simulates async bank processing.
- **openg2p-example-bank-models** — shared data models package used by both API and Celery components, installed as a local editable dependency.

## Cross-references

- G2P Bridge (the main system the Example Bank simulates against)
- `openg2p-fastapi-common` and `openg2p-fastapi-auth` (shared OpenG2P FastAPI libraries from PyPI)
- G2P Bridge API endpoint `upload_mt940` (the callback target for MT940 statement uploads)

## Notes for synthesis

- The MT940 callback URL uses an unqualified hostname (`openg2p-g2p-bridge-api`) suggesting it is intended for a containerised or hosts-file-mapped environment even in developer installs; the guide does not explain how to resolve this hostname locally.
- The guide targets Linux only; no macOS or Windows path is documented.
- The Celery beat and worker are launched as a combined command with `&` — this is a development convenience, not a production pattern.
- The `openg2p-example-bank-celery-beat-producers` directory name implies beat scheduling, but the run command starts both beat and worker from the same process; the relationship between beat producers and workers deserves clarification in an entity page.
