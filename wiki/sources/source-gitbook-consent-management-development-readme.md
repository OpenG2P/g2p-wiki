---
title: 'Consent Manager: Development README'
type: source
slug: source-gitbook-consent-management-development-readme
sources:
  - gitbook/consent-management/development/README.md
related: []
tags:
  - consent-manager
  - development
  - fastapi
  - postgresql
  - python
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 51b5dc3f22a56f7c2a47e3984c7234799bee06b87052bb4163016922dd464971
source_urls:
  - 'https://docs.openg2p.org/latest/consent-management/development'
---
## Origin

GitBook page at `gitbook/consent-management/development/README.md`, sourced from the OpenG2P documentation mirror of the `consent-manager` repository development guide.

## Summary

The Consent Manager is a FastAPI service built on `openg2p-fastapi-common`, backed by PostgreSQL via async SQLAlchemy. It implements the Policy Decision Point (PDP) role described in the design documentation. The service uses Keycloak bearer-token auth validated via JWKS, `cryptography` for Ed25519/ES256/RS256 signing, and gunicorn+uvicorn for serving. Consent expiry is intentionally decoupled from the API process and runs as a standalone command, designed to be scheduled as a Kubernetes CronJob; the validation hot path also lazily expires artefacts so expired consents are never honoured between CronJob runs.

## Key claims

- The service is a FastAPI application using the `openg2p-fastapi-common` base classes (`BaseService`, `BaseController`, `Initializer`).
- Python ≥ 3.10 is required; the database layer uses async SQLAlchemy with `asyncpg`.
- Database migrations are handled via a per-model `create_migrate()` pattern — Alembic is not used.
- Auth is Keycloak bearer tokens validated via JWKS (PyJWT); auth can be disabled for local dev with `CONSENT_MANAGER_AUTH_ENABLED=false`.
- Signing keys support Ed25519, ES256, and RS256; if no key is configured an ephemeral key is generated (receipts will not verify across restarts).
- The backend source tree is under `backend/src/openg2p_consent_manager/` and comprises modules for config, db, auth, models, schemas, services, controllers, app initializer, ASGI entrypoint, and a standalone expiry runner.
- Expiry runs as a standalone command (`python -m openg2p_consent_manager.expire`), intended for a Kubernetes CronJob; API pods remain stateless.
- The validation hot path lazily expires artefacts on read, preventing expired consents from being treated as active between CronJob ticks.
- All configuration uses the `CONSENT_MANAGER_` env prefix; the full list is in `backend/.env.example`.
- A Docker Compose file at the repo root runs the full stack (Postgres + service) for local development.
- FastAPI serves an interactive OpenAPI/Swagger UI at `/docs`.

## Terminology introduced

- **PDP (Policy Decision Point)** — the architectural role the Consent Manager fills; makes consent grant/deny decisions.
- `openg2p-fastapi-common` — shared OpenG2P base library providing `BaseService`, `BaseController`, and `Initializer` abstractions.
- `create_migrate()` — per-model migration helper used instead of Alembic.
- **CallerIdentity** — the auth abstraction representing the authenticated caller, extracted from the Keycloak bearer token.
- `require_role` — auth guard function enforcing role-based access within the service.
- **Consent expiry runner** (`expire.py`) — standalone process (not an in-process scheduler) that expires consent artefacts; designed to run as a Kubernetes CronJob.
- **Lazy expiry** — the validation hot path expires artefacts on read, ensuring expired consents are never honoured even between scheduled expiry runs.

## Cross-references

- Consent Manager service (source repository: `github.com/OpenG2P/consent-manager`)
- Consent Manager design / API Reference (sibling gitbook pages)
- Consent Manager deployment documentation
- `openg2p-fastapi-common` shared library
- Keycloak (identity provider / JWKS auth)
- PostgreSQL (database)

## Notes for synthesis

- The source explicitly states migrations do not use Alembic — worth surfacing in any entity page for the Consent Manager as a non-obvious design choice.
- The stateless-API-pods + CronJob-expiry split is a deliberate architectural decision (ops pods stay stateless); the lazy-expiry safety net on the hot path is its correctness guarantee — both points carry meaning not visible from the code alone.
- The `CONSENT_MANAGER_AUTH_ENABLED=false` dev escape hatch and the ephemeral-key behaviour are operationally significant and worth carrying into the entity page.
- The service layer names (crypto, partner, policy, receipt, verification, consent, lifecycle) hint at the domain model but are not elaborated here; the API Reference page is the canonical source for surface detail.
