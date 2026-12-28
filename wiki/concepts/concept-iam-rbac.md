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
  - raw/repos/audit-manager/README.md
related:
  - entity-iam
  - entity-keycloak-init
  - entity-awe
  - entity-consent-manager
  - entity-commons
  - entity-audit-manager
  - entity-agents-registry
  - entity-farmer-registry
  - entity-crop-sown-registry
  - concept-keycloak-iam
  - concept-consent-enforcement
  - concept-approval-workflow
  - concept-openg2p-security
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
updated: 2026-12-28T00:00:00.000Z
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
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/README.md
cross_input_hash: bd19de396765923143f249919d25a770aaf0917da7bd76f5984934951e58cb39
---
## Definition

OpenG2P uses a decoupled IAM pattern: authentication is fully delegated to Keycloak (OIDC/OAuth2), while authorisation (RBAC) is implemented by a shared `iam-core` library embedded in every portal backend. Three independent user channels — Staff Portal, Agent Portal, and Beneficiary Portal — each run as a separate FastAPI application with their own OIDC audience, cookie domain, and CORS policy, all sharing the same `iam-core` auth logic. Products self-register their permission catalogs into the Staff Portal at install time rather than having IAM know about them at compile time. Partner systems (inbound data ingestion, Consent Manager partners, G2P Bridge counterparts) authenticate via signed JWS rather than Keycloak tokens, so a Keycloak outage cannot block data-sharing or disbursement operations. Internal cluster services that only receive traffic from within the cluster mesh — such as the Audit Manager — rely on the Istio VirtualService network boundary rather than application-layer Keycloak authentication, eliminating auth overhead on high-frequency fire-and-forget paths.

## Where it appears

- [[entity-iam]] — monorepo containing `iam-core` shared library plus three portal API applications; owns OIDC provider config, session storage, and the staff portal application catalog; self-registration endpoint `POST /user-access/staff_portal_applications`
- [[entity-keycloak-init]] — bootstraps Keycloak realms, clients, roles, and initial users at environment setup; confidential client secrets materialised as Kubernetes Secrets with `resource-policy: keep`
- [[entity-awe]] — `AWE_VIEWER` / `AWE_ADMIN` Keycloak roles gate all AWE endpoints; `awe-admin-resolver` service account holds read-only realm-management roles (`view-users`, `view-clients`, `query-groups`) for group/role enumeration at task-creation time; `awe-admin-portal` is a public PKCE client (RFC 8252/7636); AWE is deployed as a **shared instance per commons-services environment**, not per module — the AWE repository README statement about one deployment per module is out of date
- [[entity-consent-manager]] — three distinct trust realms: staff API gated by Keycloak Bearer JWT; Partner Verification API and Partner Portal authenticate via signed JWS so the consent hot path remains operational if Keycloak is unavailable; Subject API (`/consent/v1/my`) authenticates as the subject for GDPR self-service; the JWKS endpoint (`/.well-known/jwks.json`) is public so any party can verify CM-issued consent tokens without calling the CM
- [[entity-audit-manager]] — no Keycloak auth at the API level; the Istio VirtualService routes only cluster-internal traffic to the audit ingest prefix, so the network boundary substitutes for application-layer authentication; appropriate for a fire-and-forget event sink where Keycloak latency on every write would be prohibitive
- [[entity-commons]] — Keycloak and a dedicated `redis-auth` instance (kept isolated from the application cache so auth-token TTL management does not interfere with application cache evictions) are always-on, non-conditional components of `commons-base`; `keycloak-init` Jobs run at environment setup
- [[entity-farmer-registry]] — self-registers roles and permissions into IAM via a post-install Kubernetes Job
- [[entity-agents-registry]] — IAM registration runs as a standard Kubernetes Job (`runAsHook: false`) rather than a Helm hook to avoid Rancher aborting releases on hook failures
- [[entity-crop-sown-registry]] — same `runAsHook: false` pattern for IAM registration
- [[source-gitbook-identity-and-access-management-readme]] — four-caller-group IAM overview: staff, agent, beneficiary, partner
- [[source-gitbook-identity-and-access-management-architecture]] — three-diagram IAM architecture: overall, who-writes/who-reads, and data-flow coverage
- [[source-gitbook-identity-and-access-management-authentication-flow-readme]] — per-portal login flows for the three user populations
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security]] — MFA (OTP), brute-force detection, password strength policies; all opt-in, not enforced by default

## Variants and decisions

- **`runAsHook: false` for IAM registration Jobs**: All domain registries (Agents, Farmer, Crop Sown) register their permission catalogs as standard Kubernetes Jobs rather than Helm hooks. This prevents Rancher from aborting an entire release when it skips post-install hooks. The pattern is cross-registry convention, not registry-specific.
- **JWS authentication for partner channels**: Partners, the G2P Bridge, and the Consent Manager's partner verification path all use signed JWS rather than Keycloak Bearer tokens. This decouples the data-sharing and disbursement hot paths from Keycloak availability — a deliberate resilience decision. Partner public keys are held in Partner Management, not in Keycloak.
- **Public PKCE client for SPA portals**: Browser-hosted SPA portals (e.g., `awe-admin-portal`) use public Keycloak clients with PKCE (RFC 7636) since a browser cannot safely hold a client secret. This is the RFC 8252/7636 pattern for native and browser applications.
- **Network-layer auth for internal services**: The Audit Manager omits application-layer Keycloak auth entirely, relying on Istio VirtualService routing to restrict access to cluster-internal callers. This avoids auth overhead on high-frequency audit writes and is appropriate for internal-only services that never face the public internet.
- **Shared AWE instance per environment**: The Approval Workflow Engine is deployed once per commons-services instance and serves all modules. Each module prefixes its `policy_key` to avoid collisions (`registry.*`, `pbms.*`). A dedicated AWE instance per module is possible but not the default; it suits modules with separate governance owners.
- **Conditional Keycloak**: commons-base includes Keycloak as a conditionally-enabled sub-chart. Deployments with an external IdP can disable the bundled Keycloak and wire the IAM service to the external provider.

## Related concepts

- [[concept-keycloak-iam]] — deeper dive on Keycloak setup, bootstrapping, and the commons-base deployment pattern
- [[concept-approval-workflow]] — AWE's role-based task routing and the Keycloak-native approver resolution model
- [[concept-consent-enforcement]] — Consent Manager's PDP model, which uses JWS rather than Keycloak for the partner verification channel
- [[concept-openg2p-security]] — platform-wide security posture including third-party audit results and encryption controls
