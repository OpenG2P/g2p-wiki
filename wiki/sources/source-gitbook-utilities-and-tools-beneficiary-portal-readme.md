---
title: Beneficiary Portal — README
type: source
slug: source-gitbook-utilities-and-tools-beneficiary-portal-readme
sources:
  - gitbook/utilities-and-tools/beneficiary-portal/README.md
related: []
tags:
  - beneficiary-portal
  - utilities
  - registry
  - pbms
  - spar
  - g2p-bridge
  - esignet
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: medium
source_hash: ef353110ff6ecb31737a335979afc073ae495370900785e170376d6325bb237c
source_urls:
  - 'https://docs.openg2p.org/latest/utilities-and-tools/beneficiary-portal'
---
## Origin

GitBook page at `gitbook/utilities-and-tools/beneficiary-portal/README.md` in the OpenG2P documentation repository.

## Summary

The Beneficiary Portal is a desktop web application that demonstrates OpenG2P's capabilities from the beneficiary's perspective through a branded, intuitive interface. It integrates all major OpenG2P modules — Registry, PBMS, SPAR, and G2P Bridge — and is intended to be deployed as a single instance per environment rather than one per module. Authentication is handled via eSignet. The portal provides a dashboard showing enrolled programs, linked bank accounts, benefit transaction history, potential schemes, grievance redressal, and registry self-service. Its design is intended to serve as a reference that can also be adapted into a mobile application.

## Key claims

- The portal is a single installation per environment or sandbox, not per module.
- User login is via eSignet.
- The post-login dashboard shows: all programs the beneficiary is enrolled in (including pending applications), registries they belong to, current linked bank account from SPAR, total benefits received per scheme, potential applicable schemes not yet applied for, system notifications/broadcasts, and any transfer issues from G2P Bridge.
- The portal supports applying for programs via a form following the existing self-service flow.
- Bank account updates are handled through SPAR integration.
- A grievance redressal section allows beneficiaries to file complaints and view past complaints.
- Registry records can be viewed and fields updated through the portal.
- The portal's underlying concepts and design can be leveraged for a mobile beneficiary application.
- Wireframes exist in Figma; architecture is documented in a Miro board; backend APIs section exists but contains no content in this source.

## Terminology introduced

- **Beneficiary Portal** — the OpenG2P reference web application for beneficiaries, integrating Registry, PBMS, SPAR, and G2P Bridge.
- **eSignet** — the authentication provider used for beneficiary login.

## Cross-references

- Registry (OpenG2P module)
- PBMS (Beneficiary Management System module)
- SPAR (Social Payments Account Registry module)
- G2P Bridge (payment bridge module)
- eSignet (identity/authentication provider)

## Notes for synthesis

- The "Backend APIs" section heading is present but empty — no API surface is documented in this source. Any entity page for the Beneficiary Portal should flag this gap.
- Detailed landing page contents are explicitly marked as TBD.
- The registry self-update flow is noted as intentionally simple ("can get very complex"), suggesting scope was deliberately constrained at time of writing.
- Architecture and wireframe content is referenced via external links (Figma, Miro) rather than inline — those artefacts are not captured in the raw source and cannot be synthesised from this document.
