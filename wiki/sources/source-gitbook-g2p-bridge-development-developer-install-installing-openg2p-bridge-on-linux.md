---
title: 'G2P Bridge: Developer Install on Linux'
type: source
slug: >-
  source-gitbook-g2p-bridge-development-developer-install-installing-openg2p-bridge-on-linux
sources:
  - >-
    gitbook/g2p-bridge/development/developer-install/installing-openg2p-bridge-on-linux.md
related:
  - entity-g2p-bridge
tags:
  - g2p-bridge
  - developer-setup
  - linux
  - installation
  - celery
  - redis
  - postgresql
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: e64f32ac1c2f623da4988b1ccfb44b960fbcd51bb441250d0cc0ec873e44dc84
source_urls:
  - >-
    https://docs.openg2p.org/latest/g2p-bridge/development/developer-install/installing-openg2p-bridge-on-linux
---
## Origin

GitBook page at `gitbook/g2p-bridge/development/developer-install/installing-openg2p-bridge-on-linux.md` — the official developer guide for running G2P Bridge locally on Linux.

## Summary

This guide walks a developer through installing G2P Bridge on a Linux machine. The system requires Python 3, PostgreSQL, Redis, and Celery. G2P Bridge is structured as a monorepo cloned from GitLab (`gitlab.com/openg2p/g2p-bridge/g2p-bridge`), with packages no longer published to PyPI and instead installed via editable local installs. Three separate processes must be configured and run independently: the Bridge API (gunicorn/uvicorn on port 8000), the Celery Beat scheduler (produces periodic tasks), and the Celery Worker (executes tasks). All three share a common PostgreSQL database and a Redis broker/backend.

## Key claims

- G2P Bridge Python packages are **no longer published to PyPI**; they must be installed as editable local installs from the cloned monorepo.
- Only external OpenG2P libraries (`openg2p-fastapi-common`, `openg2p-fastapi-auth`) are still sourced from PyPI.
- The monorepo layout has module folders under `core/`, `extensions/`, and `example-bank/`; the `openg2p-g2p-bridge-` prefix has been dropped from module names.
- The Bridge API runs via `gunicorn` with `UvicornWorker` on `127.0.0.1:8000`.
- Celery Beat and Celery Worker both depend on the `bank-connectors` extension (`extensions/bank-connectors`) in addition to `core/models`.
- Redis serves as both Celery broker and backend (`redis://127.0.0.1:6379/0`).
- Celery Beat is responsible for scheduling periodic tasks: mapper resolve, funds available check, funds blocked, funds disbursement, MT940 processing, and future disbursement schedule processing — each with a configurable frequency (default 60 seconds).
- FA (Financial Address) deconstruction in the Celery Worker uses regex-based strategies for bank accounts, mobile wallets, and email wallets, configured via environment variables.
- The Celery Worker listens on the queue named `g2p_bridge_celery_worker_tasks`.
- SPAR Mapper resolve URL must be configured in the Celery Beat environment (`G2P_BRIDGE_CELERY_BEAT_MAPPER_RESOLVE_API_URL`).

## Terminology introduced

- **Bridge API** — the REST API component of G2P Bridge, serving disbursement requests.
- **Celery Beat** — the periodic task scheduler that produces jobs at configured intervals (mapper resolve, funds checks, disbursements, MT940 processing).
- **Celery Worker** — the async task executor that performs the actual work triggered by Celery Beat.
- **FA deconstruct strategy** — regex patterns used by the Celery Worker to parse financial address strings into structured fields (account number, branch code, bank code, mobile number, etc.).
- **MT940** — bank statement format processed by the Celery Beat to reconcile disbursement status.
- **Future disbursement schedules** — configurable feature (`G2P_BRIDGE_CELERY_BEAT_PROCESS_FUTURE_DISBURSEMENT_SCHEDULES`) for scheduling disbursements in advance.

## Cross-references

- SPAR Mapper (resolve API called by Celery Beat and Celery Worker)
- Example Bank (bank connector endpoints: `check_funds`, `block_funds`, `initiate_payment`)
- OpenG2P FastAPI Common and FastAPI Auth (external PyPI dependencies)
- G2P Bridge monorepo on GitLab (`gitlab.com/openg2p/g2p-bridge/g2p-bridge`)

## Notes for synthesis

- The fact that G2P Bridge packages are no longer on PyPI is a significant operational note — it affects how the bridge is deployed and how developers onboard. The entity page for G2P Bridge should reflect this.
- The three-process architecture (API + Beat + Worker) is the canonical runtime shape for the bridge and should be captured in the entity page's deployment shape section.
- The regex-based FA deconstruction strategy is a design choice worth noting in the entity's rationale — it externalises parsing logic into environment config rather than hardcoding it.
- The source does not describe authentication/authorisation for the Bridge API endpoints; that gap should be flagged in the entity page.
- The example bank URLs point to `127.0.0.1:8003`, implying the example bank runs as a separate local process; cross-reference with the example bank developer install guide.
