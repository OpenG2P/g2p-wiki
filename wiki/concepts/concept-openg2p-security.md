---
title: OpenG2P Security Posture
type: concept
slug: concept-openg2p-security
sources:
  - source-gdrive-pdf-1iwgumdbj-rkff5o1u5f9kre1wgpiwy-6
  - source-gdrive-pdf-1gdijqbeusw9p7h9wlr0qwxiyfk5kepwy
  - source-gdrive-pdf-1klzcdq2wdrie4kkqd-rysysp7hzdn98
  - source-gdrive-pdf-1pxdivhyihevk07s6teyswvwlqhsmon7u
  - source-gdrive-pdf-1szuivgsq2bpnqk69al8r5h7vdwqri3nf
  - source-gitbook-identity-and-access-management-security-controls
  - >-
    source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security
  - >-
    source-gitbook-deployment-deployment-guide-set-up-clamav-virus-scanning-for-incoming-traffic
related:
  - concept-iam-rbac
  - concept-openg2p-deployment
  - concept-openg2p-platform
tags:
  - security
  - pentest
  - audit
  - OWASP
  - IAM
created: 2026-05-12T00:00:00.000Z
updated: 2026-05-12T00:00:00.000Z
confidence: high
source_urls:
  - null
  - null
  - null
  - null
  - null
  - null
  - null
  - null
---
## Definition

OpenG2P underwent formal third-party penetration testing by GH Solutions Consultants (GHSC) in 2025, covering four major platform applications: Registry, PBMS, SPAR, and G2P Bridge. Tests followed OWASP and industry best practices. Initial tests ran February–March 2025 and found a combined 45+ vulnerabilities across severity bands: PBMS had 15, Social Registry had 20, SPAR had 3, and G2P Bridge had 7 (1 high-risk, 6 medium-risk). OpenG2P remediated all findings. Re-tests ran May–June 2025 and confirmed full remediation; GHSC issued a Security Audit Assurance Letter in June 2025 covering all four applications. Beyond the pentest programme, security controls operate at multiple layers: the IAM layer enforces HttpOnly cookie token storage, HTTP security headers, CORS configuration, and CSRF protection; Keycloak enforces password strength policies, brute-force account lockout, and optional MFA; and ClamAV antivirus scanning via a Clammit proxy can be configured at HTTP ingress.

## Where it appears

- [[source-gdrive-pdf-1iwgumdbj-rkff5o1u5f9kre1wgpiwy-6]] — Security Audit Assurance Letter (GHSC, June 2025); covers all four applications
- [[source-gdrive-pdf-1gdijqbeusw9p7h9wlr0qwxiyfk5kepwy]] — PBMS Penetration Re-Test Report (15 initial vulnerabilities, all remediated)
- [[source-gdrive-pdf-1klzcdq2wdrie4kkqd-rysysp7hzdn98]] — Social Registry Penetration Re-Test Report (20 initial vulnerabilities, all remediated)
- [[source-gdrive-pdf-1pxdivhyihevk07s6teyswvwlqhsmon7u]] — SPAR Penetration Re-Test Report (3 initial vulnerabilities, all remediated)
- [[source-gdrive-pdf-1szuivgsq2bpnqk69al8r5h7vdwqri3nf]] — G2P Bridge Penetration Re-Test Report (7 initial vulnerabilities, all remediated)
- [[source-gitbook-identity-and-access-management-security-controls]] — Token handling, HTTP headers, CORS/CSRF controls
- [[source-gitbook-deployment-deployment-guide-keycloak-keycloak-advanced-security]] — Keycloak brute-force detection, MFA, password policies
- [[source-gitbook-deployment-deployment-guide-set-up-clamav-virus-scanning-for-incoming-traffic]] — ClamAV antivirus at HTTP ingress
- [[concept-iam-rbac]] — IAM architecture including RBAC controls and token strategy
- [[source-gitbook-deployment-concepts-dns-and-certificates]] — Network-layer security: admin UIs restricted to WireGuard VPN

## Variants and decisions

- **Per-module pentest assurance**: each of the four applications received a separate report and remediation cycle. Implementers can cite module-specific assurance documents.
- **Token storage — HttpOnly cookies**: Access Tokens are stored in HttpOnly cookies rather than localStorage, mitigating XSS-based token theft. Explicit design choice documented in the IAM controls guide.
- **MFA**: enabled per Keycloak realm; not mandatory by default. Operators must explicitly configure it.
- **ClamAV antivirus**: documented as an optional deployment; operators enable it explicitly. Not included in the default Commons chart install.
- **Network perimeter**: admin/operator UIs sit behind WireGuard VPN by default; only citizen-facing portals are accessible on the public internet.

## Related concepts

- [[concept-iam-rbac]]
- [[concept-openg2p-deployment]]
- [[concept-openg2p-platform]]
