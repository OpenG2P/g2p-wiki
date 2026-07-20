---
title: IAM Service
type: entity
slug: entity-iam-service
commit_sha: 947f58f1b04920854189aa65c8b9c99ff708da39
sources:
  - raw/repos/iam-service/docs/staff-portal-sso-login-flow.md
  - >-
    raw/repos/iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/__init__.py
  - >-
    raw/repos/iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/auth_controller.py
  - >-
    raw/repos/iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/identity_provider_controller.py
  - >-
    raw/repos/iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/oauth_callback_controller.py
  - >-
    raw/repos/iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/user_access_controller.py
  - >-
    raw/repos/iam-service/iam-agent-portal-api/src/iam_agent_portal_api/controllers/auth_controller.py
  - >-
    raw/repos/iam-service/iam-bene-portal-api/src/iam_bene_portal_api/controllers/auth_controller.py
related: []
tags:
  - iam
  - auth
  - oidc
  - oauth2
  - sso
  - portals
  - python
  - fastapi
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/iam-service/blob/947f58f1b04920854189aa65c8b9c99ff708da39/docs/staff-portal-sso-login-flow.md
  - >-
    https://github.com/OpenG2P/iam-service/blob/947f58f1b04920854189aa65c8b9c99ff708da39/iam-staff-portal-api/src/iam_staff_portal_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/iam-service/blob/947f58f1b04920854189aa65c8b9c99ff708da39/iam-staff-portal-api/src/iam_staff_portal_api/controllers/auth_controller.py
  - >-
    https://github.com/OpenG2P/iam-service/blob/947f58f1b04920854189aa65c8b9c99ff708da39/iam-staff-portal-api/src/iam_staff_portal_api/controllers/identity_provider_controller.py
  - >-
    https://github.com/OpenG2P/iam-service/blob/947f58f1b04920854189aa65c8b9c99ff708da39/iam-staff-portal-api/src/iam_staff_portal_api/controllers/oauth_callback_controller.py
  - >-
    https://github.com/OpenG2P/iam-service/blob/947f58f1b04920854189aa65c8b9c99ff708da39/iam-staff-portal-api/src/iam_staff_portal_api/controllers/user_access_controller.py
  - >-
    https://github.com/OpenG2P/iam-service/blob/947f58f1b04920854189aa65c8b9c99ff708da39/iam-agent-portal-api/src/iam_agent_portal_api/controllers/auth_controller.py
  - >-
    https://github.com/OpenG2P/iam-service/blob/947f58f1b04920854189aa65c8b9c99ff708da39/iam-bene-portal-api/src/iam_bene_portal_api/controllers/auth_controller.py
---
## Purpose

IAM Service is the shared authentication and authorisation backbone for all OpenG2P portals. It provides OAuth2 Authorization Code + OIDC login, session management, and a self-registering application-permission catalog for the staff portal. The repo is a monorepo: a shared `iam-core` library carries all the reusable auth logic (OIDC client, token validation, decorators, schemas), and three thin FastAPI applications — `iam-staff-portal-api`, `iam-agent-portal-api`, and `iam-bene-portal-api` — each surface that logic with audience-specific configuration for their respective user populations (staff/operators, field agents, and beneficiaries).

## Public surface

Each portal API exposes an `/auth/*` group with a consistent shape: retrieve configured providers, start an OIDC transaction, handle the callback (setting cookies), fetch the validated user profile, and log out. The staff portal is a superset: it additionally supports backchannel logout (IdP-initiated session termination), an `/identity-providers/` lookup endpoint, and a `/user-access/` group for the staff portal application registry.

Two auth decorators govern all protected routes: `@requires_auth` validates the incoming JWT (from `Authorization: Bearer` header or `X-Access-Token` cookie) and populates `request.state.auth`; `@requires_user` goes further and enriches the request state with a resolved user object. The former is used for raw claims access; the latter for richer application-level identity.

The non-obvious endpoint worth highlighting is `POST /user-access/staff_portal_applications`. This is the **self-registration** entry point: a product (e.g. social-registry, farmer-registry) calls this at install time to declare its portal tile (URL, icon, ordering), its permission catalog, and its role-to-permission mappings. The staff portal navigation is not hardcoded in IAM — it is populated dynamically by whatever applications have registered themselves. The `application_mnemonic` must equal the application's Keycloak `client_id` so that role-gating (`get_staff_portal_applications` returns apps the calling user actually has a role for) resolves correctly.

Full route lists are in the controller `__init__.py` files under each portal package.

## Data model

IAM Service owns two logical data domains:

**Auth provider configuration** — OIDC login providers (issuer URL, client credentials, display metadata, `default_redirect_uri`) stored in the database and queried at runtime via `ProviderRepository`. Multiple providers can be active simultaneously; the portal frontend lists them and the user picks one.

