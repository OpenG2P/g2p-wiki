---
title: IAM Service
type: entity
slug: entity-iam-service
commit_sha: eb6c3bd9ad36fed8db94c5de3b313b2276c1e76f
sources:
  - raw/repos/iam-service/docs/staff-portal-sso-login-flow.md
  - >-
    raw/repos/iam-service/iam-agent-portal-api/src/iam_agent_portal_api/controllers/auth_controller.py
  - >-
    raw/repos/iam-service/iam-bene-portal-api/src/iam_bene_portal_api/controllers/auth_controller.py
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
related: []
tags:
  - iam
  - auth
  - oidc
  - sso
  - portals
  - keycloak
  - fastapi
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/iam-service/blob/eb6c3bd9ad36fed8db94c5de3b313b2276c1e76f/docs/staff-portal-sso-login-flow.md
  - >-
    https://github.com/OpenG2P/iam-service/blob/eb6c3bd9ad36fed8db94c5de3b313b2276c1e76f/iam-agent-portal-api/src/iam_agent_portal_api/controllers/auth_controller.py
  - >-
    https://github.com/OpenG2P/iam-service/blob/eb6c3bd9ad36fed8db94c5de3b313b2276c1e76f/iam-bene-portal-api/src/iam_bene_portal_api/controllers/auth_controller.py
  - >-
    https://github.com/OpenG2P/iam-service/blob/eb6c3bd9ad36fed8db94c5de3b313b2276c1e76f/iam-staff-portal-api/src/iam_staff_portal_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/iam-service/blob/eb6c3bd9ad36fed8db94c5de3b313b2276c1e76f/iam-staff-portal-api/src/iam_staff_portal_api/controllers/auth_controller.py
  - >-
    https://github.com/OpenG2P/iam-service/blob/eb6c3bd9ad36fed8db94c5de3b313b2276c1e76f/iam-staff-portal-api/src/iam_staff_portal_api/controllers/identity_provider_controller.py
  - >-
    https://github.com/OpenG2P/iam-service/blob/eb6c3bd9ad36fed8db94c5de3b313b2276c1e76f/iam-staff-portal-api/src/iam_staff_portal_api/controllers/oauth_callback_controller.py
  - >-
    https://github.com/OpenG2P/iam-service/blob/eb6c3bd9ad36fed8db94c5de3b313b2276c1e76f/iam-staff-portal-api/src/iam_staff_portal_api/controllers/user_access_controller.py
---
## Purpose

IAM Service is OpenG2P's shared identity and access management layer, consumed by every portal in the stack — staff, agent, and beneficiary. It implements OAuth2 Authorization Code + PKCE with OIDC on top of Authlib, handles the browser-facing authentication handshake (redirect → callback → cookie set), validates incoming tokens on protected routes, and maintains server-side sessions to support server-initiated logout and backchannel logout. Beyond per-request auth, the staff portal variant also owns the portal application registry — the mechanism by which downstream products (registries, PBMS, etc.) self-register their dashboard tiles, roles, and permissions at install time rather than having those values hardcoded into IAM.

## Public surface

The repo is structured as `iam-core` (shared library) plus one API package per portal type (`iam-staff-portal-api`, `iam-agent-portal-api`, `iam-bene-portal-api`). Each portal API assembles its own FastAPI application from `iam-core` controller building blocks.

All three portal APIs expose the same `/auth/*` group (6 routes): providers list, start transaction, direct redirect, callback, profile, logout. The callback and profile endpoints are the two load-bearing ones — callback completes the code exchange and writes three cookies (`X-Access-Token`, `X-ID-Token`, `X-Session`); profile validates those cookies and returns the principal.

The staff portal API extends this with three additional groups:

- `/auth/*` additionally has `GET /auth/get_logged_in_user`, `GET /auth/logout` (OIDC end-session redirect), and `POST /auth/backchannel-logout` (server-push session invalidation).
- `/identity-providers/*` — one endpoint, `GET /identity-providers/get_provider_by_issuer`, for resolving a provider record from a JWT issuer claim.
- `/user-access/*` — four endpoints covering staff portal application registration (`POST /user-access/staff_portal_applications`) and permission/role queries for the authenticated user.

The self-registration endpoint on `/user-access/staff_portal_applications` is notable: it is the seam through which products like the social registry or farmer registry push their own tile metadata, roles, and permissions into IAM at install time. It is fully idempotent (upsert by `application_mnemonic`), which means re-installs and upgrades are safe to re-run.

Full route signatures are in `raw/repos/iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/`.

## Data model

IAM Service owns two distinct data domains that share one database but serve different purposes:

- **LoginProvider** — configured OIDC providers; stores the issuer, client credentials, discovery URL, and display metadata used to drive the auth flow. Looked up by `provider_id` at transaction start and by `issuer` claim at logout.
- **AuthTransaction** — short-lived in-flight state for an OAuth2 code exchange: `state`, `nonce`, `code_verifier`, and the original `redirect_uri`. Created at `start_authentication_transaction`, consumed (and effectively invalidated) at `callback`.
- **RefreshToken / Session** — durable record keyed by `session_id`; stores the refresh token issued by the IdP alongside the session cookie. Deleted on logout or backchannel-logout. This is what makes IAM's logout server-authoritative rather than purely client-side.
- **StaffPortalApplication** — one row per registered downstream product. `application_mnemonic` is the canonical join key and must match the product's Keycloak `client_id`; role-gating in the tile list resolves via this key.
- **StaffApplicationPermission** / **StaffRole** / **StaffRolePermission** — the access catalog pushed by each product at self-registration. Permissions are arbitrary `<resource>:<action>` strings; roles group permissions; the many-to-many between them is rebuilt on each self-registration call.

