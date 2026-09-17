---
title: Keycloak and IAM in OpenG2P
type: concept
slug: concept-keycloak-iam
sources:
  - raw/repos/iam-service/docs/staff-portal-sso-login-flow.md
  - >-
    raw/repos/iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/__init__.py
  - >-
    raw/repos/iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/user_access_controller.py
  - raw/repos/keycloak-init/README.md
  - raw/repos/keycloak-init/helm/values.yaml
  - raw/repos/keycloak-init/helm/templates/job.yaml
  - raw/repos/awe/README.md
related:
  - entity-iam-service
  - entity-keycloak-init
  - entity-awe
  - concept-openg2p-security
  - concept-openg2p-deployment
  - concept-approval-workflow
tags:
  - iam
  - keycloak
  - oidc
  - rbac
  - authentication
  - authorization
  - self-registration
  - session
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/iam-service/blob/947f58f1b04920854189aa65c8b9c99ff708da39/docs/staff-portal-sso-login-flow.md
  - >-
    https://github.com/OpenG2P/iam-service/blob/947f58f1b04920854189aa65c8b9c99ff708da39/iam-staff-portal-api/src/iam_staff_portal_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/iam-service/blob/947f58f1b04920854189aa65c8b9c99ff708da39/iam-staff-portal-api/src/iam_staff_portal_api/controllers/user_access_controller.py
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/README.md
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/helm/values.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/0372871de5ecdd78776162991e25ca7f18ebda12/helm/templates/job.yaml
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/README.md
---
## Definition

OpenG2P uses Keycloak as its Identity Provider (IdP) and a dedicated `iam-service` to bridge Keycloak authentication with application-level RBAC. Authentication (who you are) is delegated to Keycloak via OIDC Authorization Code flow with PKCE for browser clients. Authorisation (what you may do) is handled by an internal permission catalog that modules self-register into the IAM service at install time via a post-install Kubernetes hook. Three distinct user populations — staff/operators, field agents, and beneficiaries — are served by separate FastAPI portal APIs that share the same `iam-core` library but differ in OIDC audience, cookie domain, and provider list. Keycloak setup is automated via `keycloak-init`, a Helm-packaged one-shot Job that idempotently creates realms, clients, composite roles, and bootstrap users.

## Where it appears

- [[entity-iam-service]] — IAM monorepo: `iam-core` library + three portal API thin shells; self-registration endpoint `POST /user-access/staff_portal_applications`; server-side refresh token sessions with revocation
- [[entity-keycloak-init]] — Helm Job that bootstraps Keycloak at install time; confidential client secrets materialised as Kubernetes Secrets with `resource-policy: keep` to survive upgrades; versioned Job name so each `helm upgrade` triggers re-execution
- [[entity-awe]] — `AWE_VIEWER` / `AWE_ADMIN` Keycloak roles on all AWE endpoints; `awe-admin-resolver` service account holds read-only realm-management roles for group/role enumeration at task-creation time
- [[source-gitbook-identity-and-access-management-readme]] — decoupled IAM architecture overview: authentication to Keycloak, authorisation in `iam-service`
- [[source-gitbook-identity-and-access-management-staff-portal-application-registration]] — self-registration mechanism; staff portal home screen tiles populated dynamically by products pushing their catalog at install time
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-init-automation]] — `keycloak-init` tool documentation; idempotency behaviour
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security]] — MFA (OTP), brute-force detection, password strength policies
- [[source-gitbook-identity-and-access-management-security-controls]] — token strategy, cookie configuration, CORS policy, CSRF protection
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-custom-docker-image]] — custom Bitnami-based Keycloak image with baked-in OpenG2P branding themes
- [[source-gitbook-deployment-deployment-guide-keycloak-readme]] — Keycloak installed as part of the Commons layer, not per module

## Variants and decisions

- **Self-registration over hardcoded catalog**: Modules push their tile metadata, permission mnemonics, and role-to-permission mappings to IAM at install time. The staff portal navigation is populated dynamically. Adding a new module requires no IAM schema migration or code change — only the registering module's install hook.
- **Cookie-based sessions with server-side refresh token storage**: Chosen over stateless JWT-only to enable explicit revocation. Both user-initiated logout and backchannel logout (IdP-initiated) can immediately invalidate a session by deleting the server-side refresh token record. The `session_id` cookie is the revocation anchor.
- **Keycloak installed once per environment via Commons layer**: Keycloak is not bundled with individual module charts. Module charts assume Keycloak is present at `keycloak.url` and use `keycloak-init` patterns to register their clients, not their own Keycloak startup logic.
- **PKCE for all browser SPAs**: The AWE admin portal, IAM admin portal, and all other browser-based SPAs use public PKCE clients (no client secret). Confidential clients are reserved for server-side services where a secret can be stored securely.
- **Composite roles for permission bundles**: `keycloak-init` supports creating composite roles (a role that aggregates child roles) so operators can assign a single role to a user that implicitly grants a set of fine-grained permissions. This is used to model "registry-admin" as a bundle of individual operation roles.
- **Custom Keycloak Docker image**: OpenG2P maintains a Bitnami-based custom image that bakes in login and admin themes. The custom approach was chosen over ConfigMap theme mounting because ConfigMap mounts have known reliability issues in the Keycloak theme-discovery path.

## Related concepts

- [[concept-openg2p-security]]
- [[concept-openg2p-deployment]]
- [[concept-approval-workflow]]
