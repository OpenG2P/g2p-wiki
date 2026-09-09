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
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 711aa2171aa24a011aeb27d25a3f9e2e08fd5eee6143922f0125ef6fa24a26f4
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/developer-install/staff-portal-api
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/developer-install/staff-portal-api.md` — a developer guide for running the OpenG2P Registry Staff Portal API locally on a Linux machine.

## Summary

This page is a step-by-step Linux installation guide for the Registry Staff Portal API, aimed at developers who want to run the service locally. It covers system prerequisites (Python 3, Git, PostgreSQL), cloning the `registry-platform` repo, setting up a Python virtual environment, installing Python packages (`openg2p-fastapi-common`, `openg2p-registry-core`, `openg2p-registry-extensions`, `openg2p-registry-staff-portal-api`, asyncpg, psycopg2), and wiring the service to its required backing stores via a `.env` file. The API is served by Gunicorn with a Uvicorn worker class on port 8002, and the OpenAPI docs are available at `/docs`.

## Key claims

- The Staff Portal API depends on two PostgreSQL databases: a main registry DB and a master data DB, configured via separate `DB_*` env vars.
- Auth is backed by an IAM provider (Keycloak) and a Redis session store; cookie-based token handling is configurable (domain, max-age, secure flag, HttpOnly).
- Keycloak client ID for the portal is `registry-staff-portal`.
- MinIO is required for document/template storage; two buckets are used — `default` and `template`.
- An AWE (Automated Workflow Engine) integration is enabled by default and requires a callback HMAC secret and a webhook timestamp tolerance setting.
- The Python package `openg2p-registry-staff-portal-api` is published to PyPI and installable via pip; no local build step is required for a basic developer setup.
- The repository path is `github.com/OpenG2P/registry-platform`, subdirectory `apis/openg2p-registry-staff-portal-api`.

## Terminology introduced

- **AWE (Automated Workflow Engine)** — external workflow engine integrated with the Staff Portal API via webhook callbacks; decisions are posted back to `REGISTRY_STAFF_PORTAL_API_AWE_DEFAULT_CALLBACK_URL`.
- **Master data DB** — a separate PostgreSQL database (`commons_services_master_data`) distinct from the primary registry DB, used for reference/lookup data.
- **openg2p-fastapi-common** — shared FastAPI base library used across OpenG2P Python services.

## Cross-references

- Registry Staff Portal API (component within the registry platform)
- OpenG2P Registry core (`openg2p-registry-core` Python package)
- OpenG2P Registry extensions (`openg2p-registry-extensions` Python package)
- Keycloak (IAM / auth provider)
- MinIO (object storage for documents and templates)
- Redis (session / token transaction store)
- AWE (Automated Workflow Engine) — external service integrated via webhooks
- PostgreSQL (primary datastore)

## Notes for synthesis

- The `.env` sample hard-codes `iam.dev.openg2p.org`, `awe-ofr.dev.openg2p.org`, and `staff-ofr.dev.openg2p.org` as dev environment endpoints — these are environment-specific and should not be treated as canonical production values.
- The guide clones a specific subdirectory path (`registry-platform/tree/develop/apis`), which is a GitHub UI URL, not a valid `git clone` target — this is likely a documentation error.
- Two separate PostgreSQL databases (registry + master data) running on different ports (5434 and 5432 respectively in the sample env) suggests a multi-DB topology that is not explained here; synthesis should cross-reference entity pages for the registry data model to clarify the split.
- AWE integration is enabled by default (`REGISTRY_STAFF_PORTAL_API_AWE_ENABLED=true`) but the AWE service itself is not documented here; its purpose and lifecycle are gaps.
