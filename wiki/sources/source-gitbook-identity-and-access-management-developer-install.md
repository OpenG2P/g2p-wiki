---
title: 'Developer Install: OpenG2P IAM Service'
type: source
slug: source-gitbook-identity-and-access-management-developer-install
sources:
  - gitbook/identity-and-access-management/developer-install.md
related: []
tags:
  - iam
  - developer-setup
  - installation
  - fastapi
  - keycloak
  - nginx
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 4a8982d4190fa1da055f265540ca478741f79785956b2d1db486fb93954d3d91
source_urls:
  - >-
    https://docs.openg2p.org/latest/identity-and-access-management/developer-install
---
## Origin

GitBook page at `gitbook/identity-and-access-management/developer-install.md` — the developer installation guide for the OpenG2P IAM Service.

## Summary

This page is a step-by-step guide for installing the OpenG2P IAM Service from source on a local development machine. It covers cloning two repositories (`openg2p-fastapi-common` at branch `1.1` and `openg2p-iam-service`), installing the `iam-core` and `iam-staff-portal-api` packages into a Python 3.10 virtualenv, configuring a `.env` file, running database migrations against a local PostgreSQL instance, and optionally seeding the `login_providers` table. It also documents an Nginx reverse proxy configuration to expose the service at `iam.openg2p.my`, and shows how to start the dev server with `uvicorn`.

## Key claims

- The IAM Service is composed of at least two installable packages: `iam-core` and `iam-staff-portal-api`, both sourced from the `openg2p-iam-service` repository.
- `openg2p-fastapi-common` is a direct dependency; branch `1.1` must be checked out and installed as an editable package before the IAM packages.
- Database configuration uses five environment variables prefixed `iam_staff_db_*`; the expected database name in the dev env is `db_staff_portal`.
- Authentication is configured via `iam_staff_auth_default_issuers` and `iam_staff_auth_default_jwks_urls`, pointing at a Keycloak realm (`keycloak2.openg2p.org/realms/master`) by default.
- Auth tokens are delivered as HTTP-only cookies; `iam_staff_auth_cookie_max_age` defaults to 1800 seconds (30 minutes).
- Database migrations are run via `python3 -m iam_staff_portal_api.main migrate`.
- Login providers can be seeded by importing a CSV file (`login_providers.csv`) into the `login_providers` table; this table is controlled by the `iam_staff_login_providers_table_enabled` flag.
- The dev server runs on port 8000 via `uvicorn`; Swagger docs are available at `/docs`.
- The Nginx configuration proxies to `localhost:8000` and is bound to the hostname `iam.openg2p.my`.

## Terminology introduced

- **iam-core** — the core IAM package within the `openg2p-iam-service` repository.
- **iam-staff-portal-api** — the staff portal API layer of the IAM service, installed as a Python package.
- **login_providers** — a database table (and optional seed CSV) that stores authentication provider configurations; toggled by `iam_staff_login_providers_table_enabled`.
- **openg2p-fastapi-common** — a shared FastAPI utility library used as a base dependency across OpenG2P Python services.

## Cross-references

- OpenG2P IAM Service (`openg2p-iam-service` repository)
- `openg2p-fastapi-common` shared library
- Keycloak (external IdP, referenced as the default OIDC issuer)
- OpenG2P Staff Portal (the Nginx config and cookie domain `.openg2p.my` suggest co-location with the staff portal)

## Notes for synthesis

- The `.env` sample hard-codes `keycloak2.openg2p.org` as the default issuer — synthesis passes covering IAM or Keycloak integration should note this is a specific instance URL, not a general pattern.
- The `iam_staff_auth_cookie_secure=false` default is expected for local dev but should be flagged if it appears in any production-oriented config.
- The page does not describe what `iam-core` exposes (its API surface, DB schema, or permission model) — this is a gap for entity synthesis.
- No version pins are given for Python packages beyond the `1.1` branch of `openg2p-fastapi-common`; the entity page should note this dependency is branch-pinned, not version-pinned.
