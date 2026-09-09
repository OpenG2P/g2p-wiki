---
title: OpenG2P IAM and RBAC Pattern
type: concept
slug: concept-iam-rbac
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
  - raw/repos/keycloak-init/helm/values.yaml
related:
  - concept-consent-enforcement
  - concept-approval-workflow
  - concept-openg2p-security
  - concept-openg2p-platform
  - concept-registry-pattern
  - entity-iam-service
  - entity-keycloak-init
  - entity-awe
  - entity-farmer-registry
  - entity-national-social-registry
  - source-gitbook-identity-and-access-management-readme
  - source-gitbook-identity-and-access-management-security-controls
  - >-
    source-gitbook-identity-and-access-management-staff-portal-application-registration
  - >-
    source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security
tags:
  - iam
  - rbac
  - keycloak
  - oidc
  - authentication
  - authorization
  - portals
  - staff
  - agent
  - beneficiary
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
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
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/helm/values.yaml
---
## Definition

OpenG2P uses a decoupled IAM pattern: authentication is fully delegated to Keycloak (OIDC/OAuth2), while authorisation (RBAC) is implemented by a shared `iam-core` library embedded in every portal backend. Three independent user channels — Staff Portal, Agent Portal, and Beneficiary Portal — each run as a separate FastAPI application with their own OIDC audience, cookie domain, and CORS policy, all sharing the same `iam-core` auth logic. Products self-register their permission catalogs into the Staff Portal at install time rather than having IAM know about them at compile time.

## Where it appears

- [[entity-iam-service]] — monorepo containing `iam-core` shared library plus three portal API applications; owns OIDC provider config, session storage, and the staff portal application catalog
- [[entity-keycloak-init]] — bootstraps Keycloak realms, clients, roles, and initial users at environment setup; produces confidential client K8s Secrets preserved across upgrades
- [[entity-awe]] — uses Bearer JWT validated against Keycloak; strict two-role model (AWE_VIEWER, AWE_ADMIN)
- [[entity-farmer-registry]] — self-registers roles and permissions into IAM via iam-register post-install hook job
- [[entity-national-social-registry]] — same self-registration pattern; `application_mnemonic` must match the Keycloak `client_id`
- [[entity-consent-manager]] — staff API gated by Keycloak Bearer JWT; partner API plane explicitly has no Keycloak gating
- [[source-gitbook-identity-and-access-management-readme]] — three-channel IAM overview
- [[source-gitbook-identity-and-access-management-security-controls]] — token strategy, cookie config, CORS, CSRF, HTTP security headers
- [[source-gitbook-identity-and-access-management-staff-portal-application-registration]] — self-registration design rationale

## Variants and decisions

**Three-channel separation**: Staff Portal, Agent Portal, and Beneficiary Portal have distinct OIDC audiences, cookie domains, and CORS rules even though they share `iam-core` auth logic. This prevents cross-channel token reuse: a beneficiary JWT cannot be used against a staff endpoint. The same monorepo structure means bug fixes to the OIDC dance propagate to all three channels simultaneously.

**Self-registration inverts IAM dependency**: Products call `POST /user-access/staff_portal_applications` at post-install time to push their tile metadata (URL, icon, order), permission mnemonic list, and role-to-permission mappings. The Staff Portal home screen is assembled at runtime from whatever has registered. IAM does not need to know about Registry or PBMS at deploy time; adding a new module is additive with no IAM schema change. The tradeoff: IAM's DB is a runtime trust rendezvous — its integrity determines what tiles users see and what permissions are enforced. No mechanism for detecting unauthorised self-registration is visible in ingested sources.

**Cookie-based sessions with server-side refresh token storage**: After the OIDC callback, a server-side session record is written keyed by `session_id` (stored as a cookie). This enables both user-initiated logout and IdP-initiated backchannel logout to immediately invalidate a session by deleting the server-side record. Contrast with purely stateless JWT: backchannel logout would require waiting for token expiry. The tradeoff is the DB record per session.

**`@requires_auth` vs `@requires_user`**: Two decorators serve different levels of identity resolution. `@requires_auth` validates the JWT and populates `request.state.auth` with raw claims — sufficient for service-level callers needing only the token payload. `@requires_user` additionally resolves a full user object from those claims — used where the handler needs the enriched identity (e.g., to scope a query to the authenticated user's records).

**Partner API exemption**: The Consent Manager's partner API plane deliberately has no Keycloak gating. Trust derives from Istio mTLS (network layer) plus the partner-signed JWS (message layer). This is the correct decoupling for a PDP hot path where Keycloak availability must not block data serving to authenticated partners.

**Keycloak hardening options**: Brute-force account lockout, password strength policies, and OTP/MFA are configurable per realm via the Keycloak admin UI (see [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security]]). These are not enforced by default — operators must explicitly enable them. The `keycloak-init` chart does not currently configure these; they require post-install Keycloak admin action.

## Related concepts

- [[concept-consent-enforcement]]
- [[concept-approval-workflow]]
- [[concept-openg2p-security]]
- [[concept-openg2p-platform]]
