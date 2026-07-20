---
title: OpenG2P Security Posture
type: concept
slug: concept-openg2p-security
sources: []
related:
  - concept-openg2p-platform
  - concept-openg2p-stack
  - concept-audit-trail
  - concept-consent-enforcement
  - entity-audit-manager
  - entity-iam-service
  - entity-consent-manager
tags:
  - security
  - audit
  - pentest
  - owasp
  - rbac
  - encryption
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: medium
source_urls: []
---
## Definition

OpenG2P's security posture rests on four pillars: third-party penetration testing with demonstrated remediation, a layered authentication and authorisation model, cryptographic integrity for sensitive data flows, and an append-only audit trail with configurable retention. As of June 2025, GHSC conducted external web and API penetration tests on four platform applications — PBMS, Social Registry, SPAR, and G2P Bridge — following OWASP and industry best-practice methodologies. All identified vulnerabilities were remediated and retested; GHSC issued an assurance letter certifying the platform had achieved a clean security rating across all four tested surfaces. No critical vulnerabilities were found in any initial test; the highest severity reaching production was a single High-risk finding in G2P Bridge, which was remediated before the June 2025 retest.

## Where it appears

**Third-party audit results (June 2025):**
- PBMS: 15 initial findings (0 critical, 0 high, 5 medium, 8 low, 2 informational); 13 of 15 verified remediated at retest. See [[source-gdrive-pdf-1gdijqbeusw9p7h9wlr0qwxiyfk5kepwy]].
- Social Registry: 20 initial findings (severity breakdown includes critical and high); fully retested in June 2025. See [[source-gdrive-pdf-1klzcdq2wdrie4kkqd-rysysp7hzdn98]].
- SPAR: 3 initial findings (2 medium, 1 informational); all verified cleared. See [[source-gdrive-pdf-1pxdivhyihevk07s6teyswvwlqhsmon7u]].
- G2P Bridge API: 7 initial findings (1 high, 6 medium); all remediated and verified. See [[source-gdrive-pdf-1szuivgsq2bpnqk69al8r5h7vdwqri3nf]].
- Assurance letter: [[source-gdrive-pdf-1iwgumdbj-rkff5o1u5f9kre1wgpiwy-6]].

**IAM layer:** OIDC tokens from Keycloak with HttpOnly+Secure cookies, SameSite CSRF protection, strict CORS policies, and server-side refresh-token storage enabling explicit session revocation. Keycloak deployments can enforce brute-force lockout, MFA (OTP), and password complexity policies. See [[source-gitbook-identity-and-access-management-security-controls]] and [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security]].

**Cryptographic data integrity:** The Consent Manager signs all consent receipts as JWS documents, making them self-verifying without a round-trip to the server. Partners are authenticated via signed JWS objects; the CM verifies against public keys held in Partner Management at validate-time. See [[source-gitbook-consent-management-design-security-and-trust]] and [[entity-consent-manager]].

**Append-only audit trail:** [[entity-audit-manager]] accepts CloudEvents from all platform services, buffers through Kafka, and persists to monthly-partitioned PostgreSQL with a default 7-year retention window. Partitions are dropped atomically — rows are never deleted individually. Events are idempotent on `(id, occurred_at)`, making replay safe.

**Ingress traffic scanning:** ClamAV-based virus scanning can be configured as an Nginx/Istio proxy layer to scan all incoming HTTP traffic for malware payloads before requests reach application pods. See [[source-gitbook-deployment-deployment-guide-set-up-clamav-virus-scanning-for-incoming-traffic]].

**Network security:** Production deployments use Wireguard VPN gating operator/admin access, Istio mTLS for service-to-service traffic, and IPSec VPN tunnels for connections to external government systems. See [[source-gitbook-operations-deployment-deployment-guide-private-access-channel]].

## Variants and decisions

**External audit scope gap**: The four tested applications cover Registry, PBMS, SPAR, and G2P Bridge. Components not covered in the June 2025 audit include Consent Manager, AWE, IAM Service, Audit Manager, and ID Generator. These are internal-facing services with narrower attack surfaces, but they have not been independently tested.

**Audit Manager availability trade-off**: The 202-first design means events in the in-process queue are lost on a hard crash before the Kafka producer flushes them. This is an explicit availability vs. durability trade-off — callers are not blocked, but a sub-second window of events could be lost on pod restart. See [[entity-audit-manager]] Rationale.

**Partner API auth without Keycloak**: The Consent Manager's PDP path and the G2P Bridge Partner API both authenticate partners via signed JWS/JWT rather than Keycloak tokens. This is intentional — a Keycloak outage cannot block critical data-sharing or disbursement operations. Transport security (Istio mTLS / network policy) provides the network layer.

## Related concepts

- [[concept-audit-trail]]
- [[concept-consent-enforcement]]
- [[concept-partner-signing]]
- [[concept-openg2p-platform]]
