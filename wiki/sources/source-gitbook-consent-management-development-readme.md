---
title: 'Consent Manager: Development Guide'
type: source
slug: source-gitbook-consent-management-development-readme
sources:
  - gitbook/consent-management/development/README.md
related:
  - concept-openg2p-stack
  - entity-openg2p-deployment
tags:
  - consent-management
  - development
  - fastapi
  - postgresql
  - deployment
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 2750c056892aa3838010b3afb52712c49e53df09c9b45360ae243c7f9247e940
source_urls:
  - 'https://docs.openg2p.org/latest/consent-management/development'
---
## Origin

GitBook page at `gitbook/consent-management/development/README.md` — the developer setup and technology stack reference for the Consent Manager service.

## Summary

The Consent Manager is a FastAPI service built on `openg2p-fastapi-common`, backed by PostgreSQL via async SQLAlchemy (`asyncpg`). It acts as the Policy Decision Point (PDP) for consent operations. The service uses Keycloak bearer tokens for authentication (validated via JWKS/PyJWT), Ed25519/ES256/RS256 cryptography for receipt signing, and gunicorn+uvicorn for serving. Consent expiry is deliberately offloaded to a standalone command intended for a Kubernetes CronJob, keeping API pods stateless. A lazy expiry check on the validation hot path ensures expired consents are never treated as active between CronJob ticks.

## Key claims

- The service framework is `openg2p-fastapi-common` (`BaseService` / `BaseController` / `Initializer` pattern), Python ≥ 3.10.
- Database migrations use a `create_migrate()` per-model approach — no Alembic.
- Authentication is Keycloak bearer tokens validated via JWKS (PyJWT); auth can be disabled for local dev via `CONSENT_MANAGER_AUTH_ENABLED=false`.
- Cryptographic signing uses the `cryptography` library with canonical-JSON signing; if no signing key is configured, an ephemeral key is generated (receipts won't verify across restarts).
- All configuration uses the `CONSENT_MANAGER_` env prefix.
- Consent expiry runs as a standalone process (`python -m openg2p_consent_manager.expire`) intended for a Kubernetes CronJob, not an in-process scheduler.
- The validation hot path lazily expires artefacts on read, so an expired consent is never treated as active even between CronJob ticks.
- The `backend/` layout organises code into `models/`, `schemas/`, `services/`, and `controllers/` subdirectories, plus `config.py`, `db.py`, `auth.py`, `app.py`, `main.py`, and `expire.py`.
- FastAPI serves an interactive OpenAPI/Swagger UI at `/docs`.

## Terminology introduced

- **PDP (Policy Decision Point)** — the role the Consent Manager plays; the service that decides whether a consent is valid and active.
- **`openg2p-fastapi-common`** — shared FastAPI base library providing `BaseService`, `BaseController`, and `Initializer` abstractions used across OpenG2P services.
- **`create_migrate()`** — per-model migration helper used in place of Alembic; OpenG2P-specific pattern.
- **`CallerIdentity`** — the auth abstraction in `auth.py` that wraps the Keycloak bearer token identity.
- **`require_role`** — role-enforcement helper in `auth.py`.
- **Canonical-JSON signing** — the signing scheme used for consent receipts, ensuring deterministic serialisation before cryptographic signing.
- **Ephemeral key** — a signing key generated at startup when none is configured; receipts signed with it cannot be verified across restarts.

## Cross-references

- Consent Manager service (the PDP described in the design documentation)
- OpenG2P FastAPI Common library (`openg2p-fastapi-common`)
- PostgreSQL (database backend)
- Keycloak (identity/auth provider, token issuer)
- Consent Manager API Reference (HTTP surface documentation)
- Consent Manager Deployment guide (operational configuration summary)
- Kubernetes CronJob (intended runtime for the expiry command)

## Notes for synthesis

- The stateless API pod + CronJob expiry split is an explicit architectural decision worth capturing in any entity page for the Consent Manager — it has implications for deployment shape and failure modes (expired consents accumulate if the CronJob stops running, mitigated by lazy expiry on the read path).
- The use of `create_migrate()` rather than Alembic is a non-obvious deviation from common Python practice; entity synthesis should flag this so operators know not to expect Alembic-style migration files.
- The ephemeral signing key behaviour is a sharp edge — receipts issued in dev without a configured key cannot be verified after restart. Worth noting in any operator-facing content.
