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
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/helm/openg2p-awe/files/iam-registration/payload.json
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/README.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/README.md
  - >-
    https://github.com/OpenG2P/commons/blob/86b31a0a5376c1d2abddc79e7f07d2807298c69b/README.md
cross_input_hash: 28eb4982a1c3cff58098816cfba6447a8c7a9cdd4675c1f55b0c10c30f3126d7
---
## Definition

OpenG2P uses a decoupled IAM pattern: authentication is fully delegated to Keycloak (OIDC/OAuth2), while authorisation (RBAC) is implemented by a shared `iam-core` library embedded in every portal backend. Three independent user channels — Staff Portal, Agent Portal, and Beneficiary Portal — each run as a separate FastAPI application with their own OIDC audience, cookie domain, and CORS policy, all sharing the same `iam-core` auth logic. Products self-register their permission catalogs into the Staff Portal at install time rather than having IAM know about them at compile time. Partner systems (inbound data ingestion, Consent Manager partners, G2P Bridge counterparts) authenticate via signed JWS rather than Keycloak tokens, so a Keycloak outage cannot block data-sharing or disbursement operations.

## Where it appears

- [[entity-iam]] — monorepo containing `iam-core` shared library plus three portal API applications; owns OIDC provider config, session storage, and the staff portal application catalog; self-registration endpoint `POST /user-access/staff_portal_applications`
- [[entity-keycloak-init]] — bootstraps Keycloak realms, clients, roles, and initial users at environment setup; confidential client secrets materialised as Kubernetes Secrets with `resource-policy: keep`
- [[entity-awe]] — `AWE_VIEWER` / `AWE_ADMIN` Keycloak roles gate all AWE endpoints; `awe-admin-resolver` service account holds read-only realm-management roles (`view-users`, `query-groups`) for group/role enumeration at task-creation time; `awe-admin-portal` is a public PKCE client (RFC 8252/7636) because a browser-hosted SPA cannot safely hold a client secret
- [[entity-consent-manager]] — staff API gated by Keycloak Bearer JWT; partner Verification API and Partner Portal authenticate via signed JWS rather than Keycloak tokens, so the consent hot path remains operational if Keycloak is unavailable
- [[entity-farmer-registry]] — self-registers roles and permissions into IAM via a post-install Kubernetes Job
- [[entity-agents-registry]] — IAM registration runs as a standard Kubernetes Job (`runAsHook: false`) rather than a Helm hook to avoid Rancher aborting releases on hook failures
- [[entity-crop-sown-registry]] — same `runAsHook: false` pattern for IAM registration
- [[entity-commons]] — Keycloak and a dedicated `redis-auth` instance (kept isolated from the application cache) are part of `commons-base`; `keycloak-init` Jobs run at environment setup
- [[source-gitbook-identity-and-access-management-readme]] — four-caller-group IAM overview: staff, agent, beneficiary, partner
- [[source-gitbook-identity-and-access-management-architecture]] — three-diagram IAM architecture: overall, who-writes/who-reads, and data-flow coverage
- [[source-gitbook-identity-and-access-management-authentication-flow-readme]] — flow split across three user populations with separate authentication paths

## Variants and decisions

**Three-channel separation**: Staff Portal, Agent Portal, and Beneficiary Portal have distinct OIDC audiences, cookie domains, and CORS rules even though they share `iam-core` auth logic. This prevents cross-channel token reuse — a beneficiary JWT cannot be used against a staff endpoint. The same monorepo structure means bug fixes to the OIDC dance propagate to all three channels simultaneously.

**Self-registration inverts IAM dependency**: Products push their tile metadata, permission mnemonics, and role-to-permission mappings to IAM at install time via a post-install Kubernetes Job. The staff portal navigation is populated dynamically from this catalog. Adding a new module requires no IAM schema migration or code change. The IAM registration payload format is defined per module (e.g. `raw/repos/awe/helm/openg2p-awe/files/iam-registration/payload.json`).

**Job-not-hook for IAM registration**: Multiple registries run the IAM registration step as a regular Kubernetes Job (`runAsHook: false`) rather than a Helm post-install hook. This avoids a Rancher issue where post-install hook failures abort the entire Helm release. This is now the established convention across registries.

**Partner API authentication without Keycloak**: The Consent Manager's partner verification path and the G2P Bridge partner API authenticate inbound partners via signed JWS objects rather than Keycloak tokens. This is intentional — it removes Keycloak as a dependency on the data-sharing and disbursement hot paths. Network-layer security (Istio mTLS / network policy) provides the transport boundary.

**Minimal role models for internal services**: AWE uses a minimal two-role model (`AWE_VIEWER`, `AWE_ADMIN`) rather than fine-grained permissions, keeping policy management simple for a single-purpose service. Internal services that need to call Keycloak's management API (for group/role lookups) are provisioned as dedicated service accounts with the minimum scoped realm-management roles rather than admin clients.

**Dedicated auth Redis**: `commons-base` deploys a separate `redis-auth` instance isolated from the general application cache. This prevents cache-eviction policies from inadvertently expiring in-flight auth tokens, and allows auth-token TTL and security configuration to be managed independently.

## Related concepts

- [[concept-keycloak-iam]]
- [[concept-consent-enforcement]]
- [[concept-approval-workflow]]
- [[concept-openg2p-security]]
