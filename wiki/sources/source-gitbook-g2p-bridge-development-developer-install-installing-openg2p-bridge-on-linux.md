---
title: 'G2P Bridge: Installing on Linux (Developer Guide)'
type: source
slug: >-
  source-gitbook-g2p-bridge-development-developer-install-installing-openg2p-bridge-on-linux
sources:
  - >-
    gitbook/g2p-bridge/development/developer-install/installing-openg2p-bridge-on-linux.md
related:
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-spar
tags:
  - g2p-bridge
  - developer-setup
  - linux
  - installation
  - celery
  - postgresql
  - redis
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 73ae639f98d66de53f0d2dfdee592255e27f7a07e3f8216e9e9b39a796b9bad9
source_urls:
  - >-
    https://docs.openg2p.org/latest/g2p-bridge/development/developer-install/installing-openg2p-bridge-on-linux
---
## Origin

GitBook page at `gitbook/g2p-bridge/development/developer-install/installing-openg2p-bridge-on-linux.md`, documenting how to install G2P Bridge on a Linux developer machine.

## Summary

This guide walks a developer through setting up the G2P Bridge locally on Linux. The bridge is structured as a monorepo (`github.com/OpenG2P/g2p-bridge`) with three independently deployed components: a Partner API (FastAPI/Gunicorn), a Celery Beat producer, and a Celery Worker. Each component gets its own Python virtual environment and `.env` file. PostgreSQL is the database engine (using a dedicated `bridgeuser`/`bridgedb`), and Redis is the Celery broker and backend. Notably, G2P Bridge Python packages are no longer published to PyPI — they must be installed as editable local installs from the cloned monorepo; only `openg2p-fastapi-common` and `openg2p-fastapi-auth` come from PyPI.

## Key claims

- G2P Bridge packages are **not on PyPI**; install them with `pip install -e <local-path>` from the cloned monorepo.
- The monorepo layout uses `core/`, `extensions/`, and `example-bank/` directories; the `openg2p-g2p-bridge-` package prefix has been dropped.
- Three separate components each require their own venv: `core/partner-api` (Bridge API), `core/celery-beat-producers` (Celery Beat), and `core/celery-workers` (Celery Worker).
- External dependencies from PyPI are limited to `openg2p-fastapi-common` and `openg2p-fastapi-auth`.
- In-repo editable installs used by Celery Beat and Worker include `../models` and `../../extensions/bank-connectors`.
- The Bridge API serves on `127.0.0.1:8000` using Gunicorn with a Uvicorn worker class.
- Redis (via `systemctl`) is required as both Celery broker and backend (`redis://127.0.0.1:6379/0`).
- Celery Beat is run with `--beat` flag combined with `worker`; it configures polling frequencies (mapper resolve, funds checks, disbursement, MT940 processor) via env vars, each defaulting to 60 seconds.
- Celery Worker consumes the `g2p_bridge_celery_worker_tasks` queue.
- FA (financial address) deconstruction strategies for bank accounts, mobile wallets, and email wallets are configured via regex env vars on the Celery Worker.
- Database schema is initialised via `python3 main.py migrate` on the Bridge API component.
- SPAR Mapper resolve URL is a required env var for the Celery Beat component (`G2P_BRIDGE_CELERY_BEAT_MAPPER_RESOLVE_API_URL`).

## Terminology introduced

- **G2P Bridge** — the OpenG2P middleware that orchestrates benefit disbursements from a G2P program to financial service providers.
- **Bridge API (Partner API)** — the FastAPI service that receives disbursement instructions; lives at `core/partner-api`.
- **Celery Beat** — the scheduled task producer that triggers periodic jobs (funds checks, disbursements, MT940 processing); lives at `core/celery-beat-producers`.
- **Celery Worker** — the task executor that processes queued disbursement jobs; lives at `core/celery-workers`.
- **FA deconstruct strategy** — a regex pattern used by the Celery Worker to parse a financial address string into its constituent fields (account number, branch code, mobile number, etc.).
- **MT940** — a SWIFT bank statement format; the bridge has a periodic processor for it.
- **bridgeuser / bridgedb** — the PostgreSQL role and database created specifically for G2P Bridge.

## Cross-references

- SPAR Mapper (resolve API endpoint referenced in Celery Beat env config)
- `openg2p-fastapi-common` and `openg2p-fastapi-auth` (PyPI libraries from the OpenG2P ecosystem)
- Example Bank (`example-bank/` directory in the monorepo; its endpoints appear in Celery Worker env vars for funds check, block, and disbursement)
- Redis
- PostgreSQL
- Gunicorn / Uvicorn

## Notes for synthesis

- The guide explicitly notes the monorepo restructuring (module folders under `core/`, `extensions/`, `example-bank/`; dropped `openg2p-g2p-bridge-` prefix) — entity pages for G2P Bridge should reflect this layout, not an older PyPI-based structure.
- Three independent venvs per developer machine implies three separate processes to manage; this is worth noting in any entity page covering the bridge's deployment shape.
- The `G2P_BRIDGE_CELERY_BEAT_PROCESS_FUTURE_DISBURSEMENT_SCHEDULES` env var (boolean) indicates the bridge supports scheduling disbursements for future dates — a non-obvious business capability worth surfacing in concept or entity pages.
- FA deconstruct strategy regex patterns reveal the supported financial address types: bank account, mobile wallet, email wallet — useful for any concept page on financial addressing.
