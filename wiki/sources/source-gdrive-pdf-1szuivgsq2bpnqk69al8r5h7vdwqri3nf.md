---
title: 'G2P Bridge API — Penetration Re-Test Report (GHSC, June 2025)'
type: source
slug: source-gdrive-pdf-1szuivgsq2bpnqk69al8r5h7vdwqri3nf
sources:
  - gdrive/pdf-1sZuIvgsq2bPnQK69Al8R5H7vDWQRI3nF.md
related: []
tags:
  - security
  - penetration-testing
  - g2p-bridge
  - ghsc
  - remediation
created: 2026-05-08T00:00:00.000Z
updated: 2026-05-08T00:00:00.000Z
confidence: high
source_hash: 27c57c4b9b43432ca5f68c47c6e97dbb16d45a355e9a036abd23a4218119edc7
source_urls:
  - 'https://drive.google.com/file/d/1sZuIvgsq2bPnQK69Al8R5H7vDWQRI3nF/view'
---
## Origin

Google Drive PDF (id: `1sZuIvgsq2bPnQK69Al8R5H7vDWQRI3nF`); source URL: https://drive.google.com/file/d/1sZuIvgsq2bPnQK69Al8R5H7vDWQRI3nF/view — a proprietary web application penetration re-test report produced by GH Solutions Consultants (GHSC) for OpenG2P, dated June 5, 2025, covering the G2P Bridge API.

## Summary

GHSC performed an initial penetration test of the OpenG2P G2P Bridge API between February 24 and March 10, 2025, identifying 7 vulnerabilities (1 High-risk, 6 Medium-risk). OpenG2P remediated all findings, and GHSC conducted a re-test between May 19 and June 5, 2025 to verify those remediations. All 7 vulnerabilities were confirmed resolved. The re-test assigned the application an overall security rating of A+, the highest possible rating, indicating no major security flaws and strong adherence to industry best practices. Specific remediations included JWT-based authentication, cryptographic signature verification, file upload size/type restrictions, database-level locks for race condition prevention, and more robust ID generation and validation.

## Key claims

- GHSC's initial assessment identified exactly 7 vulnerabilities in the G2P Bridge API: 1 High-risk and 6 Medium-risk; zero Critical, Low, or Informational.
- All 7 vulnerabilities were fully remediated by the OpenG2P team prior to the re-test.
- The re-test (May 19 – June 5, 2025) confirmed zero remaining vulnerabilities across all severity categories.
- The application received a final security rating of A+ ("no major security flaws, adheres strongly to industry best practices").
- Confirmed remediation measures: JWT-based authentication, cryptographic verification of signatures (or removal of unused signature fields), file size and type restrictions for uploads, database-level locks to prevent race conditions, and robust ID generation/validation.
- Testing scope covered `https://g2p-bridge.explore.openg2p.org/api/g2p-bridge/docs` and the GitHub repository `https://github.com/OpenG2P/openg2p-g2p-bridge`.
- Testing followed OWASP top vulnerability categories including injection, broken authentication, sensitive data exposure, XSS, broken access control, CSRF, and others.
- Testing was conducted from both unauthenticated and authenticated attacker perspectives.
- Potentially destructive tests (e.g., DoS) were not performed.

## Terminology introduced

- **G2P Bridge API** — the OpenG2P API component under test; accessible at `g2p-bridge.explore.openg2p.org`.
- **GHSC** — GH Solutions Consultants, the South Africa-based cybersecurity firm that conducted both the initial test and re-test.
- **Application rating A+** — GHSC's highest security rating, meaning no major flaws and strong adherence to best practices.
- **Re-test** — a follow-up penetration test conducted specifically to verify that previously identified vulnerabilities have been successfully remediated.

## Cross-references

- G2P Bridge (OpenG2P module/API)
- OpenG2P platform (parent organisation)
- OWASP (Open Web Application Security Project) testing methodology

## Notes for synthesis

- This report documents a security milestone for the G2P Bridge API — it is a compliance/assurance artefact, not a design or architecture document.
- The original 7 findings are not described in detail (the "Detailed findings table" section states "None" for all categories, as all were remediated before the re-test report was finalised); the specific vulnerability descriptions exist only in the original assessment report (not present in this document).
- The remediation list (JWT auth, signature verification, upload restrictions, DB locks, ID validation) provides useful signals about past weaknesses in the G2P Bridge API that synthesis passes for the G2P Bridge entity page should note as historical context.
- The explore environment (`explore.openg2p.org`) was the test target — may not represent production configuration exactly.
