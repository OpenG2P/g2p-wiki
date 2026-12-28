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
  - entity-agents-registry
  - entity-crop-sown-registry
  - entity-farmer-registry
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
  - >-
    source-gitbook-deployment-deployment-guide-keycloak-enabling-keycloak-user-self-registration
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
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/README.md
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/README.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/README.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
cross_input_hash: bd19de396765923143f249919d25a770aaf0917da7bd76f5984934951e58cb39
---
## Definition

OpenG2P uses Keycloak as its Identity Provider (IdP) and a dedicated `iam-service` to bridge Keycloak authentication with application-level RBAC. Authentication is delegated to Keycloak via OIDC Authorization Code flow with PKCE for browser clients. Authorisation is handled by an internal permission catalog that modules self-register into the IAM service at install time via a Kubernetes Job. Three distinct user populations — staff/operators, field agents, and beneficiaries — are served by separate FastAPI portal APIs that share the same `iam-core` library but differ in OIDC audience, cookie domain, and provider list. Keycloak setup is automated via `keycloak-init`, a Helm-packaged one-shot Job that idempotently creates realms, clients, composite roles, and bootstrap users. Keycloak is part of the shared `openg2p-commons-base` layer and is consumed by all application modules in a namespace; it is not deployed per-module.

## Where it appears

- [[entity-iam]] — IAM monorepo: `iam-core` library + three portal API thin shells; self-registration endpoint `POST /user-access/staff_portal_applications`; server-side refresh token sessions with revocation; sessions backed by `redis-auth`
- [[entity-keycloak-init]] — Helm Job that bootstraps Keycloak at install time; confidential client secrets materialised as Kubernetes Secrets with `resource-policy: keep` to survive `helm upgrade`; versioned Job name ensures re-execution on each upgrade
- [[entity-commons]] — Keycloak is provisioned by `openg2p-commons-base`; a dedicated `redis-auth` instance is kept separate from the general application cache so auth-token TTL management does not interfere with application cache evictions; both the `redis` and `redis-auth` instances are **always-on** (no `condition:` gate), reflecting that caching and auth-token separation is a non-optional architectural guarantee; `keycloak-init` Jobs initialise Keycloak as part of commons setup
- [[entity-awe]] — `AWE_VIEWER` / `AWE_ADMIN` Keycloak roles gate all AWE endpoints; `awe-admin-resolver` service account holds `view-users`, `view-clients`, and `query-groups` realm-management roles needed to resolve `role:` and `group:` approver rules against Keycloak at task-creation time; `awe-admin-portal` is a public PKCE client (RFC 8252/7636) since a browser-hosted SPA cannot safely hold a client secret
- [[entity-agents-registry]], [[entity-crop-sown-registry]], [[entity-farmer-registry]] — all run IAM registration as a standard Kubernetes Job (`runAsHook: false`) rather than a Helm hook to avoid Rancher aborting releases when post-install hooks fail; this is the established cross-registry convention
- [[source-gitbook-identity-and-access-management-readme]] — four-caller-group IAM architecture overview
- [[source-gitbook-deployment-deployment-guide-keycloak-readme]] — Keycloak installed as part of the commons layer, not per module; not the cluster IdP
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-init-automation]] — `keycloak-init` tool documentation; idempotency behaviour; versioned Job name ensures re-run on `helm upgrade`
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security]] — MFA (OTP), brute-force detection, password strength policies; all opt-in, not enforced by default
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-custom-docker-image]] — custom Bitnami-based Keycloak 24.0.5 image with branded login and admin themes baked into the image layer rather than mounted via ConfigMaps
- [[source-gitbook-deployment-openg2p-commons-helm-chart]] — the two-chart commons split: `commons-base` (Keycloak, PostgreSQL, Redis, Kafka, S3, Mail) and `commons-services` (Superset, eSignet, IAM Service, Audit Manager, MDS)

## Variants and decisions

**External IdP as alternative**: The `condition:` gate on the Keycloak sub-chart in `commons-base` means operators can disable the bundled Keycloak and wire the IAM service to an external OIDC provider. The bundled Keycloak is the default for self-contained deployments; an external IdP replaces it without code changes.

**Custom Keycloak Docker image**: OpenG2P maintains a custom Bitnami-based Keycloak 24.0.5 image that pre-bakes branded login and admin themes into the image layer. This avoids ConfigMap theme mounts, which are fragile across Keycloak version upgrades, and ensures theme consistency even during Keycloak's initial rendering before the application fully loads.

**Advanced security as opt-in**: MFA (OTP), brute-force account lockout, and password strength policies are all supported but off by default. Each feature is an independent Keycloak realm configuration that operators must explicitly enable. See [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security]].

**redis-auth always-on and isolated**: The auth token Redis instance is never conditionally disabled and is kept on a separate cluster from the application cache. This ensures that auth token TTL management (e.g., forcing short session lifetimes, explicit revocation) cannot inadvertently evict application data, and that auth infrastructure availability is decoupled from application cache performance.

**Self-registration for end users**: Keycloak can be configured to allow beneficiaries or partner staff to self-register rather than requiring admin provisioning. This is off by default; operators enable it per-realm. See [[source-gitbook-deployment-deployment-guide-keycloak-enabling-keycloak-user-self-registration]].

**Keycloak is not the cluster IdP**: Keycloak manages OpenG2P application users. The Kubernetes/Rancher cluster has its own authentication layer; Keycloak is explicitly scoped to OpenG2P application-level access only.

## Related concepts

- [[concept-iam-rbac]] — the broader OpenG2P IAM and RBAC pattern across all portal types and partner channels, including the JWS-authenticated partner channel and network-layer auth for internal services
- [[concept-approval-workflow]] — AWE's Keycloak-native approver resolution and how role/group membership drives task assignment
- [[concept-openg2p-security]] — platform-wide security posture including third-party audit results, encryption-at-rest, and audit trail
- [[concept-openg2p-deployment]] — commons-base deployment context and the relationship between Keycloak and other shared infrastructure
