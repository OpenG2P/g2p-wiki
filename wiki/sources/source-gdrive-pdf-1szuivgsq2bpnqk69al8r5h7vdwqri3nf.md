---
title: 'Penetration Re-Test Report: G2P Bridge API (June 2025)'
type: source
slug: source-gdrive-pdf-1szuivgsq2bpnqk69al8r5h7vdwqri3nf
sources:
  - gdrive/pdf-1sZuIvgsq2bPnQK69Al8R5H7vDWQRI3nF.md
related:
  - concept-openg2p-security
  - entity-g2p-bridge
tags:
  - security
  - penetration-testing
  - g2p-bridge
  - remediation
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 27c57c4b9b43432ca5f68c47c6e97dbb16d45a355e9a036abd23a4218119edc7
source_urls:
  - 'https://drive.google.com/file/d/1sZuIvgsq2bPnQK69Al8R5H7vDWQRI3nF/view'
---
## Origin

Google Drive PDF (`1sZuIvgsq2bPnQK69Al8R5H7vDWQRI3nF`): Web Application Penetration Re-Test Report for OpenG2P G2P Bridge API, produced by GH Solutions Consultants (GHSC), dated June 5, 2025. Source: https://drive.google.com/file/d/1sZuIvgsq2bPnQK69Al8R5H7vDWQRI3nF/view

## Summary

GHSC performed an initial penetration test of the OpenG2P G2P Bridge API between February 24 and March 10, 2025, identifying 7 vulnerabilities (1 High-risk, 6 Medium-risk). A retest was conducted between May 19 and June 5, 2025 to verify remediation. All 7 vulnerabilities were confirmed resolved, based on JIRA ticket review and developer comments. The G2P Bridge API was awarded an A+ application risk rating — the highest tier, indicating no major security flaws and strong adherence to industry best practices. The scope covered `https://g2p-bridge.explore.openg2p.org/api/g2p-bridge/docs` and the corresponding GitHub repository.

## Key claims

- Initial assessment (Feb–Mar 2025) found 7 vulnerabilities: 1 High-risk, 6 Medium-risk, 0 Critical.
- All 7 vulnerabilities were fully remediated by OpenG2P prior to the retest.
- Remediations included: JWT-based authentication, cryptographic signature verification (or removal of unused signature fields), file size and type restrictions for uploads, database-level locks to prevent race conditions, and more robust ID generation/validation.
- The retest (May–Jun 2025) confirmed 0 remaining findings across all severity levels.
- The G2P Bridge API received a final application risk rating of A+, the highest possible rating.
- Testing scope was OWASP top vulnerabilities plus general security best practices, conducted from both unauthenticated and authenticated attacker perspectives.
- Potentially destructive tests (e.g., DoS) were not performed.

## Terminology introduced

- **G2P Bridge API** — the OpenG2P API component that was the subject of this security assessment, accessible at `g2p-bridge.explore.openg2p.org`.
- **Application risk rating (A+)** — GHSC's tiered rating for overall application security posture; A+ indicates no major flaws and strong adherence to best practices.
- **GHSC** — GH Solutions Consultants, the third-party security firm that conducted the assessment.

## Cross-references

- OpenG2P G2P Bridge (module/repository: `openg2p-g2p-bridge`)
- OWASP top vulnerability categories (referenced as the testing framework)
- JIRA (used by OpenG2P team to track and document remediation)

## Notes for synthesis

- This is a retest report only; the original assessment report (Feb–Mar 2025) is a separate document not present in the current source set and would contain the detailed vulnerability descriptions.
- No finding details are included in this report (all tables show "None") because all findings were remediated — the detail of what was found lives in the original assessment report or associated JIRA tickets.
- The specific remediation for the 1 High-risk finding is not individually described; only aggregate remediation steps are listed.
- The environment tested (`explore.openg2p.org`) is described as a client-provided environment, which may differ from production; the report notes this as a general constraint.

## Links in the source

- [OpenG2P/openg2p-g2p-bridge](https://github.com/OpenG2P/openg2p-g2p-bridge)
