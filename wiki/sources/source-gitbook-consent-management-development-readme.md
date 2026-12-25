---
title: 'Consent Manager: Development'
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
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: 3ce3084f3c150d6e01f5a7e0516ee04e401f2086675b1569de6e27791d78ebbd
source_urls:
  - >-
    https://docs.openg2p.org/platform/platform-services/consent-management/development
---
## Origin

GitBook documentation page at `gitbook/consent-management/development/README.md`, sourced from the OpenG2P consent-manager repository at https://github.com/OpenG2P/consent-manager.

## Summary

The Consent Manager is a FastAPI service built on `openg2p-fastapi-common`, backed by PostgreSQL via async SQLAlchemy. It serves as the Policy Decision Point (PDP) in the consent architecture. The document covers the technology stack (Python ≥ 3.10, gunicorn/uvicorn, Keycloak auth, Ed25519/ES256/RS256 cryptography), the repository layout across backend, UI, partner portal, deployment, and test directories, and instructions for local setup, testing, and configuration. Background expiry is handled by a standalone CronJob command rather than an in-process scheduler, keeping API pods stateless.

## Key claims

- The Consent Manager is a FastAPI service built on `openg2p-fastapi-common` using `BaseService`, `BaseController`, and `Initializer` abstractions.
- PostgreSQL is used via async SQLAlchemy (`asyncpg`); migrations use a `create_migrate()` per-model pattern rather than Alembic.
- Cryptography support covers Ed25519, ES256, and RS256 with canonical-JSON signing via the `cryptography` library.
- Authentication uses Keycloak bearer tokens validated via JWKS (PyJWT); `CONSENT_MANAGER_AUTH_ENABLED=false` disables staff token verification for local dev, but partner-portal tokens are always verified.
- If no signing key is configured, an ephemeral key is generated at startup — receipts will not verify across restarts.
- The backend module structure includes `services/` with ~14 named services (verification, policy, partner, crypto, receipt, consent, lifecycle, exchange, assisted, evidence, subject_auth, consent_record, master_data_client, composite_client) and `controllers/` with ~7 controller groups.
- Background consent expiry runs as a standalone command (`python -m openg2p_consent_manager.expire`) invoked by a Kubernetes CronJob, not an in-process scheduler.
- Tests require a real Postgres instance and wipe the target database; they are skipped if the database is unreachable.
- All configuration uses the `CONSENT_MANAGER_` environment variable prefix; [`backend/.env.example`](https://github.com/OpenG2P/consent-manager/blob/develop/backend/.env.example) is the authoritative list.
- Without a Partner Management URL configured, every `/validate` call fails closed; tests use an in-memory fake for PM.

## Terminology introduced

- **PDP (Policy Decision Point)** — the role the Consent Manager plays in the consent architecture; evaluates whether a data exchange request is permitted.
- **`openg2p-fastapi-common`** — shared OpenG2P Python library providing `BaseService`, `BaseController`, and `Initializer` base classes.
- **Canonical-JSON signing** — a deterministic JSON serialisation used as the input to cryptographic signing for consent receipts.
- **`CONSENT_MANAGER_AUTH_ENABLED`** — env flag to disable staff token verification in local development.
- **Expiry runner (`expire.py`)** — standalone script run by a Kubernetes CronJob to expire stale consent records without coupling expiry to API pod uptime.
- **Partner Consent Portal** — a separate frontend component housed in the same repository (`partner-portal/`).
- **Staff console** — a separate frontend component housed in the same repository (`ui/`).

## Cross-references

- Consent Manager design/architecture (described in the sibling `design/README.md` page)
- API Reference (`api/README.md`) — documents the HTTP surface
- Deployment guide (`deployment/README.md`) — Helm chart values for each configuration setting
- Partner Management service — integrated via `pm_policy_client` service and `PARTNER_MANAGEMENT_URL` config
- Keycloak — external identity provider used for bearer token auth in both staff and partner realms

## Notes for synthesis

- The service is split across multiple API audiences (staff and partner-portal), wired differently by `app.py`'s `Initializer` — synthesis of the entity page should capture this multi-audience surface structure.
- No Alembic; migration is per-model via `create_migrate()`. This is an unusual pattern worth noting in an entity page.
- The ephemeral signing key behaviour is a notable operational footgun: dev receipts silently become unverifiable across restarts.
- The `partner-portal` and `ui` front-ends live in the same repo as the backend — worth noting in the entity's deployment shape.
- The in-memory PM fake in tests implies the PM integration is tightly coupled enough to require a stub; worth flagging when documenting dependencies.

## Links in the source

- [https://github.com/OpenG2P/consent-manager](https://github.com/OpenG2P/consent-manager)
- [openg2p-fastapi-common](https://github.com/OpenG2P/openg2p-fastapi-common)
