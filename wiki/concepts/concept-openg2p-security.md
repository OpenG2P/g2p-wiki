---
title: OpenG2P Security Posture
type: concept
slug: concept-openg2p-security
sources:
  - raw/repos/openg2p-registry-gen2-apis/README.md
related:
  - concept-openg2p-platform
  - concept-openg2p-iam
  - concept-openg2p-stack
  - concept-openg2p-deployment
tags:
  - security
  - penetration-testing
  - audit
  - rbac
  - keycloak
  - owasp
created: 2026-05-09T00:00:00.000Z
updated: 2026-05-09T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
---
## Definition

OpenG2P's security posture rests on three pillars: a completed third-party penetration testing programme (June 2025), a layered identity and access control architecture, and application-level hardening including antivirus scanning, TLS, and secure HTTP headers. GH Solutions Consultants (GHSC) conducted web and API penetration tests on four OpenG2P applications between February and June 2025 following OWASP and industry best practices — G2P Bridge API, PBMS, SPAR, and Social Registry — and issued a Security Assurance Letter confirming that all identified vulnerabilities were remediated and re-tested clear ([[source-gdrive-pdf-1iwgumdbj-rkff5o1u5f9kre1wgpiwy-6]]).

## Where it appears

**Third-party audit reports (GHSC, June 2025):**
- [[source-gdrive-pdf-1iwgumdbj-rkff5o1u5f9kre1wgpiwy-6]] — Security Audit Assurance Letter; covers all four applications; confirms all-clear post-remediation
- [[source-gdrive-pdf-1gdijqbeusw9p7h9wlr0qwxiyfk5kepwy]] — PBMS penetration re-test; 15 vulnerabilities initially found across severity bands; all remediated
- [[source-gdrive-pdf-1klzcdq2wdrie4kkqd-rysysp7hzdn98]] — Social Registry penetration re-test; 20 vulnerabilities initially found; all remediated
- [[source-gdrive-pdf-1pxdivhyihevk07s6teyswvwlqhsmon7u]] — SPAR penetration re-test; 3 vulnerabilities (2 medium, 1 informational); all remediated
- [[source-gdrive-pdf-1szuivgsq2bpnqk69al8r5h7vdwqri3nf]] — G2P Bridge API penetration re-test; 7 vulnerabilities (1 High, 6 Medium); all remediated

**IAM and access controls:**
- [[source-gitbook-identity-and-access-management-security-controls]] — token strategy (HttpOnly cookies), CORS restrictions, CSRF protection, HTTP security headers
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security]] — Keycloak brute-force detection, MFA, password strength policies
- [[entity-openg2p-registry-gen2-apis]] — `@require_permissions` decorator with `<resource>:<action>` strings on every staff handler; distinct auth models per audience

**Application hardening:**
- [[source-gitbook-deployment-deployment-guide-set-up-clamav-virus-scanning-for-incoming-traffic]] — ClamAV antivirus scanning via Clammit proxy at Istio ingress for all incoming HTTP traffic
- [[source-gitbook-deployment-concepts-dns-and-certificates]] — admin interfaces restricted to WireGuard VPN; citizen-facing services on public internet with TLS

## Variants and decisions

- **Authentication delegation**: All authentication is handled by Keycloak (OIDC-compliant), keeping auth logic out of individual services. Keycloak supports configurable brute-force detection, MFA, and password policies per realm.
- **Centralised RBAC**: Authorisation is centralised in `openg2p-iam-service` rather than per-module. Staff portal endpoints enforce `<resource>:<action>` permission strings via `iam_core`'s `@require_permissions` decorator; the same pattern applies across all Gen2 staff APIs ([[entity-openg2p-registry-gen2-apis]]).
- **Token storage**: Access tokens are stored in HttpOnly cookies (not localStorage), preventing JavaScript XSS access. CORS is restricted to allowed origins; CSRF protection is applied ([[source-gitbook-identity-and-access-management-security-controls]]).
- **Network-layer segmentation**: Admin tooling (Rancher, OpenSearch, Keycloak admin) is only accessible over WireGuard VPN. ClamAV scans all inbound HTTP traffic at the Istio ingress layer before it reaches application services.
- **Audit trail**: The Registry deployment chart exposes `global.auditEnabled` and `global.auditManagerUrl` configuration for emitting audit events to an OpenG2P Audit Manager service (available from staff-portal-api 1.1.x). The Audit Manager itself is not yet ingested as an entity page.

**Gaps in available sources:**
- Encryption-at-rest policy (database-level encryption) is not documented in ingested sources.
- The tested applications (PBMS, SPAR, G2P Bridge) do not yet have entity pages; their internal security controls are known only from audit summaries.
- The Registry Gen2 APIs were under development at the time of the February–June 2025 test window; their audit status is not confirmed in the ingested sources.

## Related concepts

- [[concept-openg2p-iam]]
- [[concept-openg2p-platform]]
- [[concept-openg2p-deployment]]
