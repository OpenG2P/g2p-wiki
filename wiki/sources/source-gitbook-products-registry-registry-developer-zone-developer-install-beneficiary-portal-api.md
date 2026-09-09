---
title: Beneficiary Portal API — Developer Install
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-developer-install-beneficiary-portal-api
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/developer-install/beneficiary-portal-api.md
related: []
tags:
  - registry
  - developer-install
  - beneficiary-portal
  - api
  - python
  - postgresql
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 894bd43353a7d30e9f26463e1d1cf991857db5e1d081b9933eefd27d21d75397
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/developer-install/beneficiary-portal-api
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/developer-install/beneficiary-portal-api.md`, part of the OpenG2P Registry developer zone documentation.

## Summary

This source is a step-by-step local installation guide for the OpenG2P Registry Beneficiary Portal API on Linux. It covers system prerequisites (Python 3, Git, PostgreSQL), dependency installation, database setup, cloning the `registry-platform` repository, configuring a Python virtual environment, installing required packages, and setting environment variables. The API server is run via Gunicorn with a Uvicorn worker class, and installation is verified by accessing the OpenAPI docs at `http://127.0.0.1:8000/docs`.

## Key claims

- The Beneficiary Portal API requires Python 3, Git, and PostgreSQL as prerequisites.
- The API is located in the `registry-platform` repository under `apis/openg2p-registry-bene-portal-api`.
- Required Python packages are `openg2p-fastapi-common`, `openg2p-registry-core`, `openg2p-registry-extensions`, `openg2p-registry-bene-portal-api`, `asyncpg`, and `psycopg2`.
- The API is configured entirely via a `.env` file with variables prefixed `REGISTRY_BENE_PORTAL_API_`.
- The default port is 8000; the server is launched with `gunicorn` using `uvicorn.workers.UvicornWorker`.
- OpenAPI documentation is served at `/docs` on the running instance.

## Terminology introduced

- **Beneficiary Portal API** — the OpenG2P Registry API component that serves the beneficiary-facing portal, distinct from the staff portal API.
- `openg2p-registry-bene-portal-api` — the Python package name for this API component.
- `openg2p-fastapi-common` — shared FastAPI utility package used across OpenG2P Registry API components.
- `openg2p-registry-extensions` — an extension package layered on top of the registry core.

## Cross-references

- OpenG2P Registry (the parent product this API belongs to)
- OpenG2P Registry Core (`openg2p-registry-core` package)
- `registry-platform` GitHub repository

## Notes for synthesis

- The guide clones a specific subdirectory path (`registry-platform/tree/develop/apis`) which is a GitHub tree URL, not a standard `git clone` target — the actual clone command may need correction to clone the repo root and navigate into the subdirectory.
- No authentication or IAM configuration is mentioned for the local install; it is unclear whether the beneficiary portal API enforces any auth in development mode.
- The relationship between the Beneficiary Portal API and the Staff Portal API is not explained in this source; synthesis should cross-reference staff portal developer install if available.
