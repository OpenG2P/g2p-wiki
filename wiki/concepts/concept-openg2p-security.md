---
title: OpenG2P Security Posture
type: concept
slug: concept-openg2p-security
sources:
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/.env.example
related:
  - concept-iam-rbac
  - concept-audit-trail
  - concept-openg2p-platform
  - concept-openg2p-deployment
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-staff-portal-ui
tags:
  - security
  - iam
  - rbac
  - audit
  - encryption
  - keycloak
  - mfa
  - cors
  - csrf
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/.env.example
---
## Definition

OpenG2P's security posture is layered across identity, network, application, and audit dimensions. Authentication is delegated to Keycloak as an external OIDC identity provider; authorisation is centralised in a dedicated `openg2p-iam-service` that enforces role-based access control (RBAC) at the API level. Every handler on the Staff Portal API is gated by an `iam_core` `@require_permissions` decorator using `<resource>:<action>` permission strings. Network-level security uses WireGuard VPN to isolate admin and operator surfaces from the public internet; citizen-facing services are public but separately scoped at the DNS and TLS layer. ClamAV antivirus scanning is available for HTTP ingress traffic via a Clammit proxy. Every Staff Portal API call emits a CloudEvents 1.0 audit event to the Audit Manager service. Keycloak supports MFA, configurable password-strength policies, and brute-force detection with account lockout. Access tokens are stored in HttpOnly cookies (not localStorage) to prevent XSS-based token theft.

## Where it appears

- [[source-gitbook-identity-and-access-management-readme]] — IAM architecture: Keycloak for authentication, `openg2p-iam-service` for RBAC; three user channels (Staff, Beneficiary, Partner) with distinct auth mechanisms
- [[source-gitbook-identity-and-access-management-security-controls]] — token strategy (HttpOnly cookies), HTTP security headers, CORS configuration, CSRF protection on mutations
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security]] — Keycloak password-strength policies, brute-force detection, account lockout, MFA configuration
- [[source-gitbook-deployment-deployment-guide-set-up-clamav-virus-scanning-for-incoming-traffic]] — ClamAV scanning via Clammit proxy at Kubernetes ingress; traffic routed through scanner before reaching application
- [[source-gitbook-platform-platform-services-audit-manager-functional-specifications]] — CloudEvents v1.0 audit event schema; append-only log; Kafka DLQ for failed event delivery
- [[source-gitbook-platform-platform-services-approval-workflow-engine-how-to-segregation-of-duties]] — self-approval prevention and repeat-approver prohibition enforced in AWE policy configuration
- [[source-gitbook-deployment-concepts-dns-and-certificates]] — admin layer (WireGuard VPN-only) vs citizen-facing layer (public internet) DNS and TLS split
- [[entity-openg2p-registry-gen2-apis]] — `iam_core` `@require_permissions` on every staff portal handler; partner API uses gateway-level auth (separate from iam_core RBAC)
- [[entity-openg2p-registry-gen2-deployment]] — `global.auditEnabled` flag; `global.auditManagerUrl`; audit middleware available from staff-portal-api 1.1.x onward
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — access tokens in HttpOnly cookies; `COOKIE_DOMAIN` scoping; Keycloak logout flow via `KEYCLOAK_LOGOUT_URL`

## Variants and decisions

- **Authentication provider swappability**: The IAM architecture is described as swappable at the IDP layer, but only Keycloak is documented in deployment guides, client creation guides, and init automation. Alternative IDPs are theoretical, not demonstrated.
- **Audit as opt-in**: Audit is not on by default in the Registry Helm chart. Operators must explicitly set `global.auditEnabled` and `global.auditManagerUrl`. This is pragmatic for environments where a standalone Audit Manager is not deployed.
- **Network isolation by DNS split**: The admin/operator surface is WireGuard VPN-only — enforced at the DNS and TLS level, not solely in application code. This means an attacker who bypasses application auth still cannot reach admin endpoints without VPN access.
- **Staff vs Beneficiary auth**: Staff use `iam_core` RBAC (fine-grained `<resource>:<action>` permission strings); beneficiaries use `openg2p_fastapi_auth`'s `AuthFactory` (lighter mechanism). This reflects different trust and permission granularity requirements.
- **Partner API auth**: Partner authentication is handled at the gateway level (API key or OAuth), not via `iam_core`. The controller files do not implement per-endpoint auth — the gateway is the enforcement boundary.

## Related concepts

- [[concept-iam-rbac]] — detailed IAM and RBAC architecture
- [[concept-audit-trail]] — the Audit Manager service, CloudEvents schema, and audit middleware
- [[concept-openg2p-deployment]] — network topology, WireGuard VPN, and TLS configuration
- [[concept-approval-workflow]] — segregation-of-duties controls in AWE

**Gap**: No source in the provided corpus confirms a specific third-party security audit result or rating for OpenG2P. If such an audit exists, its findings are not yet captured in the wiki. The encryption-at-rest posture (whether PostgreSQL, OpenSearch, or MinIO data volumes are encrypted at rest by default) is not directly stated in available sources.
