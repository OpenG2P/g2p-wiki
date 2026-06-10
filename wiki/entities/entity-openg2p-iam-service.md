---
title: OpenG2P IAM Service
type: entity
slug: entity-openg2p-iam-service
commit_sha: 2b3b8afe1dea259d1aacb78b1de604a61bb141fb
sources:
  - raw/repos/openg2p-iam-service/README.md
  - raw/repos/openg2p-iam-service/docs/staff-portal-sso-login-flow.md
  - >-
    raw/repos/openg2p-iam-service/iam-agent-portal-api/src/iam_agent_portal_api/controllers/auth_controller.py
  - >-
    raw/repos/openg2p-iam-service/iam-bene-portal-api/src/iam_bene_portal_api/controllers/auth_controller.py
  - >-
    raw/repos/openg2p-iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/__init__.py
  - >-
    raw/repos/openg2p-iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/auth_controller.py
  - >-
    raw/repos/openg2p-iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/identity_provider_controller.py
  - >-
    raw/repos/openg2p-iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/oauth_callback_controller.py
  - >-
    raw/repos/openg2p-iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/user_access_controller.py
related: []
tags:
  - iam
  - auth
  - oauth2
  - oidc
  - sso
  - keycloak
  - mosip
  - rbac
created: 2026-06-10T00:00:00.000Z
updated: 2026-06-10T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-iam-service/blob/2b3b8afe1dea259d1aacb78b1de604a61bb141fb/README.md
  - >-
    https://github.com/OpenG2P/openg2p-iam-service/blob/2b3b8afe1dea259d1aacb78b1de604a61bb141fb/docs/staff-portal-sso-login-flow.md
  - >-
    https://github.com/OpenG2P/openg2p-iam-service/blob/2b3b8afe1dea259d1aacb78b1de604a61bb141fb/iam-agent-portal-api/src/iam_agent_portal_api/controllers/auth_controller.py
  - >-
    https://github.com/OpenG2P/openg2p-iam-service/blob/2b3b8afe1dea259d1aacb78b1de604a61bb141fb/iam-bene-portal-api/src/iam_bene_portal_api/controllers/auth_controller.py
  - >-
    https://github.com/OpenG2P/openg2p-iam-service/blob/2b3b8afe1dea259d1aacb78b1de604a61bb141fb/iam-staff-portal-api/src/iam_staff_portal_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/openg2p-iam-service/blob/2b3b8afe1dea259d1aacb78b1de604a61bb141fb/iam-staff-portal-api/src/iam_staff_portal_api/controllers/auth_controller.py
  - >-
    https://github.com/OpenG2P/openg2p-iam-service/blob/2b3b8afe1dea259d1aacb78b1de604a61bb141fb/iam-staff-portal-api/src/iam_staff_portal_api/controllers/identity_provider_controller.py
  - >-
    https://github.com/OpenG2P/openg2p-iam-service/blob/2b3b8afe1dea259d1aacb78b1de604a61bb141fb/iam-staff-portal-api/src/iam_staff_portal_api/controllers/oauth_callback_controller.py
  - >-
    https://github.com/OpenG2P/openg2p-iam-service/blob/2b3b8afe1dea259d1aacb78b1de604a61bb141fb/iam-staff-portal-api/src/iam_staff_portal_api/controllers/user_access_controller.py
---
## Purpose

`openg2p-iam-service` is the authentication and authorisation backbone for all OpenG2P portals (staff, agent, beneficiary). It implements OAuth2 Authorization Code + OIDC login via Authlib, issues browser cookies carrying access and identity tokens, and provides a role-to-permission resolution layer consumed by downstream services. It additionally brokers cryptographic signature creation and validation through MOSIP KeyManager for outgoing and incoming Partner interface calls. The repo is a monorepo: a shared `iam-core` library holds all auth orchestration, and thin portal-specific packages (`iam-staff-portal-api`, `iam-agent-portal-api`, `iam-bene-portal-api`) wrap it with portal-aware configuration and, in the staff case, an extended RBAC surface.

## Public surface

Each portal package exposes a uniform set of ~6 routes under the `/auth` prefix: list available login providers, start an auth transaction (returns provider redirect URL), server-side redirect shortcut, handle the OIDC callback (exchanges code for tokens and sets cookies), retrieve the authenticated user profile, and logout (deletes cookies). No machine-readable OpenAPI spec was present in the ingested files.

The staff portal adds two controller groups beyond the shared auth set:

- `/identity-providers/get_provider_by_issuer` — looks up a configured identity provider by its issuer URL, used by downstream services that need to resolve provider metadata at runtime.
- `/user-access/*` — three endpoints that resolve which portal applications are visible to the current user, which permissions they hold across those applications, and a bulk role-to-permissions resolver. These are the RBAC query surface consumed by every OpenG2P portal at page load.

Token validation accepts either an `Authorization: Bearer` header or the `X-Access-Token` cookie, so the surface is usable from both browser (cookie) and server-to-server (header) callers without configuration changes.

