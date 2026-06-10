---
title: IAM and RBAC in OpenG2P
type: concept
slug: concept-iam-rbac
sources:
  - raw/repos/openg2p-iam-service/README.md
  - >-
    raw/repos/openg2p-iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/user_access_controller.py
  - >-
    raw/repos/openg2p-iam-service/iam-staff-portal-api/src/iam_staff_portal_api/controllers/auth_controller.py
  - raw/repos/openg2p-iam-service/docs/staff-portal-sso-login-flow.md
  - raw/repos/awe/README.md
  - raw/repos/keycloak-init/README.md
  - raw/repos/keycloak-init/helm/values.yaml
  - raw/repos/keycloak-init/helm/templates/client-secrets.yaml
  - >-
    raw/repos/openg2p-iam-service-deployment/charts/openg2p-iam-service/values.yaml
related:
  - entity-openg2p-iam-service
  - entity-openg2p-iam-service-deployment
  - entity-keycloak-init
  - entity-awe
  - concept-openg2p-security
  - concept-openg2p-platform
  - concept-openg2p-deployment
tags:
  - iam
  - rbac
  - keycloak
  - auth
  - oauth2
  - oidc
  - permissions
  - sso
  - cookie
  - pkce
created: 2026-06-10T00:00:00.000Z
updated: 2026-06-10T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-iam-service/blob/2b3b8afe1dea259d1aacb78b1de604a61bb141fb/README.md
  - >-
    https://github.com/OpenG2P/openg2p-iam-service/blob/2b3b8afe1dea259d1aacb78b1de604a61bb141fb/iam-staff-portal-api/src/iam_staff_portal_api/controllers/user_access_controller.py
  - >-
    https://github.com/OpenG2P/openg2p-iam-service/blob/2b3b8afe1dea259d1aacb78b1de604a61bb141fb/iam-staff-portal-api/src/iam_staff_portal_api/controllers/auth_controller.py
  - >-
    https://github.com/OpenG2P/openg2p-iam-service/blob/2b3b8afe1dea259d1aacb78b1de604a61bb141fb/docs/staff-portal-sso-login-flow.md
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/README.md
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/6ccd70409624aa6b3e5baf868744972402a1bc8c/README.md
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/6ccd70409624aa6b3e5baf868744972402a1bc8c/helm/values.yaml
  - >-
    https://github.com/OpenG2P/keycloak-init/blob/6ccd70409624aa6b3e5baf868744972402a1bc8c/helm/templates/client-secrets.yaml
  - >-
    https://github.com/OpenG2P/openg2p-iam-service-deployment/blob/f2b425098dc833a72d1d5a561fd591275b5da4b8/charts/openg2p-iam-service/values.yaml
---
## Definition

OpenG2P's IAM layer separates authentication from authorisation. Authentication is delegated to an external Identity Provider — Keycloak by default, any OIDC-compliant IdP supported — via OAuth2 Authorization Code + OIDC, implemented using the Authlib library. Authorisation is handled internally by the `openg2p-iam-service`, which maintains its own RBAC graph: **applications** (portal mnemonics mapping to Keycloak client IDs), **roles** (mapping to Keycloak client roles carried in JWTs), and **permissions** (fine-grained action strings), with join tables wiring roles to applications and roles to permissions. At portal page load, the frontend calls the IAM service's `/user-access/get_application_permissions_for_user` endpoint to determine which pages and actions are visible to the current user; responses are cached with a configurable TTL. Individual OpenG2P services (AWE, Audit Manager) define their own coarse-grained role gates (`AWE_ADMIN`, `AWE_VIEWER`) but rely on Keycloak to carry role claims in JWTs rather than maintaining their own permission tables.

## Where it appears

**Service implementation:**
- [[entity-openg2p-iam-service]] — monorepo: `iam-core` shared library + three portal-specific packages (staff, agent, beneficiary); OIDC callback flow; RBAC query surface; MOSIP KeyManager integration for Partner interface signatures
- [[entity-openg2p-iam-service-deployment]] — Helm packaging: login providers rendered as a Kubernetes Secret from values at deploy time; Keycloak OIDC endpoints auto-constructed from `keycloakBaseUrl + /realms/<realm>`

**Keycloak bootstrapping:**
- [[entity-keycloak-init]] — one-shot Kubernetes Job sub-chart that provisions realms, clients, roles, and initial users; client secrets pre-generated as K8s Secrets with `helm.sh/resource-policy: keep`

**Service-specific role gates:**
- [[entity-awe]] — `AWE_ADMIN` (full read+write) and `AWE_VIEWER` (read-only) gating all AWE endpoints via Keycloak JWT validation against the realm's JWKS endpoint
- [[entity-audit-manager]] — no auth at the ingest or observability endpoints; cluster-internal trust via Istio assumed

**Documentation:**
- [[source-gitbook-identity-and-access-management-readme]] — overview of the decoupled architecture; Keycloak as default IdP; IAM service as RBAC broker
- [[source-gitbook-identity-and-access-management-security-controls]] — token strategy (OIDC-compliant tokens), cookie configuration (httponly, samesite, domain), HTTP security headers, CORS policy, CSRF protections
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-init-automation]] — keycloak-init deployment guide; idempotent realm/client/user creation
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security]] — Keycloak password policies, brute-force detection, MFA

## Variants and decisions

**Decoupled IdP — any OIDC provider works.** The IAM service reads provider configuration from `login_providers.json` (rendered as a Kubernetes Secret at deploy time). Switching from Keycloak to another OIDC provider is a Helm values change and rolling restart, not a code change.

**Cookie vs. bearer token.** Browser sessions use `httponly` cookies (`X-Access-Token`, `X-ID-Token`). Server-to-server callers use `Authorization: Bearer`. The IAM token validator accepts both, making the same endpoint usable in both contexts. The cookie path requires all SSO-sharing services to share a domain or have `auth_cookie_domain` configured; the bearer path has no such constraint.

**Keycloak holds memberships; IAM service holds permissions.** Keycloak admins manage who belongs to which roles (group/client role assignments). OpenG2P admins manage which roles map to which fine-grained permissions in the IAM service's DB. This separation means permission changes don't require Keycloak reconfigurations and vice versa.

**PKCE for public clients.** The `login_providers.json` schema includes `pkce_enabled` per provider. Staff portal browser clients are public (no client secret in the browser); PKCE provides code-challenge/verifier protection against authorization code interception without requiring a client secret.

**`keep` policy on Keycloak client secrets.** `keycloak-init` pre-generates OIDC client secrets as Kubernetes Secrets annotated `helm.sh/resource-policy: keep`. This annotation ensures the secrets survive `helm delete`, preventing credential rotation accidents — Keycloak clients that lose their registered secret break all integrated services.

**`samesite` inconsistency across portals.** Staff and agent portals set `samesite="lax"`; the beneficiary portal omits it. This is a known gap that should be reviewed before broad public deployment of beneficiary-facing portals.

## Related concepts

- [[concept-openg2p-security]]
- [[concept-openg2p-platform]]
- [[concept-approval-workflow-engine]]
- [[concept-openg2p-deployment]]
