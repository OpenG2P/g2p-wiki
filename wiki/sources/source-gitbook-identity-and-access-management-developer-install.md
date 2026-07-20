---
title: 'IAM Service: Developer Install'
type: source
slug: source-gitbook-identity-and-access-management-developer-install
sources:
  - gitbook/identity-and-access-management/developer-install.md
related: []
tags:
  - iam
  - developer-install
  - setup
  - fastapi
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 9a61fd8558606292985b6c7e679bc61483fe1ff9dc6d60abea0d1e96fad197fc
source_urls:
  - >-
    https://docs.openg2p.org/latest/identity-and-access-management/developer-install
---
## Origin

GitBook page at `gitbook/identity-and-access-management/developer-install.md`, documenting local developer installation of the OpenG2P IAM Service.

## Summary

This page provides step-by-step instructions for installing the OpenG2P IAM Service from source on Linux, macOS, or Windows. The service is composed of two Python packages (`iam-core` and `iam-staff-portal-api`) from the `iam-service` repository, both depending on `openg2p-fastapi-common` at branch `1.1`. Runtime dependencies include PostgreSQL (for the `db_staff_portal` database), Redis (for session/refresh-token storage), and optionally Nginx as a reverse proxy. The developer install concludes with running Alembic-style migrations via `python3 -m iam_staff_portal_api.main migrate` and launching the app with `uvicorn`.

## Key claims

- Prerequisites are Python 3.10+, PostgreSQL, Git, virtualenv, and a Linux/macOS/Windows host.
- The IAM service lives in two sibling repos: `openg2p-fastapi-common` (branch `1.1`) and `iam-service` (containing `iam-core` and `iam-staff-portal-api` sub-packages).
- Install order matters: `openg2p-fastapi-common` must be installed before `iam-core`, which must precede `iam-staff-portal-api`.
- Configuration is supplied via a `.env` file in `iam-service/iam-staff-portal-api/`; key env vars cover DB connection (`iam_staff_db_*`), auth cookie settings (`iam_staff_auth_cookie_*`), and Redis URL (`iam_staff_auth_redis_url`).
- Redis is required for the auth transaction store (`iam_staff_auth_transaction_store_backend=redis`); it is shared with the registry service for the refresh-token flow.
- Auth cookies are scoped to `..dev.openg2p.org` (double-dot wildcard subdomain) with a 30-minute max-age in the sample config.
- Database seeding is optional: a `login_providers.csv` file is provided to pre-populate the `login_providers` table (enabled via `iam_staff_login_providers_table_enabled=true`).
- Nginx reverse-proxy sample binds to `iam.openg2p.my` and proxies to `localhost:8000`; WebSocket upgrade headers are included.
- Swagger docs are available at `/docs` once the server is running.

## Terminology introduced

- `iam-core` — the core IAM Python package within the `iam-service` repo.
- `iam-staff-portal-api` — the FastAPI application package exposing the IAM staff portal API.
- `openg2p-fastapi-common` — shared FastAPI utilities depended on by IAM and other OpenG2P services.
- `login_providers` — a database table (and configurable table name) seeded with identity provider records.
- `iam_staff_auth_transaction_store_backend` — config key selecting the backend for auth session storage (`redis` in the sample).

## Cross-references

- openg2p-fastapi-common (shared library dependency)
- iam-service repository (contains `iam-core` and `iam-staff-portal-api`)
- Registry Staff Portal (shares Redis for the refresh-token flow)
- Keycloak / identity providers (referenced implicitly via `login_providers` table)
- Redis (required external dependency for session storage)
- PostgreSQL (required external dependency for the staff portal database)
- Nginx (optional reverse-proxy layer)

## Notes for synthesis

- The `.env` cookie domain `..dev.openg2p.org` (leading double-dot) is unusual; it may be an intentional wildcard or a typo — worth flagging for the entity page.
- The page does not describe what `iam-core` provides versus `iam-staff-portal-api`; the split of responsibilities between the two packages is not explained here.
- No version pin is given for `iam-service` itself (only `openg2p-fastapi-common` is pinned to branch `1.1`); synthesis should check whether a matching tag or branch constraint exists.
- Redis dependency is stated but no version or standalone-vs-cluster requirement is documented.
