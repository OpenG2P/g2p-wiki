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
updated: 2026-12-25T00:00:00.000Z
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
cross_input_hash: 50a627e5768c3bf765c91e3a5b2cd14dfe9fe376335089225833998ecd24a6eb
---
## Definition

OpenG2P uses Keycloak as its Identity Provider (IdP) and a dedicated `iam-service` to bridge Keycloak authentication with application-level RBAC. Authentication is delegated to Keycloak via OIDC Authorization Code flow with PKCE for browser clients. Authorisation is handled by an internal permission catalog that modules self-register into the IAM service at install time via a Kubernetes Job. Three distinct user populations — staff/operators, field agents, and beneficiaries — are served by separate FastAPI portal APIs that share the same `iam-core` library but differ in OIDC audience, cookie domain, and provider list. Keycloak setup is automated via `keycloak-init`, a Helm-packaged one-shot Job that idempotently creates realms, clients, composite roles, and bootstrap users. Keycloak is part of the shared `openg2p-commons-base` layer and is consumed by all application modules in a namespace; it is not deployed per-module.

## Where it appears

- [[entity-iam]] — IAM monorepo: `iam-core` library + three portal API thin shells; self-registration endpoint `POST /user-access/staff_portal_applications`; server-side refresh token sessions with revocation; session backed by `redis-auth`
- [[entity-keycloak-init]] — Helm Job that bootstraps Keycloak at install time; confidential client secrets materialised as Kubernetes Secrets with `resource-policy: keep` to survive `helm upgrade`; versioned Job name ensures re-execution on each upgrade
- [[entity-commons]] — Keycloak is provisioned by `openg2p-commons-base`; a dedicated `redis-auth` instance is kept separate from the general application cache so auth-token TTL management does not interfere with application cache evictions; `keycloak-init` Jobs initialise Keycloak as part of commons setup
- [[entity-awe]] — `AWE_VIEWER` / `AWE_ADMIN` Keycloak roles gate all AWE endpoints; `awe-admin-resolver` service account holds `view-users`, `view-clients`, and `query-groups` realm-management roles needed to resolve `role:` and `group:` approver rules against Keycloak at runtime; `awe-admin-portal` is a public PKCE client (RFC 8252/7636) since a browser-hosted SPA cannot safely hold a client secret
- [[entity-agents-registry]], [[entity-crop-sown-registry]], [[entity-farmer-registry]] — all run IAM registration as a standard Kubernetes Job (`runAsHook: false`) rather than a Helm hook to avoid Rancher aborting releases when post-install hooks fail; this is the established cross-registry convention
- [[source-gitbook-identity-and-access-management-readme]] — four-caller-group IAM architecture overview
- [[source-gitbook-deployment-deployment-guide-keycloak-readme]] — Keycloak installed as part of the commons layer, not per module; not the cluster IdP
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-init-automation]] — `keycloak-init` tool documentation; idempotency behaviour; versioned Job name ensures re-run on `helm upgrade`
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security]] — MFA (OTP), brute-force detection, password strength policies; all opt-in, not enforced by default
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-custom-docker-image]] — custom Bitnami-based Keycloak image with baked-in OpenG2P branding themes
- [[source-gitbook-deployment-openg2p-commons-helm-chart]] — Keycloak is part of `openg2p-commons-base` (infrastructure layer); `openg2p-commons-services` adds the IAM Service, Superset, eSignet, and Audit Manager on top

## Variants and decisions

**keycloak-init versioned Job name ensures re-execution on upgrade**: The Job name includes the chart version, so each `helm upgrade` creates a new Job rather than finding the old completed one. This is the idempotency mechanism — it trades a small accumulation of completed Jobs for guaranteed re-execution of realm/client/user bootstrapping on every upgrade. The tradeoff is that completed Jobs accumulate in the namespace; operators should periodically clean them.

**Confidential client secrets with `resource-policy: keep`**: Client secrets materialised as Kubernetes Secrets carry the annotation `resource-policy: keep`. This prevents Helm from deleting them on `helm upgrade --cleanup-on-fail` or uninstall. If the chart is re-installed, the same secrets remain, so application pods don't lose connectivity. The implication is that manual cleanup is required if secrets need to be rotated — `helm uninstall` will not remove them.

**redis-auth isolation from application cache**: The commons chart runs two always-on Redis instances — `redis` (application cache) and `redis-auth` (session/token store). The split prevents application cache eviction policies from accidentally invalidating auth tokens. Both instances are non-optional (no `condition:` gate on either `redis` or `redis-auth`), making the split a first-class architectural guarantee rather than an optional configuration.

**Keycloak as application IdP, not cluster IdP**: Keycloak manages OpenG2P application users and service accounts. It is not wired to cluster management (Rancher/kubectl). This scoping limits blast radius if Keycloak is misconfigured or compromised; cluster access credentials remain independent.

**Advanced security via Keycloak configuration only**: Password strength policies, brute-force account lockout, and OTP-based MFA are available through the Keycloak admin UI (documented in [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security]]) but not enforced by any platform-layer application code. All security hardening in this area is a deployment-time operator decision.

**Custom Docker image bakes in themes**: The OpenG2P-branded Keycloak image (Bitnami 24.0.5 base) bakes login and admin themes into the image layer rather than mounting them via ConfigMaps at runtime. This avoids a known Keycloak caveat where ConfigMap-mounted themes can break on cache-related restarts; the tradeoff is that branding changes require a new image build rather than a ConfigMap update.

**Keycloak not on the partner hot path**: Partners (data-sharing callers, G2P Bridge SPAR resolution, Consent Manager partner portal) authenticate via signed JWS rather than Keycloak tokens. This means Keycloak availability is not a dependency for disbursement processing or consent enforcement, only for staff, agent, and beneficiary user flows.

## Related concepts

- [[concept-iam-rbac]]
- [[concept-openg2p-security]]
- [[concept-openg2p-deployment]]
- [[concept-approval-workflow]]
