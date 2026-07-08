---
title: IAM Service — Developer Install
type: source
slug: source-gitbook-identity-and-access-management-developer-install
sources:
  - gitbook/identity-and-access-management/developer-install.md
related:
  - entity-iam-service
  - entity-openg2p-deployment
  - entity-openg2p-iam-service
tags:
  - iam
  - developer-setup
  - installation
  - staff-portal
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 537b8c137da87b491d227258a4d9d1c3d32fdb90e104f24770acbdbf9429857e
source_urls:
  - >-
    https://docs.openg2p.org/latest/identity-and-access-management/developer-install
---
## Origin

GitBook page at `gitbook/identity-and-access-management/developer-install.md`, documenting local developer installation of the OpenG2P IAM Service.

## Summary

This page provides a step-by-step guide for installing the OpenG2P IAM Service from source on a local developer machine. It covers cloning two repositories (`openg2p-fastapi-common` at branch `1.1` and `iam-service`), installing three pip packages (`openg2p-fastapi-common`, `iam-core`, `iam-staff-portal-api`), configuring a PostgreSQL-backed `.env` file, and running database migrations. Optional steps cover seeding the `login_providers` table via CSV and configuring Nginx as a reverse proxy for the service. The service runs via `uvicorn` on port 8000 and exposes a Swagger UI at `/docs`.

## Key claims

- The IAM Service depends on `openg2p-fastapi-common` (branch `1.1`) and is split into two installable packages: `iam-core` and `iam-staff-portal-api`.
- The service requires a PostgreSQL database; connection is configured via environment variables prefixed `iam_staff_db_*`.
- Authentication is JWT-based, configured with JWKS URLs pointing to a Keycloak realm (`iam_staff_auth_default_jwks_urls`).
- Login providers can be stored in a database table (`login_providers`) and are enabled via `iam_staff_login_providers_table_enabled=true`.
- Session cookies are configured with domain, path, max-age, and security flags via `iam_staff_auth_cookie_*` variables; default `max_age` is 1800 seconds.
- Database migrations are run via `python3 -m iam_staff_portal_api.main migrate`.
- The Nginx reverse proxy configuration binds the service to domain `iam.openg2p.my` and proxies to `localhost:8000`.
- Swagger API documentation is served at `http://localhost:8000/docs`.

## Terminology introduced

- **iam-core** — the core IAM library package within the `iam-service` repository.
- **iam-staff-portal-api** — the FastAPI application package that exposes the IAM HTTP API for the staff portal.
- **login_providers** — a database table (and associated CSV seed file) that stores configurable OAuth/OIDC login provider records.
- **iam_staff_auth_default_issuers** — environment variable listing trusted JWT issuer URLs (Keycloak realms).

## Cross-references

- `openg2p-fastapi-common` — shared FastAPI base library used by the IAM service.
- Keycloak — external identity provider supplying JWKS endpoints for JWT validation.
- Staff Portal — the UI component this IAM service backs; Nginx config references `staff-portal.conf`.
- PostgreSQL — required backing database.

## Notes for synthesis

- The `.env` example hardcodes `keycloak2.openg2p.org/realms/master` as the issuer; synthesis passes covering the IAM entity should note this is a sample value, not a canonical production issuer.
- `iam_staff_auth_cookie_secure=false` in the example is a development-only setting; this should be flagged as a security consideration in any entity page covering IAM deployment.
- The page references a GitBook-attached file (`login_providers.csv`) that is not available in the raw source; the seed data content is unknown.
- No versioning information is provided for `iam-service` itself (only `openg2p-fastapi-common` pins to branch `1.1`).
