---
title: OpenG2P Identity and Access Management
type: concept
slug: concept-openg2p-iam
sources:
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - >-
    raw/repos/openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/__init__.py
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/.env.example
related:
  - concept-openg2p-platform
  - concept-openg2p-security
  - concept-openg2p-stack
  - concept-approval-workflow-engine
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-staff-portal-ui
tags:
  - iam
  - rbac
  - keycloak
  - authentication
  - authorization
  - oidc
created: 2026-05-09T00:00:00.000Z
updated: 2026-05-09T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/.env.example
---
## Definition

OpenG2P uses a **decoupled IAM architecture**: authentication is delegated entirely to an external Identity Provider (Keycloak by default, swappable), while authorisation (RBAC) is centralised in a dedicated `openg2p-iam-service`. This separation means modules can be reconfigured to use a different IdP without changing authorisation logic. Three distinct user channels exist — Staff (role-based via `iam_core`), Partners (gateway-level auth), and Beneficiaries (`AuthFactory` token-based) — each with its own authentication and permission model ([[source-gitbook-identity-and-access-management-readme]]).

## Where it appears

- [[source-gitbook-identity-and-access-management-readme]] — overview of the decoupled architecture; three user channels; Keycloak as default IdP
- [[source-gitbook-identity-and-access-management-security-controls]] — token strategy (HttpOnly cookies), CORS restrictions, CSRF protection, HTTP security headers
- [[source-gitbook-identity-and-access-management-developer-install]] — local dev setup for `openg2p-iam-service` (clones `openg2p-fastapi-common` branch `1.1` and `openg2p-iam-service`)
- [[source-gitbook-identity-and-access-management-rbac-in-product-apis]] — how RBAC permission checks are wired into product API handlers
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-init-automation]] — `keycloak-init` tool: idempotent bulk creation of Keycloak realms, clients, roles, themes, users
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security]] — brute-force detection, MFA, password strength policies per realm
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-custom-docker-image]] — custom Keycloak image (Bitnami 24.0.5, Debian 12) with themes baked in
- [[entity-openg2p-registry-gen2-apis]] — `@require_permissions` decorator with `<resource>:<action>` strings on every staff handler; per-audience auth model differences

## Variants and decisions

**Authentication flow**: Users authenticate against Keycloak (OIDC); tokens are issued as HttpOnly cookies (not localStorage) to prevent XSS access. The portal sends the Keycloak token to `openg2p-iam-service` for RBAC evaluation. On logout, the portal redirects through Keycloak's logout URL to invalidate the server-side session ([[source-gitbook-identity-and-access-management-security-controls]]).

**RBAC permission strings**: Staff endpoints enforce `<resource>:<action>` strings (e.g. `changeRequest:create`, `intakeForm:approve`, `dataModel:edit`) via `iam_core`'s `@require_permissions` decorator on every handler. The same permission string can gate multiple operations — `changeRequest:approve` gates both approve and reject; the distinction is which endpoint is called ([[entity-openg2p-registry-gen2-apis]]).

**Application mnemonic**: Each OpenG2P application registers a string identifier with Keycloak (`APPLICATION_MNEMONIC`, e.g. `"registry-staff-portal"`). This namespaces the Keycloak client and its associated roles per application ([[entity-openg2p-registry-gen2-staff-portal-ui]]).

**`keycloak-init` automation**: A Python script packaged as a Docker image and deployed via Helm chart provides idempotent bulk creation of Keycloak realms, clients, roles, themes, and users. Designed to be run on every environment setup and safe to re-run ([[source-gitbook-deployment-deployment-guide-keycloak-keycloak-init-automation]]).

**Keycloak custom image**: A custom Docker image (Bitnami Keycloak 24.0.5, Debian 12) bakes branded login and admin console themes into the image layer, avoiding ConfigMap-based theme mounting which proved fragile ([[source-gitbook-deployment-deployment-guide-keycloak-keycloak-custom-docker-image]]).

**User self-registration**: Keycloak user self-registration can be enabled for public OpenG2P environments; requires an SMTP server deployed in-cluster and a publicly accessible Keycloak instance ([[source-gitbook-deployment-deployment-guide-keycloak-enabling-keycloak-user-self-registration]]).

**Gaps**: The authentication flow diagram ([[source-gitbook-identity-and-access-management-authentication-flow-diagram]]) and HLD diagram ([[source-gitbook-identity-and-access-management-high-level-design]]) are image-only in the gitbook source — their content is not captured in text in the wiki. The `openg2p-iam-service` internal architecture is not yet ingested as an entity page.

## Related concepts

- [[concept-openg2p-security]]
- [[concept-openg2p-platform]]
- [[concept-approval-workflow-engine]]
- [[concept-g2p-rpc-envelope]]
