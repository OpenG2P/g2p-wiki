---
title: 'Security Audit Assurance Letter — OpenG2P Platform (GHSC, June 2025)'
type: source
slug: source-gdrive-pdf-1iwgumdbj-rkff5o1u5f9kre1wgpiwy-6
sources:
  - gdrive/pdf-1iWgumDbJ-RKfF5o1u5F9kre1wgpiWY-6.md
related: []
tags:
  - security
  - audit
  - penetration-testing
  - compliance
created: 2026-05-08T00:00:00.000Z
updated: 2026-05-08T00:00:00.000Z
confidence: high
source_hash: a40322014d0793a04af70e5ebcd0fa2d27f9c3e4cab76c24ace55ba52ac03d7b
source_urls:
  - 'https://drive.google.com/file/d/1iWgumDbJ-RKfF5o1u5F9kre1wgpiWY-6/view'
---
## Origin

Google Drive PDF (id: `1iWgumDbJ-RKfF5o1u5F9kre1wgpiWY-6`), sourced from https://drive.google.com/file/d/1iWgumDbJ-RKfF5o1u5F9kre1wgpiWY-6/view, inside Drive folder `12phue7q_DeP75APfrQtDV7G9optZx6rS`; a formal Security Audit Assurance Letter issued by GH Solutions Consultants (GHSC) on 18 June 2025.

## Summary

GH Solutions Consultants (GHSC) conducted web and API penetration tests on four OpenG2P applications between March and June 2025, following OWASP and industry best practices. The four applications assessed were: G2P Bridge API, PBMS (Payments and Beneficiary Management System), Social Registry, and SPAR API. All four received an A+ security rating — the highest available — following a remediation cycle. Across the four applications, a combined total of 45 vulnerabilities were identified in the initial assessment; all but one low-risk accepted finding in Social Registry were fully remediated and verified in a June 2025 re-test. GHSC concludes that OpenG2P's overall risk posture is within acceptable tolerances for a mission-critical humanitarian platform.

## Key claims

- GHSC independently assessed four OpenG2P applications between March and June 2025 using OWASP and industry best-practice methodologies.
- G2P Bridge API: 7 vulnerabilities found (1 High, 6 Medium); all 7 remediated; A+ rating; zero residual risk.
- PBMS: 15 vulnerabilities found (5 Medium, 8 Low, 2 Informational); all 15 remediated; A+ rating; zero residual risk.
- Social Registry: 20 vulnerabilities found (2 High, 5 Medium, 11 Low, 2 Informational); 19 remediated, 1 low-risk accepted; A+ rating; effectively zero residual risk.
- SPAR API: 3 vulnerabilities found (2 Medium, 1 Informational); all 3 remediated; A+ rating; zero residual risk.
- All four applications achieved an A+ rating, the highest available risk rating, indicating a low overall risk posture.
- GHSC characterises OpenG2P's overall risk posture as well within acceptable tolerances for a mission-critical platform serving development and humanitarian needs.
- The letter is signed by Mr. Godfrey Kutumela, Principal Security Consultant at GHSC, issued 18 June 2025.

## Terminology introduced

- **A+ security rating** — highest risk rating awarded by GHSC's assessment methodology, indicating a low-risk application posture.
- **GHSC (GH Solutions Consultants)** — the independent security consultancy that conducted the audits and issued this assurance letter.
- **PBMS** — Payments and Beneficiary Management System; one of the four OpenG2P applications assessed.
- **G2P Bridge API** — API layer assessed as part of the OpenG2P platform security audit.
- **SPAR API** — Social Protection Account Registry API; one of the four assessed applications.

## Cross-references

- G2P Bridge API (OpenG2P platform component)
- PBMS — Payments and Beneficiary Management System (OpenG2P platform component)
- Social Registry (OpenG2P platform component)
- SPAR API / Social Protection Account Registry (OpenG2P platform component)
- OWASP (methodology referenced for assessment standards)

## Notes for synthesis

- This is an assurance letter, not a detailed technical report; vulnerability details, CVEs, and specific remediation steps are not included.
- The letter covers assessments conducted March–June 2025 with a re-test in June 2025; results reflect the post-remediation state as of the issue date (18 June 2025).
- One low-risk finding in Social Registry was accepted rather than remediated; no specifics are provided.
- The document does not enumerate which OWASP categories the vulnerabilities fell under, limiting traceability for entity synthesis passes.
- Future synthesis passes covering Social Registry, PBMS, G2P Bridge, or SPAR entities may cite this as evidence of external security validation at a point in time.
