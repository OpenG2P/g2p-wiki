---
title: OpenG2P Security Posture
type: concept
slug: concept-openg2p-security
sources:
  - raw/repos/audit-manager/README.md
  - raw/repos/consent-manager/README.md
  - raw/repos/awe/README.md
  - raw/repos/commons/README.md
related:
  - concept-openg2p-platform
  - concept-openg2p-stack
  - concept-audit-trail
  - concept-consent-enforcement
  - concept-keycloak-iam
  - concept-iam-rbac
  - entity-audit-manager
  - entity-iam
  - entity-consent-manager
  - entity-awe
  - entity-commons
  - source-gdrive-pdf-1gdijqbeusw9p7h9wlr0qwxiyfk5kepwy
  - source-gdrive-pdf-1iwgumdbj-rkff5o1u5f9kre1wgpiwy-6
  - source-gdrive-pdf-1klzcdq2wdrie4kkqd-rysysp7hzdn98
  - source-gdrive-pdf-1pxdivhyihevk07s6teyswvwlqhsmon7u
  - source-gdrive-pdf-1szuivgsq2bpnqk69al8r5h7vdwqri3nf
  - source-gitbook-consent-management-design-security-and-trust
  - >-
    source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security
  - >-
    source-gitbook-deployment-deployment-guide-set-up-clamav-virus-scanning-for-incoming-traffic
  - source-gitbook-deployment-deployment-guide-configure-ipsec-vpn-strongswan
tags:
  - security
  - audit
  - pentest
  - owasp
  - rbac
  - encryption
  - jws
  - cloudevents
created: 2026-07-20T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/README.md
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/README.md
  - >-
    https://github.com/OpenG2P/commons/blob/86b31a0a5376c1d2abddc79e7f07d2807298c69b/README.md
cross_input_hash: 28eb4982a1c3cff58098816cfba6447a8c7a9cdd4675c1f55b0c10c30f3126d7
---
## Definition

OpenG2P's security posture rests on four pillars: third-party penetration testing with demonstrated remediation, a layered authentication and authorisation model, cryptographic integrity for sensitive data flows, and an append-only audit trail with configurable retention. As of June 2025, GHSC conducted external web and API penetration tests on four platform applications — PBMS, Social Registry, SPAR, and G2P Bridge — following OWASP and industry best-practice methodologies. All identified vulnerabilities were remediated and retested; GHSC issued an assurance letter certifying the platform had achieved a clean security rating across all four tested surfaces.

## Where it appears

**Third-party audit results (June 2025):**
- PBMS: 15 initial findings (0 critical, 0 high, 5 medium, 8 low, 2 informational); 13 of 15 verified remediated at retest. See [[source-gdrive-pdf-1gdijqbeusw9p7h9wlr0qwxiyfk5kepwy]].
- Social Registry: 20 initial findings across all severity categories; fully retested June 2025. See [[source-gdrive-pdf-1klzcdq2wdrie4kkqd-rysysp7hzdn98]].
- SPAR: 3 initial findings (2 medium, 1 informational); all verified cleared. See [[source-gdrive-pdf-1pxdivhyihevk07s6teyswvwlqhsmon7u]].
- G2P Bridge API: 7 initial findings (1 high, 6 medium); all remediated and verified. See [[source-gdrive-pdf-1szuivgsq2bpnqk69al8r5h7vdwqri3nf]].
- Assurance letter: [[source-gdrive-pdf-1iwgumdbj-rkff5o1u5f9kre1wgpiwy-6]].

**IAM layer**: OIDC tokens from Keycloak with HttpOnly+Secure cookies, SameSite CSRF protection, strict CORS policies, and server-side refresh-token storage enabling explicit session revocation. A dedicated `redis-auth` instance in [[entity-commons]] is kept isolated from the application cache so eviction policies cannot inadvertently expire auth sessions. Keycloak deployments can enforce brute-force lockout, MFA (OTP), and password complexity policies as opt-in operator configuration. See [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security]].

**Cryptographic data integrity**: [[entity-consent-manager]] signs all consent receipts as JWS documents, making them self-verifying without a round-trip to the server. The JWKS endpoint (`/.well-known/jwks.json`) is public so any party can verify CM-issued receipts. Partners are authenticated via signed JWS objects; the CM verifies against public keys held in Partner Management at validate-time. The CM's own keypair is stored in a `.p12` PKCS#12 keystore. See [[source-gitbook-consent-management-design-security-and-trust]]. [[entity-commons]] additionally provisions SoftHSM for PKCS#11-compatible signing operations.

**Signed webhook callbacks**: [[entity-awe]] signs all outbound webhook callbacks to caller services, so callers can verify authenticity without an inbound API call. Delivery failures are tracked with retry logic; an `AWE_ADMIN` can manually trigger re-delivery.

**Append-only audit trail**: [[entity-audit-manager]] accepts CloudEvents from all platform services, buffers through Kafka, and persists to monthly-partitioned PostgreSQL with a default 7-year retention window. Partitions are dropped atomically — rows are never deleted individually, making retention O(1) and lock-free. Events are idempotent on `(id, occurred_at)`, making replay safe. The 202-first fire-and-forget design means a sub-second window of events could be lost on a hard pod crash before Kafka flush — an explicit availability vs. durability tradeoff documented in [[entity-audit-manager]].

**Ingress traffic scanning**: ClamAV-based virus scanning can be configured as an Nginx/Istio proxy layer to scan all incoming HTTP traffic for malware payloads before requests reach application pods. See [[source-gitbook-deployment-deployment-guide-set-up-clamav-virus-scanning-for-incoming-traffic]].

**Network security**: Production deployments can use Wireguard VPN for operator/admin access, Istio mTLS for service-to-service traffic, and IPSec VPN tunnels for connections to external government systems. See [[source-gitbook-deployment-deployment-guide-configure-ipsec-vpn-strongswan]].

## Variants and decisions

**External audit scope gap**: The four tested applications cover Registry, PBMS, SPAR, and G2P Bridge. Components not covered in the June 2025 audit include Consent Manager, AWE, IAM Service, Audit Manager, and ID Generator. These are predominantly internal-facing services with narrower external attack surfaces, but they have not been independently tested.

**Audit Manager availability trade-off**: The 202-first design means events in the in-process asyncio queue are lost on a hard crash before the Kafka producer flushes them. This is an explicit availability vs. durability trade-off — callers are not blocked on the audit write path, but a sub-second window of events could be lost on pod restart.

**Partner API auth without Keycloak**: The Consent Manager's PDP path and the G2P Bridge partner API both authenticate partners via signed JWS rather than Keycloak tokens. This is intentional — a Keycloak outage cannot block critical data-sharing or disbursement operations. Transport security (Istio mTLS / network policy) provides the network boundary.

## Related concepts

- [[concept-keycloak-iam]]
- [[concept-iam-rbac]]
- [[concept-audit-trail]]
- [[concept-consent-enforcement]]
- [[concept-openg2p-platform]]
