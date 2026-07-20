---
title: 'Example Bank Simulator: Developer Install'
type: source
slug: source-gitbook-g2p-bridge-development-developer-install-example-bank
sources:
  - gitbook/g2p-bridge/development/developer-install/example-bank.md
related:
  - entity-g2p-bridge
tags:
  - g2p-bridge
  - developer-install
  - example-bank
  - simulator
  - celery
  - fastapi
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 6d2b5cb54dad1bedb7318a9e45d0bc5a22bf2eb7e36fd968ec16bd156a74ef09
source_urls:
  - >-
    https://docs.openg2p.org/latest/g2p-bridge/development/developer-install/example-bank
---
## Origin

GitBook page at `gitbook/g2p-bridge/development/developer-install/example-bank.md`, part of the G2P Bridge developer documentation.

## Summary

This source is a step-by-step developer install guide for the G2P Bridge Example Bank Simulator on Linux. The simulator consists of two components — an API server and a Celery beat/worker process — both drawn from the `example-bank/` subdirectory of the consolidated `g2p-bridge` monorepo on GitLab. The API server runs on FastAPI/Gunicorn with a PostgreSQL backend; the Celery component uses Redis as its broker and backend and is responsible for posting MT940 bank statements back to the G2P Bridge API. Package installation is split between PyPI (shared OpenG2P libs) and local editable installs (Example Bank packages, which are not published to PyPI).

## Key claims

- The Example Bank Simulator is a local developer tool intended to simulate bank behaviour for G2P Bridge development and testing.
- The monorepo is hosted at `https://gitlab.com/openg2p/g2p-bridge/g2p-bridge`; the simulator lives under its `example-bank/` folder.
- Example Bank Python packages (`openg2p-example-bank-api`, `openg2p-example-bank-models`, `openg2p-example-bank-celery-beat-producers`) are **not published to PyPI** and must be installed as local editable installs from the cloned repo.
- External dependencies `openg2p-fastapi-common` and `openg2p-fastapi-auth` are installed from PyPI.
- Runtime dependencies are Python 3, PostgreSQL, Redis, and Celery; the API server uses Gunicorn with UvicornWorker.
- The Celery component posts MT940 bank statement callbacks to the G2P Bridge API via the `EXAMPLE_BANK_CELERY_MT940_STATEMENT_CALLBACK_URL` env var (default target: `http://openg2p-g2p-bridge-api/upload_mt940`).
- The API server binds on `127.0.0.1:8000` and runs with a single worker in the developer setup.
- Database migration is performed via `python3 main.py migrate`.

## Terminology introduced

- **Example Bank Simulator** — a local stand-in for a real bank, used to test G2P Bridge disbursement flows.
- **MT940** — bank statement format; the Celery worker posts MT940 callbacks to the Bridge API to simulate fund confirmation.
- `openg2p-example-bank-celery-beat-producers` — the Celery beat scheduler package within the Example Bank.
- `openg2p-example-bank-celery-workers` — the Celery task worker package (referenced in comments, distinct from the beat producer).

## Cross-references

- G2P Bridge (the main system this simulator supports)
- openg2p-fastapi-common and openg2p-fastapi-auth (shared OpenG2P Python libraries, from PyPI)

## Notes for synthesis

- The guide targets Linux only; no macOS or Windows path is mentioned.
- The Celery beat and worker are run as a combined foreground command (`&` separated), which is not production-grade — this is purely a dev-machine setup.
- The `openg2p-example-bank-celery-workers` package is mentioned in a comment but the install steps only cover `openg2p-example-bank-celery-beat-producers`; synthesis should flag this potential gap if looking at the Celery setup in detail.
- The GitLab monorepo URL confirms the G2P Bridge has moved (or is moving) from GitHub to GitLab; entity pages referencing the GitHub location may need updating.
