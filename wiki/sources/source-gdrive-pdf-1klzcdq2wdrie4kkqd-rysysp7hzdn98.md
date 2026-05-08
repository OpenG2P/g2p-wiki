---
title: 'Penetration Re-Test Report: OpenG2P Social Registry (June 2025)'
type: source
slug: source-gdrive-pdf-1klzcdq2wdrie4kkqd-rysysp7hzdn98
sources:
  - gdrive/pdf-1kLZcdq2WdRIE4KkQD_-rYsysP7HZdn98.md
related:
  - concept-openg2p-security
tags:
  - security
  - penetration-testing
  - social-registry
  - owasp
  - ghsc
created: 2026-05-08T00:00:00.000Z
updated: 2026-05-08T00:00:00.000Z
confidence: high
source_hash: e59be8618650d6345a0d43a4c26dd4a8b8025f86c161d8a104eb54dc4aae7d61
source_urls:
  - 'https://drive.google.com/file/d/1kLZcdq2WdRIE4KkQD_-rYsysP7HZdn98/view'
---
## Origin

Google Drive PDF (ID: `1kLZcdq2WdRIE4KkQD_-rYsysP7HZdn98`), accessible at https://drive.google.com/file/d/1kLZcdq2WdRIE4KkQD_-rYsysP7HZdn98/view; referenced from Drive folder `12phue7q_DeP75APfrQtDV7G9optZx6rS`. This is a web application penetration re-test report prepared by GHSC for OpenG2P's Social Registry, dated June 18, 2025, covering initial testing (Feb 24–Mar 10, 2025) and retest (May 19–Jun 5, 2025).

## Summary

GHSC conducted an initial penetration test of the OpenG2P Social Registry application suite against OWASP top vulnerabilities, identifying 20 security vulnerabilities. Following OpenG2P's remediation efforts, GHSC performed a re-test and confirmed that 19 of the 20 vulnerabilities were successfully resolved or formally accepted with documented rationale. The single remaining open finding is a Low-risk weak input validation issue (JIRA G2P-3160) where potentially dangerous characters (`<`, `>`) are permitted in user input fields; OpenG2P accepted this risk on the grounds that Odoo's default output escaping mitigates active exploitation and the portal is restricted to a trusted, internal admin user base. The application received an overall rating of "A" (low-risk), indicating a limited attack surface with no significantly exploitable flaws at retest time.

## Key claims

- Initial assessment found 20 vulnerabilities: 0 Critical, 2 High, 5 Medium, 11 Low, 2 Informational.
- At retest, 19 of 20 vulnerabilities were remediated or formally risk-accepted; 0 Critical, 0 High, 0 Medium remain open.
- 1 Low-risk finding (Weak Input Validation, JIRA G2P-3160) remains unresolved but risk-acknowledged; OpenG2P accepted it citing Odoo's default HTML escaping and admin-only portal access.
- The application's post-retest overall risk rating is "A" (low-risk, limited attack surface).
- Scope covered eight URLs in the `explore.openg2p.org` environment, including the Social Registry, OpenSearch (logging and reporting), MinIO, ODK, eSignet, Superset, and a Kafka reporting interface.
- Testing was conducted from both unauthenticated and authenticated perspectives using OWASP protocols and tools including Burp Suite Pro, Nikto, Nmap, sqlmap, and testssl.sh.
- Destructive tests (e.g., DoS) were explicitly excluded from scope.
- The weak input validation finding is described as systemic — most fields that accept user input allow special characters — with the risk that future application changes or downstream consumers of the data could trigger exploitation.

## Terminology introduced

- **Application rating "A"** — GHSC's scale where A = low-risk (limited attack surface, no significantly exploitable flaws); A+ = no major flaws and strong adherence to best practices; D = severe/critical risk requiring immediate remediation.
- **Risk acceptance** — formal acknowledgement by OpenG2P that a known vulnerability will not be remediated, with documented justification, rather than treating it as an open defect.
- **JIRA G2P-3160** — the tracking ticket for the unresolved weak input validation finding in the Social Registry.

## Cross-references

- OpenG2P Social Registry application (`socialregistry.explore.openg2p.org`)
- Odoo backend (underlying framework for the Social Registry staff portal)
- eSignet (`esignet.explore.openg2p.org`) — in scope for the test
- OpenSearch (logging and reporting instances for Social Registry)
- MinIO object storage (Social Registry deployment)
- ODK (Open Data Kit, in scope)
- Apache Superset (reporting, in scope)
- Keycloak (identity provider for Social Registry and PBMS, credentials in scope)
- GHSC (GH Solutions Consultants) — the security firm that conducted the assessment

## Notes for synthesis

- The report covers a snapshot environment (`explore.openg2p.org`), not a named production deployment; findings may not reflect the current production security posture.
- The remediation note for Issue #1 contains an apparent copy-paste error: the remediation guidance mentions renewing a TLS certificate, which is inconsistent with the weak input validation finding description — this appears to be a template artefact in the report.
- The "Detailed conclusion" section mentions "three issues remain" in its opening paragraph but then only describes one Low-risk item; this is an internal inconsistency in the source document.
- No source code paths or specific handler names are cited; the findings are at the application behaviour level only.
