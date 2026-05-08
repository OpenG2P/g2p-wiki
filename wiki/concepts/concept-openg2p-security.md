---
title: OpenG2P Security Posture
type: concept
slug: concept-openg2p-security
sources:
  - raw/repos/openg2p-registry-gen2-deployment/README.md
related:
  - concept-openg2p-platform
  - concept-openg2p-stack
  - concept-openg2p-modules
tags:
  - security
  - penetration-testing
  - audit
  - rbac
  - keycloak
  - iam
created: 2026-05-08T00:00:00.000Z
updated: 2026-05-08T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/README.md
---
## Definition

OpenG2P's security posture is established through layered controls: a decoupled IAM architecture (Keycloak for authentication, a dedicated `openg2p-iam-service` for RBAC), transport and session security controls (HttpOnly cookies, CORS, CSRF protection), and third-party penetration testing of all major modules. In June 2025, GH Solutions Consultants (GHSC) issued a security assurance letter covering the four primary OpenG2P applications — G2P Bridge API, PBMS, Social Registry, and SPAR — following OWASP-methodology penetration tests conducted between February and June 2025. All identified vulnerabilities were remediated before the assurance letter was issued.

## Where it appears

- [[source-gdrive-pdf-1iwgumdbj-rkff5o1u5f9kre1wgpiwy-6]] — GHSC security assurance letter for the full platform (June 2025)
- [[source-gdrive-pdf-1gdijqbeusw9p7h9wlr0qwxiyfk5kepwy]] — PBMS penetration re-test report (15 initial findings, all remediated)
- [[source-gdrive-pdf-1klzcdq2wdrie4kkqd-rysysp7hzdn98]] — Social Registry penetration re-test report (20 initial findings, all remediated)
- [[source-gdrive-pdf-1pxdivhyihevk07s6teyswvwlqhsmon7u]] — SPAR API penetration re-test report (3 findings: 2 medium, 1 informational, all remediated)
- [[source-gdrive-pdf-1szuivgsq2bpnqk69al8r5h7vdwqri3nf]] — G2P Bridge API penetration re-test report (7 findings: 1 high, 6 medium, all remediated)
- [[source-gitbook-identity-and-access-management-readme]] — IAM architecture overview; RBAC via iam-service, auth via Keycloak
- [[source-gitbook-identity-and-access-management-security-controls]] — token strategy, HttpOnly cookies, CORS, CSRF protection
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security]] — Keycloak-level controls: password policies, brute-force detection, MFA
- [[source-gitbook-deployment-deployment-guide-set-up-clamav-virus-scanning-for-incoming-traffic]] — ClamAV antivirus proxy for HTTP ingress traffic

## Variants and decisions

- **IAM split**: Authentication is delegated to an external IdP (Keycloak by default, but swappable). Authorisation (RBAC) is centralised in `openg2p-iam-service` — a deliberate separation that allows the auth provider to be replaced without rewriting permission logic across modules.
- **Token storage**: Access tokens are stored in HttpOnly cookies (not localStorage), preventing JavaScript-based exfiltration. This is an explicit security control documented in [[source-gitbook-identity-and-access-management-security-controls]].
- **Staff vs partner auth**: The Staff Portal API uses `iam_core`'s `@require_permissions` decorator with `<resource>:<action>` strings. The Partner API uses a distinct authentication mechanism (API key or OAuth at the gateway), not the same role-based system. See [[entity-openg2p-registry-gen2-apis]].
- **Keycloak hardening**: Keycloak deployments can optionally enable password strength policies, account lockout via brute-force detection, and MFA — all documented as available but not enforced by default. Operators are expected to activate these for production.
- **Virus scanning**: ClamAV is available as an HTTP ingress proxy for scanning uploaded files. This is an optional deployment concern, not a hard platform requirement.
- **Audit trail**: The Registry deployment chart exposes `global.auditEnabled` and `global.auditManagerUrl` to route audit events to the OpenG2P Audit Manager service — available from staff-portal-api 1.1.x. This is a platform-level audit control, not module-specific.
- **Findings profile**: The four GHSC pen tests show an initial aggregate of 45 findings (across all severity bands) across four modules, with zero findings surviving remediation by June 2025. The single High finding was in the G2P Bridge API. No Critical findings were reported across any module.

## Related concepts

- [[concept-openg2p-platform]]
- [[concept-openg2p-stack]]
- [[concept-openg2p-deployment]]
