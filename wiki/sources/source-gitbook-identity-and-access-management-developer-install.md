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
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 4a8982d4190fa1da055f265540ca478741f79785956b2d1db486fb93954d3d91
source_urls:
  - >-
    https://docs.openg2p.org/latest/identity-and-access-management/developer-install
---
## Origin

GitBook page at `gitbook/identity-and-access-management/developer-install.md` — developer installation guide for the OpenG2P IAM Service.

## Summary

This page documents how to install and run the OpenG2P IAM Service from source on a local development machine. It covers cloning two repositories (`openg2p-fastapi-common` at branch `1.1` and `openg2p-iam-service`), installing the `iam-core` and `iam-staff-portal-api` packages into a Python 3.10 virtualenv, configuring a PostgreSQL-backed `.env` file, and running database migrations. It also describes optional steps: seeding the `login_providers` table from a CSV, and configuring Nginx as a reverse proxy. The service is started with `uvicorn` and exposes a Swagger UI at `/docs`.

## Key claims

- Requires Python 3.10+, PostgreSQL, Git, and virtualenv.
- Two repositories must be cloned: `openg2p-fastapi-common` (branch `1.1`) and `openg2p-iam-service`.
- Three pip packages are installed: `openg2p-fastapi-common`, `iam-core`, and `iam-staff-portal-api`.
- The service reads configuration from a `.env` file in `openg2p-iam-service/iam-staff-portal-api/`.
- Key env vars include database credentials (`iam_staff_db_*`), port (`iam_staff_port=8000`), auth issuer and JWKS URLs (pointing to a Keycloak realm), and cookie settings.
- Default auth issuer in the sample config is `https://keycloak2.openg2p.org/realms/master`.
- Database migrations are run via `python3 -m iam_staff_portal_api.main migrate`.
- Optional: seed the `login_providers` table from a CSV asset bundled in the GitBook.
- Nginx is configured as a reverse proxy on port 80 for `iam.openg2p.my`, forwarding to `localhost:8000`.
- Development server is launched with `uvicorn iam_staff_portal_api.main:app --reload`.
- Swagger docs are accessible at `http://localhost:8000/docs`.

## Terminology introduced

- `iam-core` — the core IAM library package within `openg2p-iam-service`.
- `iam-staff-portal-api` — the FastAPI application package that exposes the IAM staff portal API.
- `login_providers` — a database table (and optionally a CSV seed) that stores login provider configuration for the staff portal.
- `iam_staff_auth_default_issuers` — env var listing trusted OIDC issuer URLs (Keycloak realms).
- `iam_staff_auth_default_jwks_urls` — env var listing JWKS endpoints for validating JWTs.

## Cross-references

- `openg2p-fastapi-common` — shared FastAPI base library, pinned to branch `1.1`.
- `openg2p-iam-service` — the IAM service repository containing `iam-core` and `iam-staff-portal-api`.
- Keycloak — referenced as the OIDC/JWT issuer (`keycloak2.openg2p.org`).
- PostgreSQL — required backing database.
- Nginx — used as reverse proxy in the sample setup.

## Notes for synthesis

- The sample `.env` includes a hardcoded reference to `keycloak2.openg2p.org/realms/master`; synthesis should note this is an example value, not a fixed production endpoint.
- The `openg2p-fastapi-common` branch pin (`1.1`) is load-bearing — newer branches may be incompatible; worth flagging in an entity page.
- No mention of Docker-based local dev; this guide is source-only, which may diverge from the standard Helm/Docker deployment path documented elsewhere.
- The CSV seed file for `login_providers` is stored as a GitBook asset (`../.gitbook/assets/login_providers.csv`), not under `raw/`; it is not directly accessible to synthesis.