**Staff portal access catalog** — four tables managed by the staff portal:
- `StaffPortalApplication` — one row per registered application; carries tile metadata (URL, icon, order, active flag) and a `is_self_registered` flag distinguishing dynamically registered apps from any manually seeded ones.
- `StaffApplicationPermission` — permission mnemonics owned by an application (e.g. `registry:read`, `pbms:approve`).
- `StaffRole` — named roles per application, with mnemonics that must match Keycloak client roles.
- `StaffRolePermission` — many-to-many between roles and permissions; rebuilt on every self-registration call to stay in sync with whatever the application declares.

**Sessions** — server-side refresh token records keyed by `session_id` (stored as a cookie). Created on callback, deleted on logout or backchannel logout. This enables revocation without expiry-only token management.

Point at the DB migration files under `iam-core` and `iam-staff-portal-api` for column-level detail.

## Rationale

The monorepo split between `iam-core` (library) and three portal APIs is a deliberate reuse strategy: the OIDC dance, Authlib integration, token validation logic, and decorators live once in `iam-core` and are imported by all portals. The per-portal FastAPI apps are thin shells that wire `iam-core` to portal-specific routes, cookie settings, and CORS rules. This avoids duplicating auth logic across repositories while still allowing each portal to have different OIDC audiences, provider lists, and cookie domains.

The self-registration pattern for staff portal applications (`POST /user-access/staff_portal_applications`) inverts the usual dependency: rather than IAM knowing about Registry or PBMS at deploy time, those products push their catalog into IAM at install time. This makes IAM independent of the product landscape — adding a new module doesn't require an IAM schema migration or a hardcoded tile. The tradeoff is that IAM's DB becomes a runtime rendezvous point for product metadata.

Cookie-based sessions with server-side refresh token storage (rather than stateless JWT-only) was chosen to enable explicit revocation — both user-initiated logout and backchannel logout from the IdP can invalidate a session immediately by deleting the server-side record.

## State and lifecycle

**Authentication transaction** (in-flight state, likely in DB or cache keyed by `state` value):
- `INITIATED` — `start_authentication_transaction` called; `state`, `nonce`, and `code_verifier` generated; user browser redirected to IdP.
- `COMPLETED` — callback received with matching `state`; code exchanged for tokens via Authlib; cookies set; server-side refresh token created.

**Session**:
- `ACTIVE` — after callback; `X-Access-Token`, `X-ID-Token`, and session cookies present.
- `REVOKED` — after user logout (`GET /auth/logout` on staff portal, `POST /auth/logout` on agent/bene) or backchannel logout (`POST /auth/backchannel-logout`); server-side refresh token deleted and auth cookies cleared.

**Staff portal application registration**:
- `REGISTERED` — application has called `POST /user-access/staff_portal_applications`; tile visible to users with matching Keycloak client roles.
- `INACTIVE` — `active: false` in registration payload; tile exists in DB but is not served to frontends.

## Dependencies

**Internal (OpenG2P):**
- `openg2p-fastapi-common` — base controller, DB engine abstraction, standard HTTP error types; every portal API and `iam-core` itself depends on it.

**External:**
- **OIDC-compliant IdP** (Keycloak in practice) — all authentication is delegated; IAM Service never holds or verifies passwords.
- **PostgreSQL** — provider configuration, staff portal access catalog, server-side session/refresh-token records.
- **Authlib** — Python OAuth2/OIDC client library used for PKCE flow, token exchange, and JWKS-backed validation.
- **fastapi-cache** — response caching on role/permission lookup endpoints to reduce DB load.

## Cross-layer flows

- Staff Portal SSO login (OAuth2 PKCE, `iam-core` → IdP → callback → cookies) — no flow page exists yet.
- Backchannel logout from IdP terminating active staff sessions — no flow page exists yet.
- Application self-registration at product install time (Registry/PBMS → `POST /user-access/staff_portal_applications`) — no flow page exists yet.

## Deployment shape

Three FastAPI services, one per portal type (staff, agent, beneficiary), all sharing a single PostgreSQL database. `iam-core` is a Python library package imported at build time, not a deployed service. Configuration is environment-variable-driven (cookie domain, OIDC provider URLs, DB DSN, cache backend). The staff portal API has a larger footprint than the other two due to the `/user-access/` controller group and its cache layer.

See the Helm chart and Dockerfile under each portal package for values.

## Where to read deeper

- `raw/repos/iam-service/docs/staff-portal-sso-login-flow.md` — sequence diagram and API contract for the full OIDC login flow; also documents cookie-domain SSO strategy for multi-host deployments.
- `raw/repos/iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/user_access_controller.py` — self-registration logic, upsert semantics, sequence-sync workaround for seeded DBs.
- `raw/repos/iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/auth_controller.py` — staff-portal logout flow including OIDC end-session redirect and backchannel logout handler.
- `raw/repos/iam-service/iam-agent-portal-api/src/iam_agent_portal_api/controllers/auth_controller.py` and `iam-bene-portal-api/…/auth_controller.py` — agent and beneficiary portal variants (simpler: no backchannel logout, no `/user-access/`).
- DB migration files under `iam-core` and `iam-staff-portal-api` — authoritative schema for provider config, access catalog, and session tables.
