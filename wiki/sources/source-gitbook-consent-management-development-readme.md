---
title: 'Consent Manager: Development README'
type: source
slug: source-gitbook-consent-management-development-readme
sources:
  - gitbook/consent-management/development/README.md
related:
  - source-gitbook-consent-management-readme
  - entity-consent-manager
tags:
  - consent-manager
  - development
  - fastapi
  - postgresql
  - gitlab
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: e9685047b5279dfce10994b1ef830f8f2623b57fb00083c7f80c82e92c4e2e32
source_urls:
  - 'https://docs.openg2p.org/latest/consent-management/development'
---
## Origin

GitBook page at `gitbook/consent-management/development/README.md` — the developer setup guide for the Consent Manager service.

## Summary

The Consent Manager is a FastAPI service built on `openg2p-fastapi-common`, backed by PostgreSQL via async SQLAlchemy. The canonical repository has migrated from GitHub to GitLab (`gitlab.com/openg2p/consent-manager`); the GitHub mirror is frozen and read-only with CI disabled. The service implements the Policy Decision Point (PDP) role and is structured under `backend/src/openg2p_consent_manager/` with distinct layers for models, schemas, services, and controllers. Consent expiry is handled out-of-process via a standalone command designed to run as a Kubernetes CronJob, keeping API pods stateless. All runtime configuration is driven by environment variables under the `CONSENT_MANAGER_` prefix.

## Key claims

- The authoritative source repository is `gitlab.com/openg2p/consent-manager`; the former `github.com/openg2p/consent-manager` is frozen, read-only, and has CI disabled.
- Framework is `openg2p-fastapi-common` (`BaseService` / `BaseController` / `Initializer`) with Python ≥ 3.10.
- Database is PostgreSQL accessed via async SQLAlchemy (`asyncpg`); migrations use `create_migrate()` per model rather than Alembic.
- Cryptographic signing uses the `cryptography` library supporting Ed25519, ES256, and RS256 with canonical-JSON signing.
- Auth is Keycloak bearer tokens validated via JWKS (PyJWT); can be disabled for local dev via `CONSENT_MANAGER_AUTH_ENABLED=false`.
- Serving stack is gunicorn with uvicorn workers; an interactive OpenAPI/Swagger UI is available at `/docs`.
- Consent expiry runs as a standalone `python -m openg2p_consent_manager.expire` command, intended for a Kubernetes CronJob — API pods do not run an in-process scheduler.
- The validation hot path lazily expires artefacts on read, so expired consents are never treated as active between CronJob ticks.
- If no signing key is configured, an ephemeral key is generated at startup — receipts will not verify across restarts.

## Terminology introduced

- **PDP (Policy Decision Point)** — the role this service fulfils; decides whether a consent exists and is valid for a given request.
- **`openg2p-fastapi-common`** — shared OpenG2P FastAPI base library providing `BaseService`, `BaseController`, and `Initializer` abstractions.
- **`CONSENT_MANAGER_` prefix** — the environment variable namespace for all service configuration.
- **`create_migrate()`** — per-model migration helper used instead of Alembic for schema management.
- **CallerIdentity** — the auth module's representation of an authenticated caller extracted from a Keycloak bearer token.

## Cross-references

- Consent Manager design document (describes the PDP architecture this development guide implements)
- Consent Manager API Reference (documents the HTTP surface exposed by the controllers listed in the repo layout)
- Consent Manager Deployment guide (summarises key operational configuration settings)
- openg2p-fastapi-common (the shared framework this service is built on)
- Keycloak (external IdP used for bearer token issuance and JWKS endpoint)

## Notes for synthesis

- The GitLab migration is a significant operational fact: any entity page for the Consent Manager must cite GitLab, not GitHub, as the source repository. The GitHub URL should be flagged as stale/frozen.
- The `expire.py` standalone runner pattern (stateless API pods + CronJob for expiry) is an architectural decision worth capturing in the entity page's Rationale section.
- The lazy-expiry-on-read safety net alongside the CronJob is a dual-mechanism design worth noting in the State and lifecycle section of the entity page.
- No Alembic — the `create_migrate()` pattern is unusual and may need a note in the entity's Data model or Rationale section for operators who expect standard migration tooling.
