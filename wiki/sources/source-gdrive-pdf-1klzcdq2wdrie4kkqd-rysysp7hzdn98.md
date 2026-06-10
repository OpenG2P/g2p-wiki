---
title: 'Pentest Re-Test Report: OpenG2P Social Registry (June 2025)'
type: source
slug: source-gdrive-pdf-1klzcdq2wdrie4kkqd-rysysp7hzdn98
sources:
  - gdrive/pdf-1kLZcdq2WdRIE4KkQD_-rYsysP7HZdn98.md
related: []
tags:
  - security
  - pentest
  - social-registry
  - owasp
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: e59be8618650d6345a0d43a4c26dd4a8b8025f86c161d8a104eb54dc4aae7d61
source_urls:
  - 'https://drive.google.com/file/d/1kLZcdq2WdRIE4KkQD_-rYsysP7HZdn98/view'
---
## Origin

Google Drive PDF (id: `1kLZcdq2WdRIE4KkQD_-rYsysP7HZdn98`), sourced from https://drive.google.com/file/d/1kLZcdq2WdRIE4KkQD_-rYsysP7HZdn98/view; a proprietary re-test report produced by GHSC for OpenG2P, dated June 18, 2025, covering the Social Registry web application penetration re-test conducted between 2025-05-19 and 2025-06-05.

## Summary

GHSC performed an initial penetration test of the OpenG2P Social Registry application between February 24 and March 10, 2025, identifying 20 vulnerabilities across Critical, High, Medium, Low, and Informational severity categories. A follow-up re-test (May–June 2025) confirmed that 19 of the 20 findings were remediated or formally risk-accepted. One Low-risk finding — weak input validation allowing potentially dangerous characters (e.g., `<`, `>`) in admin-facing input fields — remains open, with the OpenG2P team accepting the risk on grounds that Odoo's default output escaping provides adequate protection in a trusted admin-only context. The application received an overall rating of **A** (low-risk), indicating a limited attack surface and no significantly exploitable flaws remaining.

## Key claims

- Initial assessment found 20 vulnerabilities: 0 Critical, 2 High, 5 Medium, 11 Low, 2 Informational.
- After re-test: 0 Critical, 0 High, 0 Medium remaining; 1 Low unresolved; 0 Informational remaining.
- The sole unresolved finding (JIRA G2P-3160) is weak input validation: dangerous characters (`<`, `>`) are permitted in many user input fields and returned unencoded, creating a potential future XSS risk.
- OpenG2P accepted this risk on the basis that (a) Odoo escapes HTML output by default and (b) the portal is admin-facing with a limited, trusted user base.
- GHSC notes that the risk could materialise if the application scope or user base expands, or if other less-secure downstream systems process the data.
- The scope of the test covered: `socialregistry.explore.openg2p.org`, OpenSearch logging/reporting endpoints, MinIO, ODK, eSignet, Superset, Kafka-reporting, and a beneficiary self-service endpoint.
- Testing methodology followed OWASP top vulnerability categories including injection, broken authentication, XSS, broken access control, CSRF, insecure deserialization, and others.
- Testing was conducted from two perspectives: unauthenticated attacker and authenticated user.
- No DoS attacks were performed; all scans used "safe checks enabled."

## Terminology introduced

- **GHSC** — GH Solutions Consultants, the cybersecurity firm that conducted the assessment.
- **Application rating A** — GHSC's scale descriptor for low-risk applications with a limited attack surface and no significantly exploitable flaws.
- **Risk acknowledged** — OpenG2P's formal posture for accepting a known finding without full technical remediation, with documented justification.
- **JIRA G2P-3160** — the ticket tracking the unresolved weak input validation finding.

## Cross-references

- OpenG2P Social Registry web application (the primary system under test)
- Odoo backend (underlying framework whose default HTML escaping is cited as a mitigating control)
- eSignet (in scope for the test)
- ODK (in scope for the test)
- MinIO (in scope for the test)
- Keycloak (credential module listed in test scope)
- OpenSearch (logging and reporting endpoints in scope)
- Superset (in scope for the test)

## Notes for synthesis

- This report is a **re-test** document, not the original assessment; the original findings detail is not present in this source. The synthesis pass should note that the original 20-finding assessment report is a separate document not yet ingested.
- The remediation note for the unresolved finding contains an apparent copy-paste error: the "Remediation" field reads "Obtain or renew the TLS certificate to ensure the serial number is strictly positive" — this text does not match the XSS/input-validation finding and is likely a template artefact. The "References / Original Remediation" block immediately below contains the correct guidance (encode output; use server-side character whitelists).
- Test credentials (usernames, passwords) appear in the source. These should not be surfaced in any downstream wiki page.
- The scope URLs (`*.explore.openg2p.org`) appear to be a shared demo/exploration environment, not production. Entity pages for Social Registry should note that the security assessment was conducted against this non-production environment.
