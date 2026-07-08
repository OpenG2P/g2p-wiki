---
title: GHSC API Penetration Re-Test Report for OpenG2P SPAR (June 2025)
type: source
slug: source-gdrive-pdf-1pxdivhyihevk07s6teyswvwlqhsmon7u
sources:
  - gdrive/pdf-1PxdivHyihEvk07S6TeYswVWLQhsMon7U.md
related:
  - entity-spar
tags:
  - security
  - penetration-testing
  - spar
  - api
  - audit
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: bf90e015fd109e45cf35c2fddac036c4bdbd208c3b275834b1e0d5481d97dd75
source_urls:
  - 'https://drive.google.com/file/d/1PxdivHyihEvk07S6TeYswVWLQhsMon7U/view'
---
## Origin

Google Drive PDF (id: `1PxdivHyihEvk07S6TeYswVWLQhsMon7U`); source URL: https://drive.google.com/file/d/1PxdivHyihEvk07S6TeYswVWLQhsMon7U/view; fetched 2026-06-09. The document is a proprietary re-test report produced by GH Solutions Consultants (GHSC) for OpenG2P, dated June 9, 2025, covering a re-assessment of the OpenG2P SPAR API.

## Summary

GHSC performed an initial API penetration test against OpenG2P SPAR between February 24 and March 10, 2025, identifying 3 vulnerabilities (2 medium, 1 informational). A re-test was conducted between June 1 and June 9, 2025 to verify remediations. The re-test confirmed that all 3 previously identified vulnerabilities were fully remediated with zero remaining findings. The application received an overall rating of A+ — the highest possible rating — indicating no major security flaws and strong adherence to industry best practices. The scope covered the SPAR mapper and self-service API endpoints on the `spar.explore.openg2p.org` host, assessed from both unauthenticated and authenticated attacker perspectives.

## Key claims

- All 3 vulnerabilities identified in the original assessment (2 medium-severity, 1 informational) were successfully remediated before the re-test.
- Post-remediation finding counts: Critical 0, High 0, Medium 0, Low 0, Informational 0.
- Application risk rating after re-test: **A+** (no major security flaws, strong adherence to best practices).
- Scope of testing was limited to `https://spar.explore.openg2p.org/api/mapper/docs` and `https://spar.explore.openg2p.org/api/selfservice/docs`.
- Testing methodology followed OWASP top vulnerability categories including injection, broken authentication, sensitive data exposure, broken access control, XSS, CSRF, and others (14 categories total).
- Destructive tests (e.g., DoS) were explicitly excluded from scope.
- The report represents a point-in-time snapshot as of the re-test completion date; subsequent changes may introduce new vulnerabilities.

## Terminology introduced

- **A+ application rating** — GHSC's highest application security tier: no major security flaws found, strong adherence to industry best practices.
- **Re-test** — a follow-up assessment conducted after an organization implements remediations from an initial pentest, to verify that identified vulnerabilities have been resolved.
- **GHSC (GH Solutions Consultants)** — the third-party cybersecurity firm contracted by OpenG2P to perform the assessment.

## Cross-references

- OpenG2P SPAR (Social Payment Account Registry) — the system under test.
- SPAR mapper API and SPAR self-service API — the two API surfaces assessed.
- OWASP (Open Web Application Security Project) — the testing framework referenced.

## Notes for synthesis

The detailed findings table in the report is listed as "None," meaning the original vulnerability details (what the 2 medium and 1 informational findings actually were) are not disclosed in this re-test document. The initial assessment report would be needed to understand what was fixed. The report is proprietary and marked confidential by GHSC. No specific remediation steps or vulnerability descriptions are present in this document — it only confirms successful closure.
