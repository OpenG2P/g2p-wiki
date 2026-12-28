---
title: Beneficiary Portal
type: source
slug: source-gitbook-utilities-and-tools-beneficiary-portal-readme
sources:
  - gitbook/utilities-and-tools/beneficiary-portal/README.md
related: []
tags:
  - beneficiary-portal
  - utilities-and-tools
  - registry
  - pbms
  - spar
  - g2p-bridge
  - esignet
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: medium
source_hash: ac596f55f77ce61f9b92dcfb5d1cd5ae8800c5248e7be83bdcc9cc0613e498df
source_urls:
  - 'https://docs.openg2p.org/platform/portals-and-apps/beneficiary-portal'
---
## Origin

GitBook documentation page at `gitbook/utilities-and-tools/beneficiary-portal/README.md`, part of the OpenG2P Utilities and Tools section.

## Summary

The Beneficiary Portal is a desktop web application designed to demonstrate OpenG2P's full capabilities from the beneficiary's perspective. It integrates all major OpenG2P modules — Registry, PBMS, SPAR, and G2P Bridge — through a single branded installation per environment. The portal supports beneficiary login via eSignet and provides a dashboard covering program enrolment status, registry membership, linked bank accounts, benefit transaction history, and grievance redressal. The page notes that the same underlying concepts can be leveraged for a mobile application, and references wireframes in Figma and an architecture diagram in Miro, though backend API details are absent in the source.

## Key claims

- The Beneficiary Portal is intended as a single installation per environment or sandbox, not one per module.
- Authentication is via eSignet (OIDC/SSO).
- Post-login dashboard shows: enrolled programs and their status, registry memberships, current linked bank account from SPAR, total benefits received per scheme, potential applicable schemes not yet applied for, system notifications/broadcasts, and G2P Bridge transfer issues.
- Beneficiaries can apply for programs via a self-service form flow.
- Bank account updates are handled through SPAR integration.
- A dedicated grievance redressal section allows filing complaints and viewing past complaints.
- The portal integrates Registry, PBMS, SPAR, and G2P Bridge modules.
- The design and concepts are intended to be reusable for a mobile application.
- Wireframes exist in Figma; architecture diagram exists in Miro (embedded links in source, not reproduced here).
- Backend API details are listed as a section heading but contain no content in the source.

## Terminology introduced

- **Beneficiary Portal** — a branded, user-facing web application aggregating OpenG2P module functionality for program beneficiaries.
- **eSignet** — the identity/authentication provider used for beneficiary login.
- **Self service flow** — the existing OpenG2P pattern for beneficiary-driven program applications, referenced as reusable here.

## Cross-references

- Registry — beneficiary registry membership display and field update
- PBMS (Payments and Benefits Management System) — program enrolment and application flow
- SPAR — linked bank account display and update
- G2P Bridge — transfer issue notifications and benefit transaction history
- eSignet — authentication provider

## Notes for synthesis

- Backend APIs section is empty in the source; this is a notable gap if an entity page is created for the Beneficiary Portal.
- The portal appears to be a planned/reference implementation ("illustrate OpenG2P's capabilities") rather than a production module — confidence is medium because the source reads as a design/requirements document, not deployment documentation.
- Figma and Miro embed URLs are present but content is not captured in the raw source; architecture details are therefore unavailable from this document alone.
- Landing page contents are explicitly marked as TBD.
- The registry update functionality is noted as intentionally simple ("this can get very complex"), suggesting a deliberately scoped MVP.
