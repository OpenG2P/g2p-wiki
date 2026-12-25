---
title: OpenG2P IAM
type: entity
slug: entity-iam
commit_sha: e2b8d0ca91367f6a6f852a16391fd744de2f1f4e
sources:
  - raw/repos/iam/docs/staff-portal-sso-login-flow.md
  - raw/repos/iam/iam-core/src/iam_core/controllers/__init__.py
  - raw/repos/iam/iam-core/src/iam_core/controllers/access.py
  - raw/repos/iam/iam-core/src/iam_core/controllers/auth.py
  - raw/repos/iam/iam-core/src/iam_core/controllers/issuer.py
  - raw/repos/iam/iam-staff-api/src/iam_staff_api/controllers/__init__.py
  - raw/repos/iam/iam-staff-api/src/iam_staff_api/controllers/agencies.py
  - >-
    raw/repos/iam/iam-staff-api/src/iam_staff_api/controllers/application_access.py
  - raw/repos/iam/iam-staff-api/src/iam_staff_api/controllers/applications.py
  - raw/repos/iam/iam-staff-api/src/iam_staff_api/controllers/data_policy.py
  - raw/repos/iam/iam-staff-api/src/iam_staff_api/controllers/login_providers.py
  - raw/repos/iam/iam-staff-api/src/iam_staff_api/controllers/user_access.py
  - raw/repos/iam/iam-agent-api/src/iam_agent_api/controllers/policies.py
  - raw/repos/iam/iam-agent-api/src/iam_agent_api/controllers/users.py
  - raw/repos/iam/iam-bene-api/src/iam_bene_api/controllers/auth_controller.py
  - raw/repos/iam/iam-partner-api/src/iam_partner_api/controllers/agencies.py
related: []
tags:
  - iam
  - auth
  - sso
  - oidc
  - rbac
  - agency
  - keycloak
  - fastapi
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/iam/blob/e2b8d0ca91367f6a6f852a16391fd744de2f1f4e/docs/staff-portal-sso-login-flow.md
  - >-
    https://github.com/OpenG2P/iam/blob/e2b8d0ca91367f6a6f852a16391fd744de2f1f4e/iam-core/src/iam_core/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/iam/blob/e2b8d0ca91367f6a6f852a16391fd744de2f1f4e/iam-core/src/iam_core/controllers/access.py
  - >-
    https://github.com/OpenG2P/iam/blob/e2b8d0ca91367f6a6f852a16391fd744de2f1f4e/iam-core/src/iam_core/controllers/auth.py
  - >-
    https://github.com/OpenG2P/iam/blob/e2b8d0ca91367f6a6f852a16391fd744de2f1f4e/iam-core/src/iam_core/controllers/issuer.py
  - >-
    https://github.com/OpenG2P/iam/blob/e2b8d0ca91367f6a6f852a16391fd744de2f1f4e/iam-staff-api/src/iam_staff_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/iam/blob/e2b8d0ca91367f6a6f852a16391fd744de2f1f4e/iam-staff-api/src/iam_staff_api/controllers/agencies.py
  - >-
    https://github.com/OpenG2P/iam/blob/e2b8d0ca91367f6a6f852a16391fd744de2f1f4e/iam-staff-api/src/iam_staff_api/controllers/application_access.py
  - >-
    https://github.com/OpenG2P/iam/blob/e2b8d0ca91367f6a6f852a16391fd744de2f1f4e/iam-staff-api/src/iam_staff_api/controllers/applications.py
  - >-
    https://github.com/OpenG2P/iam/blob/e2b8d0ca91367f6a6f852a16391fd744de2f1f4e/iam-staff-api/src/iam_staff_api/controllers/data_policy.py
  - >-
    https://github.com/OpenG2P/iam/blob/e2b8d0ca91367f6a6f852a16391fd744de2f1f4e/iam-staff-api/src/iam_staff_api/controllers/login_providers.py
  - >-
    https://github.com/OpenG2P/iam/blob/e2b8d0ca91367f6a6f852a16391fd744de2f1f4e/iam-staff-api/src/iam_staff_api/controllers/user_access.py
  - >-
    https://github.com/OpenG2P/iam/blob/e2b8d0ca91367f6a6f852a16391fd744de2f1f4e/iam-agent-api/src/iam_agent_api/controllers/policies.py
  - >-
    https://github.com/OpenG2P/iam/blob/e2b8d0ca91367f6a6f852a16391fd744de2f1f4e/iam-agent-api/src/iam_agent_api/controllers/users.py
  - >-
    https://github.com/OpenG2P/iam/blob/e2b8d0ca91367f6a6f852a16391fd744de2f1f4e/iam-bene-api/src/iam_bene_api/controllers/auth_controller.py
  - >-
    https://github.com/OpenG2P/iam/blob/e2b8d0ca91367f6a6f852a16391fd744de2f1f4e/iam-partner-api/src/iam_partner_api/controllers/agencies.py
