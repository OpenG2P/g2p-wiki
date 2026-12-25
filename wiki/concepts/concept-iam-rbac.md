---
title: OpenG2P IAM and RBAC Pattern
type: concept
slug: concept-iam-rbac
sources:
  - raw/repos/awe/README.md
  - raw/repos/awe/helm/openg2p-awe/files/iam-registration/payload.json
  - raw/repos/consent-manager/README.md
  - raw/repos/agents-registry/README.md
  - raw/repos/farmer-registry/README.md
  - raw/repos/crop-sown-registry/README.md
  - raw/repos/commons/README.md
related:
  - concept-consent-enforcement
  - concept-approval-workflow
  - concept-openg2p-security
  - concept-openg2p-platform
  - concept-keycloak-iam
  - entity-iam
  - entity-keycloak-init
  - entity-awe
  - entity-farmer-registry
  - entity-consent-manager
  - entity-commons
  - entity-agents-registry
  - entity-crop-sown-registry
  - source-gitbook-identity-and-access-management-readme
  - source-gitbook-identity-and-access-management-architecture
  - source-gitbook-identity-and-access-management-authentication-flow-readme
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
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/helm/openg2p-awe/files/iam-registration/payload.json
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/README.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/README.md
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/README.md
cross_input_hash: 50a627e5768c3bf765c91e3a5b2cd14dfe9fe376335089225833998ecd24a6eb
---
## Definition

OpenG2P uses a decoupled IAM pattern: authentication is fully delegated to Keycloak (OIDC/OAuth2), while authorisation (RBAC) is implemented by a shared `iam-core` library embedded in every portal backend. Three independent user channels — Staff Portal, Agent Portal, and Beneficiary Portal — each run as a separate FastAPI application with their own OIDC audience, cookie domain, and CORS policy, all sharing the same `iam-core` auth logic. Products self-register their permission catalogs into the Staff Portal at install time rather than having IAM know about them at compile time. Partner systems (inbound data ingestion, Consent Manager partners, G2P Bridge counterparts) authenticate via signed JWS rather than Keycloak tokens, so a Keycloak outage cannot block data-sharing or disbursement operations.

## Where it appears

- [[entity-iam]] — monorepo containing `iam-core` shared library plus three portal API applications; owns OIDC provider config, session storage, and the staff portal application catalog; self-registration endpoint `POST /user-access/staff_portal_applications`
- [[entity-keycloak-init]] — bootstraps Keycloak realms, clients, roles, and initial users at environment setup; confidential client secrets materialised as Kubernetes Secrets with `resource-policy: keep`
- [[entity-awe]] — `AWE_VIEWER` / `AWE_ADMIN` Keycloak roles gate all AWE endpoints; `awe-admin-resolver` service account holds read-only realm-management roles (`view-users`, `view-clients`, `query-groups`) for group/role enumeration at task-creation time; `awe-admin-portal` is a public PKCE client (RFC 8252/7636) because a browser-hosted SPA cannot safely hold a client secret
- [[entity-consent-manager]] — staff API gated by Keycloak Bearer JWT; Partner Verification API and Partner Portal authenticate via signed JWS rather than Keycloak tokens, so the consent hot path remains operational if Keycloak is unavailable; Subject API (`/consent/v1/my`) authenticates as the subject for GDPR self-service
- [[entity-farmer-registry]] — self-registers roles and permissions into IAM via a post-install Kubernetes Job
- [[entity-agents-registry]] — IAM registration runs as a standard Kubernetes Job (`runAsHook: false`) rather than a Helm hook to avoid Rancher aborting releases on hook failures
- [[entity-crop-sown-registry]] — same `runAsHook: false` pattern for IAM registration
- [[entity-commons]] — Keycloak and a dedicated `redis-auth` instance (kept isolated from the application cache) are part of `commons-base`; `keycloak-init` Jobs run at environment setup
- [[source-gitbook-identity-and-access-management-readme]] — four-caller-group IAM overview: staff, agent, beneficiary, partner
- [[source-gitbook-identity-and-access-management-architecture]] — three-diagram IAM architecture: overall, who-writes/who-reads, and data-flow coverage
- [[source-gitbook-identity-and-access-management-authentication-flow-readme]] — flow split across three user populations with separate authentication paths

## Variants and decisions

**Three separate portal APIs, one shared `iam-core` library**: The Staff Portal, Agent Portal, and Beneficiary Portal each run as independent FastAPI applications with their own OIDC client, cookie domain, and CORS policy. Each embeds the same `iam-core` library for security logic consistency, but the portals are independently deployable and can point at different OIDC providers. The Beneficiary Portal uses eSignet (not Keycloak) as its auth provider.

**JWS-signed partner authentication**: Partners (registry ingest sources, Consent Manager partners, G2P Bridge counterparts) authenticate via JWS-signed requests using keys registered in Partner Management. No Keycloak token is issued or validated on the partner hot path. This design ensures that a Keycloak outage or Keycloak maintenance window cannot interrupt incoming data ingestion, consent validation, or disbursement processing. The Consent Manager's Verification API exemplifies this: registry-to-CM calls are authenticated by the partner-signed JWS or CM-issued consent token at the application layer, with network-layer trust enforced by Istio mTLS.

**Public PKCE client for browser-hosted SPAs**: AWE's admin portal (`awe-admin-portal`) uses a public Keycloak client with PKCE (RFC 7636). Browser-side clients cannot protect a client secret; PKCE replaces the secret cryptographically. The companion `awe-admin-resolver` confidential client is kept exclusively for server-side Keycloak admin API calls (user, role, group enumeration) where the secret can be protected in an environment variable.

**`runAsHook: false` for IAM registration Jobs**: All domain registries (Farmer, Agents, Crop Sown) configure their IAM registration Kubernetes Jobs with `runAsHook: false` rather than as Helm post-install hooks. Helm hook failures abort the entire release on Rancher; running them as standard Jobs keeps them off the hook execution path while still running at install time. This is the established cross-registry convention.

**Self-registration of permission catalogs**: Each product module posts its own permission catalog to the IAM Service at install time (`POST /user-access/staff_portal_applications`). The IAM Service is therefore domain-agnostic at compile time — it does not need to know that the Farmer Registry or AWE exist until they install. This allows each module to evolve its permission model independently.

**Advanced security features opt-in**: Password strength policies, brute-force account lockout, and OTP-based MFA are available through Keycloak configuration (documented in [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security]]) but are not enforced by default in any OpenG2P application code. Operators enable them through the Keycloak admin UI; there is no platform-layer mandatory-MFA guard.

**redis-auth isolation**: The `commons-base` chart runs two always-on Redis instances — `redis` (application cache) and `redis-auth` (session/auth-token store). The split prevents application cache TTL policies from accidentally evicting auth tokens. Both instances are non-optional (no `condition:` gate), making auth token separation a first-class architectural guarantee rather than an optional enhancement.

## Related concepts

- [[concept-keycloak-iam]]
- [[concept-consent-enforcement]]
- [[concept-approval-workflow]]
- [[concept-openg2p-security]]
- [[concept-openg2p-deployment]]