Migration files carry the authoritative column definitions; the relationships above are the non-FK meaning.

## Rationale

The `iam-core` shared library pattern means auth logic is written once and assembled into each portal API rather than duplicated. This is the primary reason for the monorepo structure — portal APIs are thin FastAPI applications that register `iam-core` controllers; the core handles all provider lookups, Authlib calls, token validation, and session management.

Server-side sessions (the `RefreshToken` table) exist specifically to support backchannel logout: when an IdP pushes a `logout_token` to `POST /auth/backchannel-logout`, the service can invalidate the session even if the browser never initiates a logout. Pure stateless JWT auth cannot do this.

The self-registration design on `POST /user-access/staff_portal_applications` reflects an install-time contract: each OpenG2P product owns its own access catalog definition and registers it into IAM on startup. This decouples IAM from knowing product-specific roles ahead of time and keeps upgrades clean (idempotent upsert, not manual SQL migrations).

The current cookie implementation writes host cookies (no explicit `domain` attribute). This is a known constraint: cross-subdomain SSO — e.g., `staff.openg2p.org` and `registry.openg2p.org` — requires either adding an `auth_cookie_domain` config pointing at a shared parent domain, or switching to frontend-held bearer tokens with `Authorization` headers. The token validator in `iam-core` already accepts both `X-Access-Token` cookie and `Authorization: Bearer` header, so the validator itself needs no change for the bearer-token SSO path.

## State and lifecycle

**Auth transaction lifecycle:**
`transaction created (state stored)` → `browser redirected to IdP` → `callback received (state validated, code exchanged)` → `tokens issued, session stored, cookies set, transaction consumed`

If the callback never arrives (e.g., user abandons), the transaction record ages out; no explicit cleanup is visible in the structural files.

**Session lifecycle:**
`session created (store_refresh_token on callback)` → `active (X-Session cookie present)` → `deleted` via one of three paths:
- User-initiated: `GET /auth/logout` (staff) or `POST /auth/logout` (agent/bene)
- Server-initiated: `POST /auth/backchannel-logout` push from IdP
- (Implicit expiry path not visible in structural files; `needs-review` for TTL handling)

**Staff portal application lifecycle:**
`unregistered` → `registered / active` (via self-registration at product install) → `disabled` (active=false upsert) — tile is still returned in the applications list but `disabled=true` and `application_url=null`.

## Dependencies

**Internal (other OpenG2P entities):**
- Consumed by every OpenG2P portal (social registry staff portal, PBMS, farmer registry, agent portals, beneficiary portals). The self-registration endpoint is called by registries at install time.

**External:**
- **OIDC Identity Provider** (Keycloak in standard deployments) — all auth transactions delegate to an external IdP. Provider metadata (including `end_session_endpoint`) is fetched dynamically via OIDC discovery.
- **PostgreSQL** — stores LoginProviders, AuthTransactions, Sessions/RefreshTokens, and the staff application access catalog.
- **Authlib** — handles PKCE code exchange and server metadata fetching.
- **`openg2p-fastapi-common`** — base controller, DB engine, and HTTP exception helpers.
- **`python-jose`** — JWT claim extraction (used in logout to read issuer from the access token before it is validated).

## Cross-layer flows

- Staff portal SSO login (browser → staff portal API → iam-core → IdP → callback → cookies) — no flow page exists yet
- Agent portal SSO login (same pattern, agent portal API variant) — no flow page exists yet
- Beneficiary portal SSO login (same pattern, bene portal API variant) — no flow page exists yet
- OIDC backchannel logout (IdP pushes logout token → staff portal API invalidates session) — no flow page exists yet
- Product self-registration (registry/PBMS calls `POST /user-access/staff_portal_applications` at install, IAM upserts access catalog) — no flow page exists yet

## Deployment shape

Python/FastAPI monorepo. Each portal type (`iam-staff-portal-api`, `iam-agent-portal-api`, `iam-bene-portal-api`) is a separately deployable package that imports `iam-core` as a library dependency. In practice, a deployment includes one running process per portal type served, all backed by the same PostgreSQL instance. Cookie security flags (`httponly`, `secure`, `samesite`) and the optional `auth_cookie_domain` are runtime configuration; defaults are conservative (no domain attribute, httponly).

Helm charts and Dockerfiles were not present in the ingested structural files.

## Where to read deeper

- `raw/repos/iam-service/docs/staff-portal-sso-login-flow.md` — end-to-end sequence diagram, API contracts for all six staff auth routes, and the cross-subdomain SSO options (shared parent-domain cookie vs bearer token)
- `raw/repos/iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/user_access_controller.py` — self-registration logic, upsert semantics, SERIAL sequence sync, and role/permission catalog rebuild
- `raw/repos/iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/auth_controller.py` — staff-specific auth: OIDC end-session redirect, backchannel logout handler, `requires_user` vs `requires_auth` decorator split
- `raw/repos/iam-service/iam-agent-portal-api/src/iam_agent_portal_api/controllers/auth_controller.py` and `raw/repos/iam-service/iam-bene-portal-api/src/iam_bene_portal_api/controllers/auth_controller.py` — agent and bene variants (identical surface, simpler logout — no OIDC end-session redirect)
