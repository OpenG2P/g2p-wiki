---
title: PBMS Application Penetration Re-Test Report (June 2025)
type: source
slug: source-gdrive-pdf-1gdijqbeusw9p7h9wlr0qwxiyfk5kepwy
sources:
  - gdrive/pdf-1GDIjQBeusw9p7h9WLR0qWXiyFk5KEpwY.md
related:
  - concept-openg2p-security
  - entity-openg2p-deployment
  - entity-pbms
tags:
  - security
  - penetration-testing
  - pbms
  - owasp
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 5d2d7dc35cc6fcad6daa9776ac12d27d4b542e0f4354f9cf9bf5c9b8d23abb50
source_urls:
  - 'https://drive.google.com/file/d/1GDIjQBeusw9p7h9WLR0qWXiyFk5KEpwY/view'
---
## Origin

Google Drive PDF (id: `1GDIjQBeusw9p7h9WLR0qWXiyFk5KEpwY`); source URL: https://drive.google.com/file/d/1GDIjQBeusw9p7h9WLR0qWXiyFk5KEpwY/view — a web application penetration re-test report produced by GHSC for OpenG2P PBMS, dated June 18, 2025, covering a retest window of 2025-05-19 to 2025-06-04.

## Summary

GHSC conducted an initial penetration test of the OpenG2P PBMS environment between February 24 and March 10, 2025, identifying 15 vulnerabilities (0 critical, 0 high, 5 medium, 8 low, 2 informational). A retest in May–June 2025 verified that 13 of those 15 issues were remediated. Two medium-severity findings remain open: the ODK module lacks an account lockout policy (enabling brute-force attempts) and lacks a multi-factor authentication option. The assessed application environment includes PBMS, OpenSearch (logging and reporting), MinIO, ODK, eSignet, Superset, Kafka, and a beneficiary self-service portal, all under the `explore.openg2p.org` subdomain. The overall application risk rating after the retest is **B** (medium risk).

## Key claims

- 15 vulnerabilities were identified in the initial assessment; 13 were remediated before the retest.
- 2 medium-risk vulnerabilities remain unresolved as of the retest completion (2025-06-04).
- **Issue #1 — No Account Lockout** (ODK): GHSC made 10 consecutive failed login attempts and then logged in successfully, confirming no lockout policy is enforced at `https://odk.explore.openg2p.org/`.
- **Issue #2 — No MFA Option** (ODK): Multi-factor authentication is not available, leaving accounts at elevated risk if credentials are stolen.
- Both remaining issues are rated **Medium** overall risk, **High** user risk, no infrastructure risk, medium attack complexity.
- No critical or high-risk findings remained after remediation.
- Testing used OWASP testing protocols and tools including Burp Suite Pro, Nikto, Nmap, sqlmap, testssl.sh.
- The scope covered both unauthenticated and authenticated attacker perspectives, with admin credentials provided for Keycloak, MinIO, ODK, and PBMS modules.
- Denial-of-Service testing was explicitly excluded from scope.

## Terminology introduced

- **GHSC** — GH Solutions Consultants, the security firm contracted to perform the assessment.
- **Application risk rating B** — GHSC's scale (D through A+); B denotes medium risk: no major flaws but issues warranting near-term remediation.
- **Retest** — a follow-up assessment performed after the client implements remediations, verifying whether previously identified findings are resolved.

## Cross-references

- PBMS (Payment and Benefit Management System) — the primary OpenG2P module under test.
- ODK (Open Data Kit) — the specific affected location for both remaining medium findings.
- eSignet — in scope for testing.
- MinIO — object storage component in scope; admin credentials provided for testing.
- OpenSearch — logging and reporting dashboards in scope.
- Superset — analytics dashboard in scope.
- Kafka — reporting pipeline component in scope.
- Keycloak — identity/IAM layer in scope (covering both SR and PBMS).
- Beneficiary self-service portal (`beneficiary.explore.openg2p.org`) — in scope.

## Notes for synthesis

- The two unresolved findings are scoped to the ODK module specifically, not to the core PBMS application; any entity page for ODK or for PBMS security posture should note these open items.
- The report is a "snapshot in time" (the assessor's own caveat) — the findings describe the state as of June 2025 and may have been addressed since.
- The tested environment is the `explore.openg2p.org` sandbox/demo environment, not a named production deployment; the degree to which findings apply to production deployments is unstated.
- The report redacts no credentials in the source document — the test credentials listed (email/password) were ephemeral assessment credentials and should not be treated as live secrets, but the synthesis pass should not surface them in entity pages.
