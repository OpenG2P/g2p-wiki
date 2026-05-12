---
title: Identity and Access Management — IAM and RBAC
type: concept
slug: concept-iam-rbac
sources:
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - source-gitbook-identity-and-access-management-readme
  - source-gitbook-identity-and-access-management-security-controls
  - source-gitbook-deployment-deployment-guide-keycloak-keycloak-client-creation
  - source-gitbook-deployment-deployment-guide-keycloak-keycloak-init-automation
related:
  - concept-openg2p-security
  - concept-openg2p-platform
  - concept-approval-workflow-engine
  - entity-openg2p-registry-gen2-apis
tags:
  - IAM
  - RBAC
  - Keycloak
  - authentication
  - authorization
created: 2026-05-12T00:00:00.000Z
updated: 2026-05-12T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
  - null
  - null
  - null
  - null
---
## Definition

OpenG2P uses a deliberately decoupled IAM architecture: **authentication** is delegated to an external Identity Provider (Keycloak by default, but swappable), while **authorisation** (RBAC) is centralised in a dedicated `openg2p-iam-service`. Three user channels — Staff Portal, Beneficiary Portal, and Partner API — each use a distinct authentication mechanism matched to their trust model. Staff Portal API endpoints are gated by `iam_core`'s `@require_permissions` decorator using `<resource>:<action>` permission strings (e.g. `changeRequest:create`, `intakeForm:approve`). The Beneficiary Portal uses `openg2p_fastapi_auth`'s `AuthFactory`, a separate mechanism. The Partner API does not use `iam_core` `require_permissions` — partner authentication is handled at the gateway level (API key or OAuth), not by the application permission layer.

Security controls at the token layer include HttpOnly cookie storage for access tokens (mitigating XSS), CORS configuration, CSRF protection, and HTTP security headers. Each OpenG2P module registers as a Keycloak OIDC client with a distinct `APPLICATION_MNEMONIC` string (e.g. `registry-staff-portal`). The `keycloak-init` tool automates bulk creation of realms, clients, roles, themes, and users at environment setup time, fully idempotent. Keycloak can be hardened per-realm with password strength policies, brute-force account lockout, and MFA.

## Where it appears

- [[source-gitbook-identity-and-access-management-readme]] — Architecture overview; three user channels; authentication vs authorisation split
- [[source-gitbook-identity-and-access-management-security-controls]] — Token storage, HTTP headers, CORS, CSRF
- [[source-gitbook-identity-and-access-management-developer-install]] — Local setup of openg2p-iam-service and iam-core
- [[source-gitbook-identity-and-access-management-high-level-design]] — HLD diagram (image only; no prose available)
- [[entity-openg2p-registry-gen2-apis]] — `@require_permissions` decorators; staff vs bene vs partner auth models; `APPLICATION_MNEMONIC`
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — Keycloak session management; `COOKIE_DOMAIN`; `KEYCLOAK_LOGOUT_URL`
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-client-creation]] — Per-module OIDC client creation procedure
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-init-automation]] — Idempotent bulk Keycloak setup via keycloak-init
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security]] — Password policies, brute-force lockout, MFA
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-custom-docker-image]] — Custom Keycloak image with baked-in themes
- [[source-gitbook-monitoring-and-reporting-apache-superset-user-guides-passing-custom-user-context-in-row-level-security]] — Keycloak user attributes injected into Superset RLS for per-user row-level data access control

## Variants and decisions

- **Three distinct auth models in one system**: the same Keycloak realm but three different application-layer auth mechanisms reflects that staff, beneficiaries, and partners have fundamentally different trust levels and session requirements.
- **HttpOnly cookies vs localStorage**: access tokens stored in HttpOnly cookies (not localStorage) prevent JavaScript-readable XSS attacks, at the cost of slightly more complex CORS and CSRF configuration.
- **`require_permissions` strings vs Keycloak roles directly**: the `<resource>:<action>` permission string model sits above Keycloak roles, enabling fine-grained operation-level control that role assignment alone cannot express.
- **AWE approver resolution via Keycloak roles**: the Approval Workflow Engine resolves approvers by Keycloak role at the stage level, making Keycloak role assignments the single source of truth for both RBAC and approval workflows.
- **Keycloak as swappable**: the architecture documents authentication as delegated to "Keycloak by default, but swappable." No alternative IdP is documented in the ingested sources.

## Related concepts

- [[concept-openg2p-security]]
- [[concept-openg2p-platform]]
- [[concept-approval-workflow-engine]]
- [[entity-openg2p-registry-gen2-apis]]
