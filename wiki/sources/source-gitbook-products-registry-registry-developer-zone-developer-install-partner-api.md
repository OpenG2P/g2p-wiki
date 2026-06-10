---
title: Partner API — Developer Install (GitBook)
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
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 47358685aa032a36e8d62a1c751dfac493624e0bd7ed84e18aec20ab86bb0dfb
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/developer-install/partner-api
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/developer-install/partner-api.md` — the developer install guide for running the OpenG2P Registry Partner API locally on a Linux machine.

## Summary

This guide walks a developer through installing and running the OpenG2P Registry Partner API on a local Linux machine. It covers system prerequisites (Python 3, Git, PostgreSQL), PostgreSQL database setup, cloning the `openg2p-registry-gen2-apis` repository, creating a Python virtual environment, installing the required Python packages, and configuring a `.env` file with database and keymanager settings. The API is served via Gunicorn with a Uvicorn worker on port 8001, and installation is verified by opening the OpenAPI docs at `http://127.0.0.1:8001/docs`.

## Key claims

- The Partner API lives in the `openg2p-registry-gen2-apis` repository, under the `openg2p-registry-partner-api` subdirectory.
- Required Python packages are: `openg2p-fastapi-common`, `openg2p-registry-core`, `openg2p-registry-extensions`, `openg2p-registry-partner-api`, `jsonpath_ng`, `asyncpg`, `psycopg2`.
- The API defaults to port `8001` and binds to `0.0.0.0` (configurable via `REGISTRY_PARTNER_API_PORT` and `REGISTRY_PARTNER_API_HOST`).
- Keymanager integration (for request signing) is optional and can be disabled for local development via `REGISTRY_PARTNER_API_KEYMANAGER_AUTH_ENABLED='false'`.
- The API is launched with Gunicorn using the `uvicorn.workers.UvicornWorker` worker class.
- PostgreSQL is the required database engine; the guide creates a dedicated `registryuser` role and `registrydb` database.
- The OpenAPI docs are served at `http://127.0.0.1:8001/docs`.

## Terminology introduced

- **Partner API** — the OpenG2P Registry component that exposes endpoints for external partner data exchange; distinct from the staff portal API.
- **Keymanager** — an optional external service used for request signing/authentication; disabled by default in local dev via the `KEYMANAGER_AUTH_ENABLED` flag.
- `openg2p-registry-gen2-apis` — the GitHub repository hosting the Registry Gen2 API components including the Partner API.

## Cross-references

- OpenG2P Registry Gen2 APIs repository (`openg2p-registry-gen2-apis`)
- OpenG2P Registry Core (`openg2p-registry-core`)
- OpenG2P Registry Extensions (`openg2p-registry-extensions`)
- OpenG2P FastAPI Common (`openg2p-fastapi-common`)
- Keymanager service (external auth/signing component)

## Notes for synthesis

- This is a developer install guide only — it does not describe what the Partner API does or what endpoints it exposes; synthesis of the entity page should draw on the OpenAPI spec or controller source for that meaning.
- The keymanager configuration block hints at a request-signing security model for production deployments, but this guide does not explain the protocol or when it is required.
- The subdirectory structure (`openg2p-registry-gen2-apis/openg2p-registry-partner-api`) confirms the repo is a monorepo containing multiple API components.
