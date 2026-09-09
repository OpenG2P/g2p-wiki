---
title: Partner API — Developer Install (Linux)
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-developer-install-partner-api
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/developer-install/partner-api.md
related: []
tags:
  - registry
  - partner-api
  - developer-install
  - local-dev
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: a64b4d704888529c8e66113268666a3e28e481a1452e0695667ebb3fdb90ca43
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/developer-install/partner-api
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/developer-install/partner-api.md`, part of the OpenG2P Registry developer zone documentation.

## Summary

This guide describes how to install and run the OpenG2P Registry Partner API on a local Linux machine for development purposes. It covers system preparation, PostgreSQL setup, cloning the `registry-platform` repository, installing Python dependencies into a virtual environment, and configuring the service via a `.env` file. The API is served with Gunicorn/Uvicorn on port 8001, and installation can be verified by browsing the OpenAPI docs at `http://127.0.0.1:8001/docs`. Keymanager authentication is explicitly disabled for local dev via env var.

## Key claims

- The Partner API lives under `registry-platform/apis/openg2p-registry-partner-api` in the `registry-platform` repository (develop branch).
- Required Python packages are `openg2p-fastapi-common`, `openg2p-registry-core`, `openg2p-registry-extensions`, `openg2p-registry-partner-api`, `jsonpath_ng`, `asyncpg`, and `psycopg2`.
- PostgreSQL is the required database engine; the guide creates a dedicated role (`registryuser`) and database (`registrydb`).
- The API binds to `0.0.0.0:8001` by default (configurable via `REGISTRY_PARTNER_API_HOST` / `REGISTRY_PARTNER_API_PORT`).
- Keymanager auth is disabled for local dev by setting `REGISTRY_PARTNER_API_KEYMANAGER_AUTH_ENABLED=false`; in production it integrates with an external Keymanager service.
- The runtime is Gunicorn with `UvicornWorker` (ASGI), 1 worker for local dev.
- OpenAPI documentation is accessible at `/docs` once the server is running.

## Terminology introduced

- **Partner API** — the OpenG2P Registry API surface exposed to external partners (distinct from the staff-portal or admin APIs).
- **Keymanager** — an external auth/signing service referenced by the Partner API; disabled locally via `REGISTRY_PARTNER_API_KEYMANAGER_AUTH_ENABLED`.
- `openg2p-fastapi-common` — shared FastAPI base library used across OpenG2P Python services.
- `openg2p-registry-core` — core registry domain library, a dependency of the Partner API package.
- `openg2p-registry-extensions` — extensions layer, also a declared dependency.

## Cross-references

- OpenG2P Registry platform (`registry-platform` repository)
- Registry Partner API Python package (`openg2p-registry-partner-api`)
- Keymanager service (external auth and signing component)
- OpenG2P FastAPI Common library

## Notes for synthesis

- The guide references the `develop` branch of `registry-platform`; synthesis should confirm this is the canonical branch when building the entity page.
- No mention of database migrations (Alembic or otherwise) — unclear whether the schema is initialised automatically on first run or requires a separate migration step.
- The `.env` layout reveals the config-surface naming convention: `REGISTRY_PARTNER_API_<SUBSYSTEM>_<KEY>`, which is consistent with other OpenG2P Python services and worth capturing in an entity page.
- Only 1 Gunicorn worker is prescribed — explicitly a dev-mode constraint, not a production recommendation.
