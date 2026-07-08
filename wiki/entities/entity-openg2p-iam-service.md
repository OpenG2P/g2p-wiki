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
  - staff-portal
  - keycloak
  - mosip
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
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

The OpenG2P IAM Service is a Python monorepo that handles authentication and identity management across OpenG2P portals. It serves three distinct roles: (1) brokering OAuth2 Authorization Code + OIDC login flows for staff, agent, and beneficiary portals against a configured identity provider (typically Keycloak); (2) issuing and validating the HTTP-only cookie sessions that keep portal users authenticated; and (3) creating and verifying cryptographic signatures via MOSIP KeyManager for outgoing and incoming partner API interfaces. It is the single point where browser sessions are established and where machine-to-machine API trust is enforced in the OpenG2P stack.

## Public surface

The repository publishes three independent FastAPI services, each with an `/auth/*` prefix. All three implement the same core OAuth2 handshake (discover providers → start transaction → callback → set cookies → profile/logout). The surfaces diverge in two meaningful ways:

- **Staff portal** (`iam-staff-portal-api`) is the richest surface: it adds `/identity-providers/get_provider_by_issuer` for dynamic IdP lookup, `/auth/get_logged_in_user` (a richer session object beyond the raw JWT principal), and a full `/user-access/*` group (described below). It also splits the OAuth callback into its own controller class, signalling heavier future extension.
- **Agent and beneficiary portals** (`iam-agent-portal-api`, `iam-bene-portal-api`) expose only the six-route auth surface: get providers, start transaction, direct redirect variant, callback, profile, logout. They carry no access-control layer.

One non-obvious difference: the agent portal sets `samesite="lax"` on its session cookies; the beneficiary portal omits `samesite` entirely; the staff portal's callback controller also omits it (defaulting to browser behaviour). This divergence is not documented and may affect cross-site flows differently per portal.

No OpenAPI spec file was present in the structural files. The controller `__init__.py` exports for the staff portal are the best entry point for the full route list.

## Data model

The staff portal is the only portal that owns persistent tables — agent and bene portals are stateless beyond the cookie. The staff access-control model has four tables:

- **StaffPortalApplication** — represents a registered OpenG2P application (e.g., Registry, PBMS). Identified by `application_mnemonic`, which corresponds to a Keycloak client ID. Carries display metadata (`icon_base64`, `order`, `application_url`) and an `active` soft-delete flag.
- **StaffRole** — a named role scoped to one application (`role_mnemonic` matches a Keycloak role name). Enables the IAM service to translate IdP-issued role claims into local permission resolution.
- **StaffApplicationPermission** — a permission atom identified by `permission_mnemonic`. Permissions are application-scoped and named as fine-grained capabilities.
- **StaffRolePermission** — the many-to-many join between `StaffRole` and `StaffApplicationPermission`. All four tables use `active` flags throughout; no hard-delete pattern is present.

The key non-FK relationship: `StaffPortalApplication.application_mnemonic` is the semantic bridge between the Keycloak client ID carried in the JWT `client_roles` claim and the local application record. The IAM service is not the authority for what roles exist in Keycloak — it mirrors role names as mnemonics and maps them to local permissions.

No migration files were present in the structural files. The SQLAlchemy model definitions are the authoritative schema source.

## Rationale

The monorepo split into `iam-core` (shared library) + three thin portal packages reflects the reality that all three portals run the same OAuth2 handshake against the same IdP, but produce sessions consumed by different browser contexts. Keeping the handshake in `iam-core` (with `AuthService`, `ProviderRepository`, Authlib OIDC integration, and token validator) means a single fix or IdP configuration change propagates everywhere. Portal packages are deployment boundaries, not logic boundaries.

The decision to use cookies (`X-Access-Token`, `X-ID-Token`) rather than returning tokens to the frontend directly reflects a security preference: `httponly` cookies are not readable by JavaScript, reducing XSS exposure. The documented trade-off is that cross-subdomain SSO requires either a shared parent-domain cookie (`auth_cookie_domain` config) or a frontend-held bearer token passed via `Authorization` header — both patterns are explicitly supported by the token validator dependency.

MOSIP KeyManager integration for signature operations is called out in the README but no source files for it were included in the structural files — this portion of the service is not further characterised here.

## State and lifecycle

The auth transaction is the primary lifecycle artefact:

**INITIATED** (state/nonce/code_verifier created, redirect URL returned) → **COMPLETED** (authorization code exchanged for access_token + id_token via IdP token endpoint) → **SESSION ACTIVE** (cookies set, browser redirected to portal) → **SESSION ENDED** (logout deletes cookies)

Transactions are ephemeral — they live only long enough to complete the PKCE handshake. No long-lived server-side session is stored; the session is entirely represented by the browser cookies and validated against the IdP's JWKS on each protected request.

Role-to-permission resolution results are cached (via `fastapi-cache` with configurable TTL in `cache_expire_seconds`) to avoid repeated database lookups on every protected request to `get_application_permissions_for_user`.

## Dependencies

**Internal (OpenG2P):**
- `iam-core` — shared auth library within this monorepo; not a separate running service
- `openg2p-fastapi-common` — base controller, DB engine, and common patterns used across the stack

**External:**
- OIDC Identity Provider — Keycloak in standard deployments; any OIDC-compliant provider is supported via the provider registry
- MOSIP KeyManager — for partner API signature creation and validation (structural files for this integration not available)
- PostgreSQL — backing store for the staff portal access-control tables (`StaffPortalApplication`, `StaffRole`, etc.)
- Cache backend — `fastapi-cache` for role resolution caching; specific backend (Redis or in-memory) not visible in provided files

## Cross-layer flows

- Staff portal SSO login (OAuth2 Authorization Code + PKCE, browser-initiated, sets HttpOnly cookies) — no flow page exists yet
- Cross-portal SSO via shared cookie domain or bearer token forwarding — no flow page exists yet
- Partner API signature creation/validation via MOSIP KeyManager — no flow page exists yet

## Deployment shape

Three independently deployable services emerge from this monorepo: `iam-staff-portal-api`, `iam-agent-portal-api`, and `iam-bene-portal-api`. Only the staff portal service requires a database (for access control). Agent and bene portals are stateless FastAPI processes. Helm charts and Dockerfiles were not present in the structural files provided.

Operators configure each portal service with: cookie settings (`auth_cookie_domain`, `auth_cookie_path`, `auth_cookie_httponly`, `auth_cookie_secure`, `auth_cookie_max_age`, `auth_cookie_set_expires`), IdP provider registry (persisted in `iam-core`), and for the staff portal, the cache TTL for role resolution.

## Where to read deeper

- `raw/repos/openg2p-iam-service/docs/staff-portal-sso-login-flow.md` — the most complete source: Mermaid sequence diagram of the full login flow, all API contracts with request/response shapes, and both cross-portal SSO strategies with code examples
- `raw/repos/openg2p-iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/user_access_controller.py` — full role-to-permission resolution logic; shows how JWT `client_roles` claims are mapped to local application permissions
- `raw/repos/openg2p-iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/__init__.py` — canonical list of all staff portal controllers and their exports