input_hash: 5a2c84a77bb89ec7fb97c8dced8cd2528bac566646f95c8233444e46d4da6fca
---
## Purpose

OpenG2P IAM is the identity and access management backbone for the OpenG2P platform. It provides OAuth2/OIDC-based authentication for three distinct user populations — staff (admin/registry operators), agents (field workers in agencies), and beneficiaries — plus a machine-to-machine API for partner systems to onboard agencies programmatically. Beyond login, it owns the RBAC catalog (roles, permissions, data policies) that all downstream OpenG2P services consult to gate their own operations, and it maintains an application registry that lets services like registries self-register their portal tiles and permission catalogs at install time rather than requiring pre-configuration in IAM.

## Public surface

The repo is a monorepo exposing four independently deployable FastAPI services, each consuming shared code from an internal `iam-core` library package:

- **iam-staff-api** — ~40 POST endpoints across 7 controller groups: agencies, applications, application_access (roles/permissions), data_policy, login_providers, users, user_access. All staff routes are gated by `@require_permissions({"resource:action"})`. Two GET endpoints exist in `user_access` (staff portal application list and user permissions). Some routes are deliberately commented out in source — `create_permission`, `delete_application`, and `create/delete_login_provider` — reducing the exposed staff surface compared to what the codebase can support.
- **iam-agent-api** — ~12 POST endpoints across 2 controller groups: users (agent CRUD, agency lookup, role/policy assignment) and data-policies (read-only subset). Gated by `@requires_auth` plus an `agency_id_from_request` / `require_agency_admin` check derived from the token. The roles-menu handler exists but its route registration is commented out.
- **iam-bene-api** — auth flow only: get providers, start transaction, callback, get profile, logout. No RBAC management surface.
- **iam-partner-api** — 2 POST endpoints under `/partner`: create agency, create agency admin. Auth is not token-based; it uses a request signature verification scheme (`require_partner_signature`), making this a machine-to-machine surface for external partners.

All four portals share the same `AuthController` from `iam-core`, parameterised by `application_type` to scope provider lookups to the right audience. The core library also exposes two unauthenticated service-to-service endpoints: `POST /data-policies/evaluate_expression` and `POST /user-access/get_permissions_for_roles`, which downstream services call to resolve policy expressions and permission sets without hitting Keycloak directly at request time.

The API shape is RPC-style throughout — operation names as path segments (e.g. `get_all_policies`, `start_authentication_transaction`) rather than REST resources and HTTP verbs. Full route detail lives in the controller `__init__.py` files listed in Where to read deeper.

## Data model

IAM owns the following key entities:

