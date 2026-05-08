---
title: 'PBMS Application Penetration Re-Test Report (GHSC, June 2025)'
type: source
slug: source-gdrive-pdf-1gdijqbeusw9p7h9wlr0qwxiyfk5kepwy
sources:
  - gdrive/pdf-1GDIjQBeusw9p7h9WLR0qWXiyFk5KEpwY.md
related:
  - concept-openg2p-security
tags:
  - security
  - penetration-testing
  - pbms
  - owasp
  - compliance
created: 2026-05-08T00:00:00.000Z
updated: 2026-05-08T00:00:00.000Z
confidence: high
source_hash: 5d2d7dc35cc6fcad6daa9776ac12d27d4b542e0f4354f9cf9bf5c9b8d23abb50
source_urls:
  - 'https://drive.google.com/file/d/1GDIjQBeusw9p7h9WLR0qWXiyFk5KEpwY/view'
---
## Origin

Google Drive PDF (`1GDIjQBeusw9p7h9WLR0qWXiyFk5KEpwY`): web application penetration re-test report produced by GH Solutions Consultants (GHSC) for OpenG2P PBMS, dated June 18, 2025. Source URL: https://drive.google.com/file/d/1GDIjQBeusw9p7h9WLR0qWXiyFk5KEpwY/view

## Summary

GHSC conducted an initial penetration test of the OpenG2P PBMS environment between February 24 and March 10, 2025, identifying 15 vulnerabilities across critical, high, medium, low, and informational severity bands. OpenG2P implemented remediations, and GHSC performed a retest between May 19 and June 4, 2025 to verify effectiveness. Of the 15 original findings, 13 were successfully remediated; 2 medium-severity issues remain open. The overall application risk rating after retesting is B (medium risk), meaning no major security flaws exist but some issues warrant near-term attention. The two unresolved findings both affect the ODK module login surface and relate to account lockout policy and the absence of multi-factor authentication.

## Key claims

- Original assessment found 15 vulnerabilities: 0 critical, 0 high, 5 medium, 8 low, 2 informational.
- Retest confirmed 13 of 15 vulnerabilities remediated; 2 medium-severity issues remain unresolved.
- Post-retest severity breakdown: 0 critical, 0 high, 2 medium, 0 low, 0 informational.
- The application's overall risk rating is **B** (medium risk) following remediation.
- **Unresolved Issue #1 — No Account Lockout**: ODK login (`https://odk.explore.openg2p.org/`) does not lock accounts after repeated failed attempts; GHSC made 10 consecutive failed logins and then successfully authenticated. OWASP/PCI recommendation is lockout after 6 failed attempts.
- **Unresolved Issue #2 — No MFA**: ODK login does not offer multi-factor authentication, leaving accounts exposed if credentials are compromised. GHSC recommends offering MFA as an option and requiring it for administrator accounts.
- Scope included PBMS, OpenSearch (logging and reporting), MinIO, ODK, eSignet, Superset, Kafka, and the beneficiary self-service portal, all under the `explore.openg2p.org` domain.
- Testing was conducted both unauthenticated and as an authenticated admin user across all in-scope modules.
- DoS attacks were explicitly excluded from testing.
- The report represents a point-in-time snapshot; the security posture may change as the environment evolves.

## Terminology introduced

- **PBMS** — Programme and Beneficiary Management System; the primary OpenG2P application under test.
- **GHSC** — GH Solutions Consultants; the external security firm that conducted the assessment.
- **Application risk rating B** — GHSC's scale: A+ (no flaws), A (low risk), B (medium risk, no major flaws), C (high risk), D (severe/critical risk). OpenG2P PBMS is rated B after retesting.
- **Retest** — a follow-up engagement to verify that previously identified vulnerabilities have been successfully remediated.

## Cross-references

- ODK (Open Data Kit) — one of the in-scope modules; both remaining vulnerabilities are located on its login surface.
- eSignet — in-scope authentication/identity module.
- MinIO — object storage component included in scope.
- Keycloak — identity provider referenced in the test credentials table (covers Social Registry and PBMS).
- OpenSearch — logging and reporting infrastructure included in scope.
- Superset — analytics/dashboard component included in scope.
- Kafka — event streaming component (reporting instance) included in scope.

## Notes for synthesis

- Both unresolved findings target the ODK login endpoint specifically, not the core PBMS or Keycloak surfaces. Entity pages for ODK and PBMS should note these open security gaps if they exist.
- The tested environment is `explore.openg2p.org` (a demo/explore environment), not a named production deployment. Claims about security posture apply to this environment at the time of testing; production hardening state is unknown.
- The detailed findings table in the source mentions "three unresolved medium-level vulnerabilities" in the narrative section but the summary table shows only 2 remaining — a minor internal inconsistency in the report. The finding details section lists only 2 open issues, so 2 is the authoritative count.
- The report does not disclose the details of the 13 remediated vulnerabilities; only the 2 open issues are described in full.
