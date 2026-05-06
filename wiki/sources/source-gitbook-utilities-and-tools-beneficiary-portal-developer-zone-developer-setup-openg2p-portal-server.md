---
title: 'OpenG2P Portal Server: Developer Setup'
type: source
slug: >-
  source-gitbook-utilities-and-tools-beneficiary-portal-developer-zone-developer-setup-openg2p-portal-server
sources:
  - >-
    gitbook/utilities-and-tools/beneficiary-portal/developer-zone/developer-setup/openg2p-portal-server.md
related: []
tags:
  - beneficiary-portal
  - portal-server
  - developer-setup
  - fastapi
  - installation
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: c11a186caeddb2c017355655fc99144b7e6672d7b6532364960dd770b2f2833b
source_urls:
  - >-
    https://docs.openg2p.org/latest/utilities-and-tools/beneficiary-portal/developer-zone/developer-setup/openg2p-portal-server
---
## Origin

GitBook page at `gitbook/utilities-and-tools/beneficiary-portal/developer-zone/developer-setup/openg2p-portal-server.md`, part of the Beneficiary Portal developer documentation.

## Summary

This page documents the installation and local development setup for the OpenG2P Portal Server, a FastAPI-based Python service that powers the Beneficiary (Self-Service) Portal. It requires Python 3.10+, PostgreSQL, and two companion repositories (`openg2p-fastapi-common` and `openg2p-portal-server`). Configuration is driven by a `.env` file that sets database credentials, port, auth cookie settings, and OIDC issuer/JWKS URLs. After installing dependencies and running database migrations, an optional SQL seed step inserts an OAuth provider record (pre-configured for eSignet/MOSIP OIDC) and sets a Base64-encoded private key for `private_key_jwt` client authentication. The server runs on port 8001 by default and exposes Swagger docs at `/docs`.

## Key claims

- The portal server is built on FastAPI and served via Uvicorn/Gunicorn.
- It depends on `openg2p-fastapi-common` and `openg2p-fastapi-auth` (both from the OpenG2P GitHub org), installed in development mode from source.
- The default port is `8001`; the OpenAPI root path is `/v1/selfservice`.
- Database migrations are run with `python3 main.py migrate`; the server starts with `python3 main.py run`.
- Authentication is OIDC-based; the `.env` references Keycloak (`keycloak.openg2p.org`) and eSignet (`esignet.openg2p.org`) as default issuers.
- The seed SQL inserts a single OAuth provider record for eSignet using the `oidc_auth_code` flow with `private_key_jwt` client authentication, PKCE enabled, and scopes `openid profile email`.
- The client private key is stored in the `auth_oauth_provider` table as a Base64-encoded value loaded from a PEM file.
- The token map field maps OIDC claims to portal user fields: `sub→user_id`, `name→name`, `email→email`, `phone_number→phone`, `birthdate→birthdate`, `gender→gender`, `address→address`, `picture→picture`, `individual_id→provider_unique_id`.
- Swagger UI is accessible at `http://localhost:8001/docs` or at the deployed path `https://<host>/v1/selfservice/docs`.

## Terminology introduced

- **openg2p-portal-server** — the FastAPI backend service for the Beneficiary/Self-Service Portal.
- **openg2p-fastapi-common** — shared FastAPI utilities library used across OpenG2P Python services.
- **openg2p-fastapi-auth** — shared authentication library providing OIDC/OAuth2 support for OpenG2P FastAPI services.
- **`private_key_jwt`** — OAuth 2.0 client authentication method where the client signs a JWT with its private key instead of sending a shared secret.
- **`oidc_auth_code`** — OIDC Authorization Code flow, used as the OAuth flow for the portal's eSignet provider record.
- **`auth_oauth_provider`** — PostgreSQL table that stores OAuth/OIDC provider configuration for the portal.
- **`PORTAL_AUTH_COOKIE_SECURE`** — env flag controlling whether the auth session cookie is set with the `Secure` attribute.

## Cross-references

- eSignet (MOSIP identity provider) — used as the default OIDC provider for beneficiary login
- Keycloak — listed as a secondary default OIDC issuer alongside eSignet
- MOSIP — referenced via ACR values (`mosip:idp:acr:*`) in the eSignet provider seed data
- openg2p-fastapi-common repository (`github.com/OpenG2P/openg2p-fastapi-common`)
- openg2p-portal-server repository (`github.com/OpenG2P/openg2p-portal-server`)
- Beneficiary Portal (the broader product this server backs)

## Notes for synthesis

- The seed SQL hard-codes `id=1` for the OAuth provider record; the synthesis pass for the portal entity should note this is a one-time seed, not idempotent.
- The callback URL in the seed (`http://selfservice17.openg2p.my/v1/selfservice/oauth2/callback`) appears to be a real but environment-specific test instance URL — not a generic placeholder.
- The `.env` example omits several fields that appear in the seed SQL (e.g., `client_private_key`, `g2p_id_type`), suggesting the private key is managed separately via the psql seed script, not via env vars.
- No Docker or Helm references appear in this page; deployment shape must be sourced elsewhere.
