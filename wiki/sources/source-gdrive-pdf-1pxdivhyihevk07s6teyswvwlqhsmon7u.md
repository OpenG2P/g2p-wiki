---
title: API Penetration Re-Test Report for OpenG2P SPAR (June 2025)
type: source
slug: source-gdrive-pdf-1pxdivhyihevk07s6teyswvwlqhsmon7u
sources:
  - gdrive/pdf-1PxdivHyihEvk07S6TeYswVWLQhsMon7U.md
related: []
tags:
  - security
  - penetration-testing
  - spar
  - ghsc
  - api-security
created: 2026-05-08T00:00:00.000Z
updated: 2026-05-08T00:00:00.000Z
confidence: high
source_hash: bf90e015fd109e45cf35c2fddac036c4bdbd208c3b275834b1e0d5481d97dd75
source_urls:
  - 'https://drive.google.com/file/d/1PxdivHyihEvk07S6TeYswVWLQhsMon7U/view'
---
## Origin

PDF report from Google Drive (https://drive.google.com/file/d/1PxdivHyihEvk07S6TeYswVWLQhsMon7U/view), produced by GH Solutions Consultants (GHSC) on June 9, 2025 as an API penetration re-test report for OpenG2P SPAR.

## Summary

GHSC conducted an initial API penetration test of OpenG2P SPAR between February 24 and March 10, 2025, identifying 3 vulnerabilities (2 medium severity, 1 informational). OpenG2P remediated all findings, and GHSC performed a re-test between June 1 and June 9, 2025 to verify the fixes. The re-test confirmed that all 3 previously identified vulnerabilities were successfully resolved, with no new findings discovered. The final application risk rating is A+ — no major security flaws, adhering strongly to industry best practices. Testing covered the SPAR mapper and self-service API endpoints on the explore environment, assessed from both unauthenticated and authenticated attacker perspectives using OWASP testing protocols.

## Key claims

- Initial assessment (Feb–Mar 2025) identified 3 vulnerabilities: 2 medium, 0 high, 0 critical, 1 informational.
- Re-test (Jun 1–9, 2025) confirmed all 3 vulnerabilities were fully remediated; 0 remaining issues.
- Final application risk rating: **A+** (no major security flaws, strong adherence to industry best practices).
- Scope was limited to two URLs: `https://spar.explore.openg2p.org/api/mapper/docs` and `https://spar.explore.openg2p.org/api/selfservice/docs`.
- Testing was conducted from both unauthenticated and authenticated attacker perspectives.
- Denial of Service tests were explicitly excluded from scope.
- GHSC used OWASP testing protocols covering 14 vulnerability categories including injection, broken authentication, XSS, broken access control, and others.
- The report represents a point-in-time snapshot; subsequent changes may introduce new vulnerabilities outside the assessed scope.

## Terminology introduced

- **SPAR** — the OpenG2P module under test; exposes mapper and self-service APIs.
- **Application risk rating (A+)** — GHSC's scale from D (severe) to A+ (no major flaws); OpenG2P SPAR achieved A+ after remediation.
- **GHSC** — GH Solutions Consultants, the external security firm that conducted the assessment.

## Cross-references

- OpenG2P SPAR (Social Protection Account Registry) — the system under test.
- SPAR mapper API (`/api/mapper/docs`).
- SPAR self-service API (`/api/selfservice/docs`).
- OWASP top vulnerabilities methodology.

## Notes for synthesis

- The report does not disclose the specific nature of the 2 medium-severity or 1 informational finding — only that they were remediated. Any entity page for SPAR cannot claim specific vulnerability details from this source.
- The tested environment is `spar.explore.openg2p.org` (explore/sandbox environment), not production. The report explicitly notes the snapshot nature and that production differences may exist.
- This report is a re-test only; the original penetration test report (if separately ingested) would contain the detailed finding descriptions.
