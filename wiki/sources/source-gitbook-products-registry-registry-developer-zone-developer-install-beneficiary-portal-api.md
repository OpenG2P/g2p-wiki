---
title: 'Source: Beneficiary Portal API — Developer Install (GitBook)'
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-developer-install-beneficiary-portal-api
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/developer-install/beneficiary-portal-api.md
related: []
tags:
  - registry
  - beneficiary-portal
  - developer-install
  - api
  - python
  - postgresql
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: dbe2c976dbb69bb59be4be8922418f905df0149f4c55cfd22d0ba27a0763c5dd
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/developer-install/beneficiary-portal-api
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/developer-install/beneficiary-portal-api.md`, part of the OpenG2P Registry developer documentation.

## Summary

This source is a step-by-step local developer installation guide for the OpenG2P Registry Beneficiary Portal API. It targets Linux-based machines and covers system setup, PostgreSQL configuration, cloning the `openg2p-registry-gen2-apis` repository, and running the API via `gunicorn`/`uvicorn`. The API component lives under the `openg2p-registry-bene-portal-api` subdirectory of the registry APIs monorepo. Configuration is fully environment-variable-driven via a `.env` file, and the running API exposes OpenAPI docs at `/docs`.

## Key claims

- The Beneficiary Portal API is developed in Python and served with Gunicorn using a Uvicorn worker class.
- It depends on PostgreSQL as the database engine; the guide creates a dedicated role (`registryuser`) and database (`registrydb`).
- The API is sourced from the `openg2p-registry-gen2-apis` GitHub repository, under the `openg2p-registry-bene-portal-api` subdirectory.
- Required Python packages include `openg2p-fastapi-common`, `openg2p-registry-core`, `openg2p-registry-extensions`, `openg2p-registry-bene-portal-api`, `asyncpg`, and `psycopg2`.
- All runtime configuration (DB host, port, credentials, bind address, bind port) is expressed through environment variables prefixed `REGISTRY_BENE_PORTAL_API_`.
- The default bind port for local development is `8000`; OpenAPI docs are accessible at `http://127.0.0.1:8000/docs`.

## Terminology introduced

- **Beneficiary Portal API** — the API component of the OpenG2P Registry that serves beneficiary-facing functionality, distinct from the staff portal API.
- `openg2p-registry-bene-portal-api` — the Python package/module name for the beneficiary portal API within the `openg2p-registry-gen2-apis` repo.
- `openg2p-fastapi-common` — a shared OpenG2P Python library underpinning FastAPI-based services.
- `openg2p-registry-core` — the core registry Python package on which the beneficiary portal API depends.
- `openg2p-registry-extensions` — an extensions package layered on top of the core registry.

## Cross-references

- OpenG2P Registry Gen2 APIs repository (`openg2p-registry-gen2-apis`)
- OpenG2P Registry (the broader product this API belongs to)
- Beneficiary Portal (the UI counterpart to this API)
- Staff Portal API (sibling API serving operator-facing functionality)

## Notes for synthesis

- This guide is purely operational/install-oriented and does not describe the API's business purpose, endpoint surface, or data model — those must come from other sources (OpenAPI spec, code, or design docs).
- The dependency on `openg2p-registry-extensions` alongside `openg2p-registry-core` suggests a layered library architecture; the relationship between these packages is not explained here.
- No authentication or identity provider configuration is mentioned in the `.env` template, which may mean auth is handled at a gateway layer or is omitted from this minimal dev-setup guide.
