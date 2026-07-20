---
title: Staff Portal API — Developer Install
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-developer-install-staff-portal-api
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/developer-install/staff-portal-api.md
related: []
tags:
  - registry
  - staff-portal
  - developer-install
  - local-dev
  - python
  - fastapi
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: aaa53d48dec2e70497b4dec76dae0d082e88a2eda39f800f7c453eadb13c407f
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/developer-install/staff-portal-api
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/developer-install/staff-portal-api.md` — a developer installation guide for running the OpenG2P Registry Staff Portal API locally on a Linux machine.

## Summary

This guide covers the local installation of the Registry Staff Portal API on a Linux-based developer machine. It requires Python 3, Git, and PostgreSQL as prerequisites. The API is sourced from the `openg2p-registry-gen2-apis` GitHub repository and assembled from several installable Python packages (`openg2p-fastapi-common`, `openg2p-registry-core`, `openg2p-registry-extensions`, `openg2p-registry-staff-portal-api`, `asyncpg`, `psycopg2`). The service depends on two PostgreSQL databases (a master data DB and a main registry DB), Redis for auth token storage, Minio for object/document storage, and Keycloak for authentication. It is served via Gunicorn with a Uvicorn worker on port 8002.

## Key claims

- The Staff Portal API is served by Gunicorn with a UvicornWorker; the canonical local binding is `127.0.0.1:8002`.
- The service requires two separate PostgreSQL databases: one for master data (`commons_services_master_data`) and one for the registry itself (`registry`), each configurable on different hostnames and ports.
- Authentication state (session/refresh tokens) is stored in Redis; the auth provider URL points to an IAM service (Keycloak-backed).
- The Keycloak client ID for the staff portal is `registry-staff-portal`.
- Minio is used for document and template storage; it is configured with two buckets (`default` and `template`).
- The API integrates with AWE (Automated Workflow Engine) via a webhook callback; the integration is toggleable via `REGISTRY_STAFF_PORTAL_API_AWE_ENABLED` and secured with an HMAC secret.
- OpenAPI docs are served at `/docs` on the running instance.
- The repository housing the API code is `github.com/OpenG2P/openg2p-registry-gen2-apis`, with the relevant sub-path being `openg2p-registry-staff-portal-api/`.

## Terminology introduced

- **Staff Portal API** — the backend API service for the Registry staff-facing portal, distinct from the public-facing or partner-facing APIs.
- **AWE (Automated Workflow Engine)** — an external service that the Staff Portal calls out to, and that calls back to the Staff Portal via a secured webhook to deliver eligibility/assessment decisions.
- **AWE callback HMAC secret** — a shared secret used to verify authenticity of inbound AWE webhook payloads, with a configurable timestamp tolerance window.
- `openg2p-registry-gen2-apis` — the GitHub repository containing the generation-2 Registry API implementations, including the Staff Portal API.

## Cross-references

- Registry Staff Portal API (the service being installed)
- OpenG2P Registry (the broader registry platform this API is part of)
- IAM / Keycloak (authentication provider, client ID `registry-staff-portal`)
- Redis (used as auth transaction store and refresh token backend)
- Minio (object storage for documents and templates)
- AWE — Automated Workflow Engine (webhook integration for assessment decisions)
- openg2p-fastapi-common (shared FastAPI base library)
- openg2p-registry-core (core registry library dependency)
- openg2p-registry-extensions (registry extension library dependency)

## Notes for synthesis

- The `.env` example exposes two database connections on different ports (5432 and 5434), suggesting that in practice the master-data DB and the main registry DB may run as separate PostgreSQL instances rather than schemas in one instance — worth verifying against deployment configs.
- `AUTH_COOKIE_SECURE=false` in the example config is a local-dev convenience; entity pages for the Staff Portal API should note that production deployments should set this to `true`.
- The AWE default callback URL (`https://staff-ofr.dev.openg2p.org/awe/webhooks/decision`) and AWE base URL reference a `dev.openg2p.org` environment, suggesting these are example/dev values, not production defaults.
- No mention of database migrations or seeding in this guide; synthesis of the entity page should look elsewhere for how the schema is initialised.
