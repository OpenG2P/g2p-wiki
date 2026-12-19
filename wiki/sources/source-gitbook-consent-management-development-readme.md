---
title: 'Consent Manager: Development Guide'
type: source
slug: source-gitbook-consent-management-development-readme
sources:
  - gitbook/consent-management/development/README.md
related: []
tags:
  - consent-management
  - development
  - fastapi
  - postgresql
  - python
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: bab530aafe5e390f5775f2051c75366ad57517e2d05305ebfb8d796e84701508
source_urls:
  - 'https://docs.openg2p.org/latest/consent-management/development'
---
## Origin

GitBook page at `gitbook/consent-management/development/README.md` in the OpenG2P documentation repo, covering the Consent Manager's technology stack, repository layout, local setup, test suite, and configuration.

## Summary

The Consent Manager is a FastAPI service built on `openg2p-fastapi-common`, backed by async PostgreSQL (asyncpg/SQLAlchemy). Its source repository at `github.com/OpenG2P/consent-manager` holds five top-level directories: `backend/` (the service), `ui/` (staff console), `partner-portal/` (Partner Consent Portal), `deployment/` (Helm chart and scripts), and `test/sanity/` (in-cluster sanity suite). The service wires services and controllers through an `Initializer` in `app.py`, which also runs migrations; expiry is a separate standalone command run by a Kubernetes CronJob to keep API pods stateless. Auth is Keycloak bearer tokens for both staff and partner realms, with an escape hatch (`CONSENT_MANAGER_AUTH_ENABLED=false`) for local dev without Keycloak.

## Key claims

- The Consent Manager is a FastAPI service using `openg2p-fastapi-common` (`BaseService` / `BaseController` / `Initializer`) and Python ≥ 3.10.
- Database is PostgreSQL accessed via async SQLAlchemy (`asyncpg`); migrations use `create_migrate()` per model, not Alembic.
- Cryptographic signing uses the `cryptography` library (Ed25519 / ES256 / RS256) with canonical-JSON signing; without a configured signing key an ephemeral key is generated (receipts won't verify across restarts).
- Auth is validated via JWKS (PyJWT) against Keycloak bearer tokens; staff and partner realms are handled separately.
- The service is served by gunicorn with uvicorn workers.
- Expiry is a standalone command (`python -m openg2p_consent_manager.expire`) run by a Helm chart CronJob, keeping API pods stateless.
- Tests in `backend/tests/` run against a real Postgres database; they wipe the target database and skip if it is unreachable.
- All settings use the `CONSENT_MANAGER_` env prefix; without a Partner Management URL every `/validate` call fails closed.
- An OpenAPI/Swagger UI is served at `/docs` when the service is running.
- The service has 15 named service modules and 7 named controller modules visible in the repository layout.

## Terminology introduced

- **PDP (Policy Decision Point)** — role the Consent Manager fulfils; referenced in the design section.
- **`openg2p-fastapi-common`** — shared framework (`BaseService`, `BaseController`, `Initializer`) that the Consent Manager is built on.
- **`create_migrate()`** — per-model migration function used instead of Alembic.
- **canonical-JSON signing** — the signing scheme used for consent receipts.
- **`expire.py`** — standalone expiry runner invoked by a Kubernetes CronJob.
- **Partner Consent Portal** — a separate frontend housed in `partner-portal/` within the same repository.
- **staff console** — a separate frontend housed in `ui/` within the same repository.

## Cross-references

- Consent Manager design section (architecture, data model, consent lifecycle)
- Partner Management service (referenced as external dependency; Consent Manager calls `pm_policy_client`)
- OpenG2P FastAPI Common (`openg2p-fastapi-common`)
- Keycloak (identity and access management, JWKS auth)
- Consent Manager API Reference (HTTP surface documentation)
- Consent Manager Deployment guide (Helm chart values per config setting)

## Notes for synthesis

- The repository structure reveals that the Consent Manager owns no partner-side database tables (`models/` comment: "no partner tables"); partner data lives in the Partner Management service. This is a meaningful architectural boundary worth capturing in an entity page.
- The `pm_policy_client` service module indicates a synchronous or async RPC dependency on Partner Management for every `/validate` call; failure mode is fail-closed. The nature of this call (HTTP vs message bus) is not stated in this source.
- `subject_auth` and `master_data_client` as named service modules suggest additional external dependencies not elaborated here; entity synthesis should investigate what `master_data_client` connects to.
- The dev bypass (`CONSENT_MANAGER_AUTH_ENABLED=false`) applies only to staff tokens — partner-portal tokens are always verified even in dev mode. This asymmetry is worth flagging for security-sensitive readers.
