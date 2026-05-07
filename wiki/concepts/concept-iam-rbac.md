---
title: Identity and Access Management (IAM and RBAC)
type: concept
slug: concept-iam-rbac
sources:
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/.env.example
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
related:
  - concept-openg2p-security
  - concept-openg2p-platform
  - concept-audit-trail
  - concept-approval-workflow
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-staff-portal-ui
  - entity-openg2p-registry-gen2-deployment
tags:
  - iam
  - rbac
  - keycloak
  - authentication
  - authorization
  - oidc
  - permissions
  - mfa
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/.env.example
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/Chart.yaml
---
## Definition

OpenG2P uses a decoupled IAM architecture: authentication is delegated to an external Identity Provider (Keycloak by default, described as swappable at the IDP layer), while authorisation is centralised in a dedicated `openg2p-iam-service` that exposes `iam_core`, a Python library imported by all backend services. Three user channels carry distinct authentication and permission mechanisms: Staff Portal users authenticate via Keycloak OIDC and are governed by `iam_core` `@require_permissions` decorators using `<resource>:<action>` permission strings (e.g., `changeRequest:create`, `intakeForm:approve`); Beneficiary Portal users authenticate via `openg2p_fastapi_auth`'s `AuthFactory` (lighter mechanism, no per-resource permission strings); Partner API consumers authenticate at the gateway level (API key or OAuth), with no `iam_core` decorators in controller code. Every application is registered with Keycloak using an `APPLICATION_MNEMONIC` string that scopes its permission namespace. Access tokens are stored in HttpOnly cookies (not localStorage) to prevent XSS token theft; CSRF protection is applied to mutating operations.

## Where it appears

- [[source-gitbook-identity-and-access-management-readme]] — decoupled IAM architecture overview; Keycloak as default IDP (described as swappable); `openg2p-iam-service` for RBAC; three user channels
- [[source-gitbook-identity-and-access-management-security-controls]] — HttpOnly cookie token storage; HTTP security headers; CORS policy configuration; CSRF protection
- [[source-gitbook-identity-and-access-management-developer-install]] — local developer setup: clone `openg2p-fastapi-common` (branch `1.1`) and `openg2p-iam-service`; install `iam-core` and `iam-service` packages
- [[source-gitbook-identity-and-access-management-authentication-flow-diagram]] — authentication flow diagram (visual only; no prose)
- [[source-gitbook-identity-and-access-management-rbac-in-product-apis]] — RBAC in product APIs diagram (visual only; no prose)
- [[source-gitbook-identity-and-access-management-high-level-design]] — high-level design diagram (visual only)
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security]] — Keycloak realm configuration for password-strength policies, brute-force detection, account lockout, and MFA
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-client-creation]] — manual and scripted procedures for creating Keycloak OIDC clients for OpenG2P modules
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-init-automation]] — `keycloak-init` Python tool for bulk realm and client creation; deployed as a Kubernetes Job via Helm
- [[entity-openg2p-registry-gen2-apis]] — `@require_permissions` on every staff portal handler; `iam_core` sourced from `openg2p_fastapi_common`; partner API auth at gateway level only
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — `APPLICATION_MNEMONIC = "registry-staff-portal"`; `LOGIN_PROVIDER_ID`; `KEYCLOAK_LOGOUT_URL`; `COOKIE_DOMAIN` for cross-subdomain session scoping

## Variants and decisions

- **IDP swappability in practice**: The architecture is described as IDP-swappable, but only Keycloak is documented in all deployment and integration guides. Alternative IDPs are a theoretical capability, not a demonstrated configuration.
- **Staff vs Beneficiary auth separation**: Staff use `iam_core` RBAC with fine-grained `<resource>:<action>` strings; beneficiaries use `AuthFactory` (lighter, identity-focused without resource permission granularity). The separation reflects different trust models and UX requirements.
- **`APPLICATION_MNEMONIC` pattern**: Every portal and service registers a short string identifier with Keycloak. This scopes all permission checks to a named application namespace, preventing cross-application permission bleed when multiple OpenG2P modules run in the same Keycloak realm.
- **`keycloak-init` for reproducibility**: Rather than manually creating realms and clients per environment, `keycloak-init` automates bulk creation from a configuration file, making environment setup reproducible and scriptable. This is important for multi-environment deployments where Keycloak configuration must be consistent.
- **Diagram-heavy documentation**: Three of the six IAM source pages are diagram-only (authentication flow, RBAC in APIs, HLD). Prose descriptions of these flows are not present in the ingested sources.

## Related concepts

- [[concept-openg2p-security]] — security posture overview; network isolation; ClamAV; cookie strategy
- [[concept-audit-trail]] — IAM actor identity flows into every audit event via Keycloak token claims
- [[concept-approval-workflow]] — approver rules in AWE policies reference Keycloak client roles; AWE_ADMIN role gates privileged operations
