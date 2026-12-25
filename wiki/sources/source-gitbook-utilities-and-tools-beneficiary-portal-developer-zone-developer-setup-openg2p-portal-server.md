---
title: 'Source: OpenG2P Portal Server — Developer Setup'
type: source
slug: >-
  source-gitbook-utilities-and-tools-beneficiary-portal-developer-zone-developer-setup-openg2p-portal-server
sources:
  - >-
    gitbook/utilities-and-tools/beneficiary-portal/developer-zone/developer-setup/openg2p-portal-server.md
related:
  - entity-openg2p-deployment
tags:
  - beneficiary-portal
  - portal-server
  - developer-setup
  - fastapi
  - authentication
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: c11a186caeddb2c017355655fc99144b7e6672d7b6532364960dd770b2f2833b
source_urls:
  - https://docs.openg2p.org/platform/portals-and-apps/beneficiary-portal/developer-zone/developer-setup/openg2p-portal-server
---
## Origin

GitBook page at `gitbook/utilities-and-tools/beneficiary-portal/developer-zone/developer-setup/openg2p-portal-server.md`, part of the Beneficiary Portal developer zone documentation.

## Summary

This source documents the local developer installation procedure for the OpenG2P Portal Server, a FastAPI-based backend for the beneficiary self-service portal. It covers system prerequisites, Python dependency installation from source (cloning `openg2p-portal-server` and `openg2p-fastapi-common`), environment configuration via a `.env` file, database migration, and an optional database seeding step that inserts a default OAuth provider record wired to an eSignet/MOSIP OIDC flow. The server runs on port 8001 by default and exposes Swagger docs at `/docs`. Authentication is JWT-based, with issuer and JWKS URLs configured externally to support multiple identity providers (Keycloak and eSignet shown as examples).

## Key claims

- The portal server is built on FastAPI with Uvicorn/Gunicorn and uses SQLAlchemy 2.x with PostgreSQL (both `psycopg2` and `asyncpg` drivers listed).
- Core shared libraries are `openg2p-fastapi-common` and `openg2p-fastapi-auth`, installed from source alongside the portal server.
- Environment configuration covers database connection, auth cookie security flag, OpenAPI root path (`/v1/selfservice`), and multi-issuer JWT validation via `PORTAL_AUTH_DEFAULT_ISSUERS` and `PORTAL_AUTH_DEFAULT_JWKS_URLS`.
- The default OAuth provider seeded into `auth_oauth_provider` uses the `oidc_auth_code` flow with `private_key_jwt` client authentication, targeting eSignet endpoints; a Base64-encoded RSA private key is stored in the `client_private_key` column.
- The OIDC scopes requested are `openid profile email`; token claims are mapped to portal user fields via a string map (`sub:user_id name:name ...`).
- The `extra_authorize_params` include MOSIP-specific ACR values for biometrics, generated-code, and linked-wallet authentication levels.
- Database migrations are run with `python3 main.py migrate`; the development server starts with `python3 main.py run`.

## Terminology introduced

- **openg2p-portal-server** — the FastAPI backend component of the Beneficiary Portal.
- **openg2p-fastapi-common / openg2p-fastapi-auth** — shared OpenG2P Python libraries providing common FastAPI utilities and authentication middleware.
- **auth_oauth_provider** — database table storing OAuth/OIDC provider configurations, including endpoints, credentials, and token field mappings.
- **private_key_jwt** — the client authentication method used; client authenticates to the token endpoint using a signed JWT rather than a client secret.
- **PORTAL_OPENAPI_ROOT_PATH** — env var setting the URL prefix under which the portal server is mounted (e.g., `/v1/selfservice`).
- **eSignet** — MOSIP's OIDC-compliant identity provider, used as the default authentication backend for the beneficiary portal.

## Cross-references

- Beneficiary Portal (self-service portal frontend)
- eSignet (MOSIP identity provider, OIDC token and userinfo endpoints)
- Keycloak (listed as an alternative/additional JWT issuer)
- openg2p-fastapi-common (shared Python library)
- openg2p-fastapi-auth (shared Python auth library)
- MOSIP (underlying identity platform; ACR values reference MOSIP-specific biometric levels)

## Notes for synthesis

- The seeding SQL includes a hardcoded example `g2p_portal_oauth_callback_url` pointing to a specific deployment (`selfservice17.openg2p.my`); this is example/dev data, not a canonical production URL.
- The source lists both `psycopg2` and `SQLAlchemy` twice in the dependency list (apparent duplication in the source doc).
- No information is given about how the portal server integrates with the Social Registry or other OpenG2P backend services — the source is purely a developer setup guide.
- The `PORTAL_AUTH_COOKIE_SECURE="false"` default suggests this setup is explicitly for local dev, not production.

## Links in the source

- [OpenG2P/openg2p-fastapi-common.git](https://github.com/OpenG2P/openg2p-fastapi-common.git)
- [OpenG2P/openg2p-portal-server.git](https://github.com/OpenG2P/openg2p-portal-server.git)