- **Application** — a registered portal or service (staff type or agent/agency type). Carries the tile metadata (URL, icon, description, ordering) surfaced in the staff portal launcher, plus `is_registry` flag, `staff_api_url`, and `agent_api_url` for BFF call routing. Applications of type AGENT are agencies; they also carry Keycloak client sync state (`client_status`, `group_status`).
- **LoginProvider** — an OIDC provider configuration, scoped by `application_type`. Each portal audience draws from its own provider pool, enforced at the controller level.
- **Role / Permission / RolePermission** — RBAC catalog owned per application. Roles and their permission mappings are upserted by downstream services at install time via the self-registration endpoint.
- **User** — an IAM user record that mirrors to Keycloak, carrying `agency_id` affiliation for agent users and a `sync_status` / `SyncAction` to track pending Keycloak operations.
- **DataPolicy** — named policy rules for agency-scoped data access, stored as Keycloak role mnemonics using prefixes: `AGC_<agency>_<name>` for agency-level policies, `AGT_<name>` for agent-level, `DP_<name>` for general data policies. These roles land on specific Keycloak clients and are evaluated by downstream registries at query time.
- **RefreshToken / Session** — server-side refresh token store keyed by session ID, enabling backchannel logout and server-controlled session invalidation.

Non-FK relationships of note: Application.application_mnemonic must equal the application's Keycloak client_id, because the auth principal's `client_roles` map is keyed by client_id and the staff portal launcher's access check compares against mnemonics directly.

Schema detail: migration files are not present in the provided structural files; read the Alembic migrations in `iam-core/src/iam_core/` for column definitions and FK constraints.

## Rationale

The `iam-core` shared library pattern exists because all three portal types (staff, agent, beneficiary) need the same OAuth2/OIDC flow — same state machine, same Authlib integration, same cookie-setting logic. Rather than duplicating or microservice-splitting auth, the monorepo surfaces it as an importable package, with the `application_type` constructor parameter as the only differentiation point. This keeps the callback handler, token validation, and SSO cookie logic in one place while letting each portal mount its own controller prefix and add its own management endpoints.

Async Keycloak sync (`SyncStatus.PENDING → SYNCED`) decouples API responses from Keycloak's provisioning latency. Agency creation returns immediately with `client_status=PENDING`; a background worker completes the Keycloak client and group operations asynchronously. This is architecturally significant because it means callers must poll or wait for `group_status=SYNCED` before attempting downstream operations (e.g. creating agency admins).

The self-registration endpoint (`POST /user-access/staff_portal_applications`) means IAM holds no hardcoded knowledge of which registries or services exist. Each service pushes its own tile, roles, and permissions catalog at install time — idempotent via upsert by mnemonic. This allows multiple co-deployed instances of the same product (e.g. two farmer registries) to coexist using distinct mnemonics. The deliberate removal of create/delete routes for permissions and login providers (visible as commented-out route registrations) reflects a policy decision to manage those through controlled channels rather than the UI.

## State and lifecycle

**Agency provisioning** (Application of type AGENT):

```
CREATE → client_status=PENDING, group_status=PENDING
         ↓ (Keycloak worker creates OAuth2 client)
         client_status=SYNCED
         ↓ (Keycloak worker creates user group)
         group_status=SYNCED  ← only now can agency admins be created
```

**User sync**:

```
CREATE → sync_status=PENDING, sync_action=CREATE
         ↓ (Keycloak worker creates user, assigns client roles)
         sync_status=SYNCED
UPDATE → sync_status=PENDING, sync_action=UPDATE
DELETE → sync_status=PENDING, sync_action=DELETE
```

**Auth session** (browser-facing):
```
(no session) → start_authentication_transaction → state+nonce stored, browser → IdP
              → callback: code exchanged, tokens stored as cookies (X-Access-Token, X-ID-Token, session cookie)
              → logout / backchannel-logout: cookies cleared, server-side refresh token deleted
```

The backchannel logout endpoint (`POST /auth/backchannel-logout`) enables IdP-initiated session termination, which is non-obvious from the client-facing flow.

## Dependencies

