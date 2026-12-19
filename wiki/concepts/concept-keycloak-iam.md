---
title: Keycloak and IAM in OpenG2P
type: concept
slug: concept-keycloak-iam
sources:
  - raw/repos/awe/README.md
  - raw/repos/commons/README.md
  - raw/repos/agents-registry/README.md
  - raw/repos/crop-sown-registry/README.md
  - raw/repos/farmer-registry/README.md
related:
  - entity-iam
  - entity-keycloak-init
  - entity-awe
  - entity-commons
  - concept-iam-rbac
  - concept-openg2p-security
  - concept-openg2p-deployment
  - concept-approval-workflow
  - source-gitbook-identity-and-access-management-readme
  - source-gitbook-deployment-deployment-guide-keycloak-readme
  - source-gitbook-deployment-deployment-guide-keycloak-keycloak-init-automation
  - >-
    source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security
  - >-
    source-gitbook-deployment-deployment-guide-keycloak-keycloak-custom-docker-image
  - source-gitbook-deployment-openg2p-commons-helm-chart
tags:
  - iam
  - keycloak
  - oidc
  - rbac
  - authentication
  - authorization
  - self-registration
  - session
  - commons
created: 2026-09-13T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/README.md
  - >-
    https://github.com/OpenG2P/commons/blob/86b31a0a5376c1d2abddc79e7f07d2807298c69b/README.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/README.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
cross_input_hash: 28eb4982a1c3cff58098816cfba6447a8c7a9cdd4675c1f55b0c10c30f3126d7
---
## Definition

OpenG2P uses Keycloak as its Identity Provider (IdP) and a dedicated `iam-service` to bridge Keycloak authentication with application-level RBAC. Authentication is delegated to Keycloak via OIDC Authorization Code flow with PKCE for browser clients. Authorisation is handled by an internal permission catalog that modules self-register into the IAM service at install time via a Kubernetes Job. Three distinct user populations — staff/operators, field agents, and beneficiaries — are served by separate FastAPI portal APIs that share the same `iam-core` library but differ in OIDC audience, cookie domain, and provider list. Keycloak setup is automated via `keycloak-init`, a Helm-packaged one-shot Job that idempotently creates realms, clients, composite roles, and bootstrap users. Keycloak is part of the shared `openg2p-commons-base` layer and is consumed by all application modules in a namespace; it is not deployed per-module.

## Where it appears

- [[entity-iam]] — IAM monorepo: `iam-core` library + three portal API thin shells; self-registration endpoint `POST /user-access/staff_portal_applications`; server-side refresh token sessions with revocation; session backed by `redis-auth`
- [[entity-keycloak-init]] — Helm Job that bootstraps Keycloak at install time; confidential client secrets materialised as Kubernetes Secrets with `resource-policy: keep` to survive `helm upgrade`; versioned Job name ensures re-execution on each upgrade
- [[entity-commons]] — Keycloak is provisioned by `openg2p-commons-base`; a dedicated `redis-auth` instance is kept separate from the general application cache so auth-token TTL management does not interfere with application cache evictions; `keycloak-init` Jobs initialise Keycloak as part of commons setup
- [[entity-awe]] — `AWE_VIEWER` / `AWE_ADMIN` Keycloak roles gate all AWE endpoints; `awe-admin-resolver` service account holds `view-users` and `query-groups` realm-management roles needed to resolve `role:` and `group:` approver rules against Keycloak at runtime; `awe-admin-portal` is a public PKCE client (RFC 8252/7636) since a browser-hosted SPA cannot safely hold a client secret
- [[entity-agents-registry]], [[entity-crop-sown-registry]], [[entity-farmer-registry]] — all run IAM registration as a standard Kubernetes Job (`runAsHook: false`) rather than a Helm hook to avoid Rancher aborting releases when post-install hooks fail; this is the established cross-registry convention
- [[source-gitbook-identity-and-access-management-readme]] — four-caller-group IAM architecture overview
- [[source-gitbook-deployment-deployment-guide-keycloak-readme]] — Keycloak installed as part of the commons layer, not per module; not the cluster IdP
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-init-automation]] — `keycloak-init` tool documentation; idempotency behaviour; versioned Job name ensures re-run on `helm upgrade`
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security]] — MFA (OTP), brute-force detection, password strength policies; all opt-in, not enforced by default
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-custom-docker-image]] — custom Bitnami-based Keycloak image with baked-in OpenG2P branding themes
- [[source-gitbook-deployment-openg2p-commons-helm-chart]] — `commons-base` chart houses Keycloak alongside PostgreSQL, Kafka, Redis, SoftHSM, and Garage

## Variants and decisions

**Self-registration over hardcoded catalog**: Modules push their tile metadata, permission mnemonics, and role-to-permission mappings to IAM at install time. The staff portal navigation is populated dynamically. Adding a new module requires no IAM schema migration or code change — only the registering module's Job.

**Cookie-based sessions with server-side refresh token storage**: Chosen over stateless JWT-only to enable explicit revocation. Both user-initiated logout and backchannel logout (IdP-initiated) can immediately invalidate sessions. `redis-auth` backs this session store and is kept separate from the application cache (`redis`) to prevent cache-eviction policies from expiring in-flight auth tokens.

**Single Keycloak instance per commons namespace**: Keycloak is installed once per environment via `commons-base`; all application modules in that namespace share it. This avoids per-module Keycloak installs and simplifies cross-module SSO.

**Branding baked into the image**: The OpenG2P Keycloak image is a Bitnami-based custom image with themes pre-baked at the image layer rather than mounted via ConfigMaps. This avoids theme-serving issues documented in Bitnami's guidance for persistent-volume-less setups.

**Public PKCE clients for SPAs**: Browser-hosted admin UIs are registered as public PKCE clients (RFC 8252/7636). They rely on PKCE as the authorization code binding mechanism instead of a client secret. Server-side services use confidential clients with secrets materialised by `keycloak-init` with `resource-policy: keep`.

**Advanced security is opt-in**: MFA (OTP), brute-force lockout, and password complexity policies are supported but require explicit operator configuration per realm. The base install does not enforce these; [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security]] documents the steps.

## Related concepts

- [[concept-iam-rbac]]
- [[concept-openg2p-security]]
- [[concept-openg2p-deployment]]
- [[concept-approval-workflow]]
