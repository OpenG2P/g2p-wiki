---
title: 'Security Audit Assurance Letter — OpenG2P (GHSC, June 2025)'
type: source
slug: source-gdrive-pdf-1iwgumdbj-rkff5o1u5f9kre1wgpiwy-6
sources:
  - gdrive/pdf-1iWgumDbJ-RKfF5o1u5F9kre1wgpiWY-6.md
related:
  - concept-openg2p-security
  - entity-g2p-bridge
  - entity-pbms
  - entity-spar
tags:
  - security
  - penetration-testing
  - audit
  - compliance
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: a40322014d0793a04af70e5ebcd0fa2d27f9c3e4cab76c24ace55ba52ac03d7b
source_urls:
  - 'https://drive.google.com/file/d/1iWgumDbJ-RKfF5o1u5F9kre1wgpiWY-6/view'
---
## Origin

Google Drive PDF (id: `1iWgumDbJ-RKfF5o1u5F9kre1wgpiWY-6`), original URL: https://drive.google.com/file/d/1iWgumDbJ-RKfF5o1u5F9kre1wgpiWY-6/view; found inside Drive folder `12phue7q_DeP75APfrQtDV7G9optZx6rS`. Issued 18 June 2025 by GH Solutions Consultants (GHSC).

## Summary

GHSC conducted web and API penetration tests on four OpenG2P platform applications between March and June 2025, following OWASP and industry best-practice methodologies. Each application was assessed, vulnerabilities were catalogued and remediated, and a June 2025 re-test verified the fixes. All four applications achieved an A+ security rating. The overall risk posture of the OpenG2P platform is assessed as well within acceptable tolerances for a mission-critical humanitarian platform, with no unresolved high or medium residual risks remaining across any of the four applications.

## Key claims

- Four applications were tested: G2P Bridge API, PBMS (Payments and Beneficiary Management System), Social Registry, and SPAR API.
- G2P Bridge API: 7 vulnerabilities found (1 High, 6 Medium); all 7 fully remediated; A+ rating; no residual risk.
- PBMS: 15 vulnerabilities found (5 Medium, 8 Low, 2 Informational); all 15 fully remediated; A+ rating; no residual risk.
- Social Registry: 20 vulnerabilities found (2 High, 5 Medium, 11 Low, 2 Informational); 19 remediated, 1 low-risk accepted; A+ rating; no unacceptable residual risk.
- SPAR API: 3 vulnerabilities found (2 Medium, 1 Informational); all 3 fully remediated; A+ rating; no residual risk.
- Assessments conducted in accordance with OWASP and industry best practices.
- Issued by Principal Security Consultant Godfrey Kutumela of GH Solutions Consultants (GHSC) on 18 June 2025.

## Terminology introduced

- **A+ security rating** — highest risk rating awarded by GHSC, indicating an overall low-risk posture in line with best practices.
- **GHSC (GH Solutions Consultants)** — the independent third-party security consultancy that conducted and certified these assessments.
- **Residual risk** — any vulnerability left unremediated after the re-test; only one low-severity item was accepted (Social Registry), all others are zero.

## Cross-references

- G2P Bridge API
- PBMS (Payments and Beneficiary Management System)
- Social Registry
- SPAR API
- OWASP (methodology reference)

## Notes for synthesis

- This is a summary assurance letter, not a full penetration test report; detailed vulnerability descriptions, CVEs, and reproduction steps are not present in this document.
- The one accepted low risk in Social Registry is not described further — synthesis passes covering Social Registry security posture should note this gap and seek the underlying full report if available.
- The letter covers the period March–June 2025 and reflects the state as of 18 June 2025; it does not constitute a permanent security certification.