**Internal (OpenG2P stack):**
- `openg2p_fastapi_common` — base controller, session management, error types. All controllers extend `BaseController` from this library.
- Downstream registries and portals depend on IAM's `iam-core` for the `@requires_auth` / `@require_permissions` decorators and the access evaluation endpoints.

**External:**
- **Keycloak** — primary IdP and user/role/group store. IAM maintains a local mirror of users, roles, and groups in PostgreSQL, syncing asynchronously to Keycloak. Authlib handles OIDC flows; python-jose handles JWT validation.
- **PostgreSQL** — async SQLAlchemy (via `get_async_session_maker`). All four service packages share the same schema owned by `iam-core`.
- **fastapi-cache** — used in `user_access` for caching role lookups (`role_cache_key`).

## Cross-layer flows

- Staff portal SSO login (OAuth2 Authorization Code + OIDC via Authlib, shared `AuthController`, cookie-based session) — no flow page exists yet
- Agency creation and Keycloak async provisioning flow — no flow page exists yet
- Application self-registration (registry installs, pushes role catalog to IAM) — no flow page exists yet
- Partner-initiated agency onboarding via signed API — no flow page exists yet
- Service-to-service permission evaluation (downstream registry calls `/user-access/get_permissions_for_roles`) — no flow page exists yet

## Deployment shape

Four FastAPI services sharing one PostgreSQL database (schema owned by `iam-core`). Each service is independently deployable. All services reference the same Keycloak realm and share cookie context for SSO when deployed under a common parent domain. The current cookie implementation uses no explicit `domain` attribute (host cookies), so cross-subdomain SSO requires either a shared parent domain config extension or frontend-held bearer tokens — this is documented as a known constraint in [`docs/staff-portal-sso-login-flow.md`](https://github.com/OpenG2P/iam/blob/develop/docs/staff-portal-sso-login-flow.md). No Dockerfile or helm chart was present in the provided structural files.

## Where to read deeper

- [`raw/repos/iam/docs/staff-portal-sso-login-flow.md`](https://github.com/OpenG2P/iam/blob/develop/docs/staff-portal-sso-login-flow.md) — full sequence diagram, cookie strategy options, and cross-service SSO constraint analysis
- [`raw/repos/iam/iam-core/src/iam_core/controllers/auth.py`](https://github.com/OpenG2P/iam/blob/develop/iam-core/src/iam_core/controllers/auth.py) — shared `AuthController` including backchannel logout and issuer-scoped logout redirect
- [`raw/repos/iam/iam-core/src/iam_core/controllers/access.py`](https://github.com/OpenG2P/iam/blob/develop/iam-core/src/iam_core/controllers/access.py) — service-to-service permission evaluation and data policy expression endpoints
- [`raw/repos/iam/iam-staff-api/src/iam_staff_api/controllers/user_access.py`](https://github.com/OpenG2P/iam/blob/develop/iam-staff-api/src/iam_staff_api/controllers/user_access.py) — self-registration endpoint with upsert logic and ID sequence sync
- [`raw/repos/iam/iam-staff-api/src/iam_staff_api/controllers/data_policy.py`](https://github.com/OpenG2P/iam/blob/develop/iam-staff-api/src/iam_staff_api/controllers/data_policy.py) — AGC_/AGT_/DP_ mnemonic scoping logic for agency-scoped policies
- [`raw/repos/iam/iam-partner-api/src/iam_partner_api/controllers/agencies.py`](https://github.com/OpenG2P/iam/blob/develop/iam-partner-api/src/iam_partner_api/controllers/agencies.py) — partner signature auth and agency admin bootstrap
- [`raw/repos/iam/iam-agent-api/src/iam_agent_api/controllers/users.py`](https://github.com/OpenG2P/iam/blob/develop/iam-agent-api/src/iam_agent_api/controllers/users.py) — agency context extraction from token and agent user lifecycle