## Data model

The staff portal owns a local RBAC graph: **applications** (portal mnemonics that map to Keycloak client IDs), **roles** (mnemonics that map to Keycloak client roles in the JWT), **permissions** (fine-grained action strings), and two join tables that wire roles to applications and roles to permissions. Role-to-permission lookups are cached with a configurable TTL to avoid repeated DB round-trips per request.

`iam-core` owns transient auth-transaction state: per-transaction `state`, `nonce`, and `code_verifier` created at `start_authentication_transaction` and consumed at callback. These are short-lived and do not persist beyond the OIDC handshake.

No migration files were present in the ingested files. Model structure is inferred from controller query patterns in `raw/repos/openg2p-iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/user_access_controller.py`.

## Rationale

Extracting a shared `iam-core` library rather than duplicating auth logic in each portal avoids divergence in token validation rules and Authlib wiring across three portal codebases. The portal packages become thin configuration shells; all security-sensitive code lives in one auditable place.

Cookie-based auth (`X-Access-Token` + `X-ID-Token`) was chosen over a pure bearer-token-in-frontend pattern to enable browser-driven SSO without requiring the frontend to store or manage tokens. The trade-off is a deployment constraint: because cookies are currently written without an explicit `domain` attribute, cross-subdomain SSO requires a config change to set `auth_cookie_domain` to a shared parent domain (e.g., `.openg2p.org`). The docs call this out explicitly and provide the alternative of frontend-held bearer tokens for deployments where subdomains cannot be unified.

The agent and staff portals set `samesite="lax"` on auth cookies; the beneficiary portal omits `samesite`, which is a minor inconsistency worth reviewing for cross-site flow safety.

## State and lifecycle

The OIDC authorization code flow introduces a short-lived transaction lifecycle:

1. **Initiated** — `start_authentication_transaction` creates `state`, `nonce`, `code_verifier` and returns the provider authorize URL.
2. **Redirected** — browser navigates to IdP; transaction lives in transient store keyed by `state`.
3. **Callback received** — IdP redirects back with `code` + `state`; `complete_authentication_transaction` validates state and nonce.
4. **Tokens exchanged** — Authlib calls the provider token endpoint; receives `access_token`, `id_token`, and `expires_in`.
5. **Cookies set** — `X-Access-Token` and `X-ID-Token` written as `httponly` cookies; browser redirected to the original `redirect_uri`.
6. **Session active** — subsequent requests carry cookies; token validator checks issuer, audience, and JWKS signature (or introspects, depending on provider config).
7. **Logout** — cookies deleted; no server-side session to revoke (stateless JWT model).

## Dependencies

**Internal (OpenG2P)**:
- `iam-core` — shared auth orchestration library within this monorepo; not a separate deployed service.
- MOSIP KeyManager — external call for Partner interface signature creation and validation (implementation not visible in ingested files).
- `openg2p-fastapi-common` — base controller and DB engine abstractions shared across OpenG2P Python services.

**External**:
- OIDC-compatible identity provider (Keycloak is the documented example; any OIDC-compliant IdP is supported via provider configuration).
- PostgreSQL — backing store for the RBAC tables owned by the staff portal.
- `fastapi-cache` — used for caching role-to-permission lookups with a configurable TTL.

## Cross-layer flows

- Staff portal SSO login: browser → staff portal `/auth/start_authentication_transaction` → IdP → `/auth/callback` → cookies set → protected downstream APIs — no flow page exists yet.
- RBAC permission resolution: portal page load → `/user-access/get_application_permissions_for_user` → role-to-permission DB traversal → downstream service permission check — no flow page exists yet.
- Partner interface signature flow: outgoing partner call → MOSIP KeyManager signature creation; incoming partner call → MOSIP KeyManager signature validation — no flow page exists yet.

## Deployment shape

Three FastAPI services, one per portal audience, each in its own package under the monorepo. All share the `iam-core` library at install time. The staff portal service carries a PostgreSQL dependency for its RBAC tables; agent and beneficiary portals appear stateless beyond the transient auth-transaction store in `iam-core`. No Dockerfile, helm chart, or docker-compose was present in the ingested files.

## Where to read deeper

- `raw/repos/openg2p-iam-service/docs/staff-portal-sso-login-flow.md` — sequence diagram, full API contract for staff auth endpoints, SSO cookie domain options with code examples.
- `raw/repos/openg2p-iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/user_access_controller.py` — RBAC resolution logic: how `client_roles` from the JWT maps to applications, roles, permissions.
- `raw/repos/openg2p-iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/auth_controller.py` — staff auth surface including the `get_logged_in_user` endpoint not present in other portals.
- `raw/repos/openg2p-iam-service/iam-agent-portal-api/src/iam_agent_portal_api/controllers/auth_controller.py` and `iam-bene-portal-api/…/auth_controller.py` — agent and beneficiary variants; note `samesite` cookie attribute differences versus the staff portal.
