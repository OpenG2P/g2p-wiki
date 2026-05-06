---
title: OpenG2P Security Posture
type: concept
slug: concept-openg2p-security
sources:
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - >-
    raw/repos/openg2p-registry-gen2-apis/src/openg2p_registry_staff_portal_api/controllers/__init__.py
  - source-gitbook-products-registry-registry-design-encryption-at-rest
  - >-
    source-gitbook-products-registry-registry-design-audit-trail-for-write-operations
  - source-gitbook-products-registry-registry-design-consent-management
  - >-
    source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security
  - >-
    source-gitbook-deployment-deployment-guide-set-up-clamav-virus-scanning-for-incoming-traffic
  - source-gitbook-deployment-concepts-dns-and-certificates
  - source-gitbook-deployment-deployment-guide-private-access-channel
related:
  - concept-openg2p-deployment
  - concept-openg2p-stack
  - concept-change-management
  - entity-openg2p-registry-gen2-apis
tags:
  - security
  - rbac
  - encryption
  - audit
  - keycloak
  - vpn
created: 2026-05-06T00:00:00.000Z
updated: 2026-05-06T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/src/openg2p_registry_staff_portal_api/controllers/__init__.py
  - null
  - null
  - null
  - null
  - null
  - null
  - null
---
## Definition

OpenG2P's security posture is layered across four planes: **network isolation** (admin tools behind WireGuard VPN, citizen services on public internet), **authentication and authorisation** (Keycloak OIDC for all components, RBAC via `iam_core` permission decorators on every staff API handler), **data protection** (column-level envelope encryption for sensitive PostgreSQL fields, enforced via a Data Encryption Key / Key Encryption Key scheme), and **auditability** (JWT-extracted `user_id` injected into all write operations, emitted to an optional Audit Manager service). An additional ingress layer adds ClamAV antivirus scanning for HTTP traffic.

**Third-party security rating.** The OpenG2P Platform was subjected to a security audit by a 3rd party in **June 2025** and certified at **A+ (highest rating)** — covering both the application and the deployment architecture. All findings from that audit have been incorporated into Registry Gen-2's design. The full announcement is at [openg2p.org/post/openg2p-achieves-highest-security-rating](https://www.openg2p.org/post/openg2p-achieves-highest-security-rating). A repeat audit is planned for upcoming releases. Source: [[source-gitbook-products-registry-registry-developer-zone-non-functional-requirements]].

## Where it appears

- [[entity-openg2p-registry-gen2-apis]] — every staff portal handler gated by `@require_permissions(<resource>:<action>)`; partner API uses a separate auth mechanism at the gateway level
- [[source-gitbook-products-registry-registry-design-encryption-at-rest]] — column-level DEK/KEK envelope encryption design for PostgreSQL; sensitive columns encrypted individually, non-sensitive columns remain plaintext and indexable
- [[source-gitbook-products-registry-registry-design-audit-trail-for-write-operations]] — four-layer strategy for capturing `user_id` from JWT `subject` claim and injecting it into write operations; emitted to [[entity-openg2p-registry-gen2-deployment]]'s optional Audit Manager
- [[source-gitbook-products-registry-registry-design-consent-management]] — dedicated Consent Management microservice governs all outbound data sharing; registry delegates consent decisions rather than interpreting them internally
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security]] — password strength policies, brute-force account lockout, and MFA configurable per Keycloak realm
- [[source-gitbook-deployment-concepts-dns-and-certificates]] — admin/operator tools served only on WireGuard-gated URLs; citizen-facing URLs on public internet with TLS; two distinct URL namespaces per deployment
- [[source-gitbook-deployment-deployment-guide-private-access-channel]] — WireGuard-based Private Access Channel (PAC) restricts which users can reach admin domains
- [[source-gitbook-deployment-deployment-guide-set-up-clamav-virus-scanning-for-incoming-traffic]] — Clammit proxy routes HTTP ingress through ClamAV before it reaches application pods

## Variants and decisions

- **Audit Manager** — optional; enabled via `global.auditEnabled` + `global.auditManagerUrl` in the Registry Helm chart. Available from staff-portal-api 1.1.x only. Deployments without it lose the centralised audit trail but retain per-table write timestamps.
- **Encryption at rest** — column-level rather than full-disk. This choice preserves indexability of non-sensitive columns at the cost of more complex key management. The KEK lives outside the database (likely in a secrets manager or SoftHSM); the exact key storage is not confirmed in available sources.
- **MFA** — optional per realm in Keycloak; not enforced by the platform by default. Production deployments are expected to enable it for staff-facing portals.
- **Consent microservice** — external to registry core. Countries that have not deployed it will have no consent gate on outbound data sharing; the registry does not fall back to a default-deny posture without it.
- **ClamAV scanning** — an optional add-on; not wired into the default Helm chart. Implementers must configure the Clammit proxy separately.

## Related concepts

- [[concept-openg2p-deployment]] — network topology (VPN bastion, TLS split) realises the network isolation layer
- [[concept-change-management]] — change-request staging is itself an audit mechanism: every mutation is traceable before commit
- [[concept-openg2p-stack]] — Keycloak and SoftHSM are stack-level components underpinning auth and key management
