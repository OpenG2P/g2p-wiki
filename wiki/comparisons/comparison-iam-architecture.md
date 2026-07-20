---
title: IAM Architecture — Service and Bootstrap
type: comparison
slug: comparison-iam-architecture
sources:
  - raw/repos/iam-service/docs/staff-portal-sso-login-flow.md
  - >-
    raw/repos/iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/__init__.py
  - >-
    raw/repos/iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/auth_controller.py
  - >-
    raw/repos/iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/user_access_controller.py
  - >-
    raw/repos/iam-service/iam-agent-portal-api/src/iam_agent_portal_api/controllers/auth_controller.py
  - >-
    raw/repos/iam-service/iam-bene-portal-api/src/iam_bene_portal_api/controllers/auth_controller.py
  - raw/repos/keycloak-init/README.md
  - raw/repos/keycloak-init/helm/Chart.yaml
  - raw/repos/keycloak-init/helm/values.yaml
  - raw/repos/keycloak-init/helm/templates/job.yaml
related:
  - entity-iam-service
  - entity-keycloak-init
  - concept-openg2p-modules
  - concept-openg2p-deployment
  - concept-openg2p-security
tags:
  - iam
  - keycloak
  - oidc
  - rbac
  - sso
  - auth
  - bootstrap
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/iam-service/blob/947f58f1b04920854189aa65c8b9c99ff708da39/docs/staff-portal-sso-login-flow.md
  - >-
    https://github.com/OpenG2P/iam-service/blob/947f58f1b04920854189aa65c8b9c99ff708da39/iam-staff-portal-api/src/iam_staff_portal_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/iam-service/blob/947f58f1b04920854189aa65c8b9c99ff708da39/iam-staff-portal-api/src/iam_staff_portal_api/controllers/auth_controller.py
  - >-
    https://github.com/OpenG2P/iam-service/blob/947f58f1b04920854189aa65c8b9c99ff708da39/iam-staff-portal-api/src/iam_staff_portal_api/controllers/user_access_controller.py
  - >-
    https://github.com/OpenG2P/iam-service/blob/947f58f1b04920854189aa65c8b9c99ff708da39/iam-agent-portal-api/src/iam_agent_portal_api/controllers/auth_controller.py
  - >-
    https://github.com/OpenG2P/iam-service/blob/947f58f1b04920854189aa65c8b9c99ff708da39/iam-bene-portal-api/src/iam_bene_portal_api/controllers/auth_controller.py
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/README.md
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/helm/Chart.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/helm/values.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/helm/templates/job.yaml
---
## Purpose

This page answers: how does OpenG2P bootstrap and operate its IAM layer? What does Keycloak Init do that the IAM Service doesn't, and what does the IAM Service do that Keycloak doesn't?

## Cluster

- **[[entity-keycloak-init]]** — a run-once Kubernetes Job that bootstraps Keycloak realms, clients, roles, and users. It fires once per Helm revision and exits. Provides no runtime service — it is purely a setup artefact.
- **[[entity-iam-service]]** — the runtime auth backbone. A monorepo providing three thin FastAPI applications (Staff, Agent, Beneficiary portal APIs) sharing an `iam-core` library. Handles OIDC session lifecycle (login, callback, logout, backchannel logout) and the staff portal application registry.

## How they fit together

The deployment sequence is:
1. **commons-base** installs Keycloak (the IdP itself) into the cluster.
2. **keycloak-init** Job runs: creates realms, confidential clients (with generated secrets stored as K8s Secrets), public clients (browser SPAs), client roles, and optional bootstrap users. Runs idempotently — creates what is missing, leaves what exists.
3. **Module iam-register hooks** run (post-install/post-upgrade): each product module calls `POST /user-access/staff_portal_applications` on the IAM Service to register its portal tile, permission catalog, and role-to-permission mappings.
4. **IAM Service** serves runtime auth for all portals: validates JWTs on protected routes via `@requires_auth`, enriches requests with user identity via `@requires_user`, manages server-side sessions (refresh token stored in DB, session cookie sent to browser).

At runtime, when a staff user logs in:
- Browser hits the Staff Portal SPA → redirects to IAM Staff Portal API `/auth/start`
- IAM starts an OIDC transaction (generates `state`, `nonce`, `code_verifier`; stores them)
- Browser redirects to Keycloak; user authenticates
- Keycloak redirects to IAM's `/auth/callback` with auth code
- IAM exchanges code for tokens (Authlib), creates server-side session, sets cookies
- SPA calls `GET /auth/userinfo` → IAM returns validated user profile including Keycloak client roles
- Staff portal checks user roles against registered permissions to determine which tiles are visible

See [[source-gitbook-identity-and-access-management-readme]] and [[source-gitbook-identity-and-access-management-staff-portal-application-registration]].

## Distinctions

| Aspect | Keycloak Init | IAM Service |
|---|---|---|
| Lifecycle | Runs once per Helm revision; not a long-running service | Long-running FastAPI service |
| Responsibility | Bootstraps Keycloak entities (realms, clients, roles, users) | Runtime: OIDC session management + staff portal application registry |
| Output | Keycloak config + K8s Secrets holding client credentials | Session cookies, validated user profile, portal tile list |
| Auth required | Admin credentials for Keycloak Admin REST API | Keycloak OIDC tokens (validates them; issues session cookies) |
| Module coupling | Modules declare their IAM requirements in parent chart values | Modules register themselves at install time via `POST /user-access/staff_portal_applications` |
| Audience | Cluster operators (set-and-forget) | Browser clients (SPAs, staff/agent/bene portals) |
| Idempotency | Yes — create if absent, leave if present | Stateful service with DB (session storage, application catalog) |

**Key design inversion**: Rather than IAM knowing about Registry or PBMS at deploy time, products push their permission catalogs into IAM at install time. This makes IAM independent of the product landscape — adding a new module requires no IAM schema migration or hardcoded tile. The `application_mnemonic` in the registration must equal the application's Keycloak `client_id` so that role-gating (filtering tiles by the authenticated user's Keycloak roles) resolves correctly. See [[entity-iam-service]] Rationale.

**Cookie-based sessions**: IAM uses server-side refresh token storage (not stateless JWT-only sessions) to enable explicit revocation. Both user-initiated logout and backchannel logout (IdP-initiated) can terminate a session immediately by deleting the server-side record. This is the primary reason for the session DB table.

**Three portal APIs, one core library**: `iam-core` holds the OIDC client, token validation, decorators, and schemas once. Staff, Agent, and Beneficiary portal APIs are thin shells with audience-specific CORS rules, cookie domains, and provider lists. This avoids duplicating auth logic across repos. See [[source-gitbook-identity-and-access-management-developer-install]].

## Open questions

- The keycloak-init `realms` input structure (the full schema for clients, roles, composite roles, users) is documented in `values.yaml` inline comments, but an example of a full production realm declaration (covering all OpenG2P modules in one deployment) is not present in the ingested sources.
- How multiple IAM Service instances (one per environment or one per cluster) are differentiated — whether they share a Keycloak realm or use separate realms — is not explicitly addressed.
- OIDC provider diversity: IAM supports multiple configured OIDC providers simultaneously (e.g., Keycloak + a national ID provider). How this is configured per-portal and what the discovery flow looks like for an end user choosing between providers is visible in the data model but not documented in the ingested sources as a use-case walkthrough.
