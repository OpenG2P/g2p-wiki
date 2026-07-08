---
title: Staff Portal API — Developer Install (GitBook)
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-developer-install-staff-portal-api
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/developer-install/staff-portal-api.md
related:
  - entity-openg2p-deployment
tags:
  - registry
  - staff-portal
  - developer-install
  - local-dev
  - api
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 189b0517539fd52a43ae484e536efef3e78b0e3c12a97f56f3b532f50c6c87d8
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/developer-install/staff-portal-api
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/developer-install/staff-portal-api.md` — developer guide for running the OpenG2P Registry Staff Portal API locally on a Linux machine.

## Summary

This guide walks a developer through installing and running the `openg2p-registry-staff-portal-api` on a local Linux machine. It covers system prerequisites (Python 3, Git, PostgreSQL), cloning the `openg2p-registry-gen2-apis` repository, setting up a Python virtual environment, installing the required PyPI packages, and configuring the API via a `.env` file. The API is served via Gunicorn with a Uvicorn worker on port 8002, and its OpenAPI documentation is accessible at `/docs`.

## Key claims

- The Staff Portal API is housed in the `openg2p-registry-gen2-apis` repository under the sub-directory `openg2p-registry-staff-portal-api`.
- The API depends on five PyPI packages: `openg2p-fastapi-common`, `openg2p-registry-core`, `openg2p-registry-extensions`, `openg2p-registry-staff-portal-api`, `asyncpg`, and `psycopg2`.
- PostgreSQL is the database engine; the guide creates a dedicated role (`registryuser`) and database (`registrydb`) for the API.
- The API is configured entirely through environment variables prefixed `REGISTRY_STAFF_PORTAL_API_`.
- IAM (Keycloak) authentication is optional for local development — the relevant env vars may be left blank.
- Audit Manager integration exists but is disabled by default (`REGISTRY_STAFF_PORTAL_API_AUDIT_ENABLED='false'`).
- The default listen address for local dev is `127.0.0.1:8002`; the production-ready bind would use `0.0.0.0:8002`.
- OpenAPI documentation is served at `http://127.0.0.1:8002/docs`.

## Terminology introduced

- **Staff Portal API** — the backend API service for the OpenG2P Registry staff-facing interface, distinct from any public-facing registry API.
- **Audit Manager** — an optional integration that the Staff Portal API can push audit events to; configured via `AUDIT_MANAGER_URL` and related env vars.
- `openg2p-registry-gen2-apis` — the GitHub repository that contains the Staff Portal API source.

## Cross-references

- OpenG2P Registry (Gen2) — the broader system this API belongs to.
- Keycloak — referenced as the IAM/auth provider.
- Audit Manager — referenced as an optional downstream integration for audit logging.
- `openg2p-fastapi-common` — shared FastAPI base library used by this API.
- `openg2p-registry-core` and `openg2p-registry-extensions` — registry library dependencies installed alongside the API package.

## Notes for synthesis

- The guide is installation-only; it does not describe the API's endpoints, data model, or business logic — those must come from the OpenAPI spec or source code.
- The env-var prefix `REGISTRY_STAFF_PORTAL_API_` is a useful signal for the entity page: it confirms this is a distinct deployable service with its own config namespace, not a sub-module of a larger process.
- Audit Manager is mentioned but not described; its contract and whether it is the same as an OpenG2P-wide audit service is unclear from this source alone.
- The guide targets local/dev setup only; production deployment is not covered here and is presumably handled via Helm charts elsewhere.
