---
title: 'Source: Beneficiary Portal README (GitBook)'
type: source
slug: source-gitbook-utilities-and-tools-beneficiary-portal-readme
sources:
  - gitbook/utilities-and-tools/beneficiary-portal/README.md
related:
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-pbms
  - entity-spar
tags:
  - beneficiary-portal
  - ux
  - registry
  - pbms
  - spar
  - g2p-bridge
  - esignet
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: medium
source_hash: ef353110ff6ecb31737a335979afc073ae495370900785e170376d6325bb237c
source_urls:
  - 'https://docs.openg2p.org/latest/utilities-and-tools/beneficiary-portal'
---
## Origin

GitBook page at `gitbook/utilities-and-tools/beneficiary-portal/README.md` in the OpenG2P documentation repo.

## Summary

The Beneficiary Portal is a desktop web application designed to demonstrate OpenG2P's full capability stack from the beneficiary's perspective. It integrates Registry, PBMS, SPAR, and G2P Bridge into a single branded interface, and is intended as one deployment per environment rather than per module. Authentication is handled via eSignet. The portal covers the full beneficiary journey: program discovery and application, dashboard of enrolled programs and statuses, bank account management via SPAR, transaction history, registry self-service updates, and grievance filing. The underlying design is also intended to serve as a reference for a future mobile application.

## Key claims

- The portal integrates all four major OpenG2P modules: Registry, PBMS, SPAR, and G2P Bridge.
- It is deployed once per environment/sandbox, not once per module.
- Beneficiary authentication uses eSignet.
- The post-login dashboard surfaces: enrolled programs and their statuses (including pending applications), registry memberships, current linked bank account from SPAR, total benefits received per scheme, potential applicable schemes not yet applied for, system notifications/broadcasts, and transfer issues from G2P Bridge.
- Beneficiaries can apply to programs via a form following the existing self-service flow.
- Bank account updates are handled through SPAR integration.
- A grievance redressal section allows filing new complaints and viewing past ones.
- Registry self-service updates are supported with a "simple flow" (complexity acknowledged as a design constraint).
- The portal design can be leveraged as a basis for a beneficiary mobile application.
- Wireframes exist in Figma; architecture diagram exists in Miro; backend API details are referenced but not included in this document.

## Terminology introduced

- **Beneficiary Portal** — a single-install, multi-module web interface for beneficiaries to interact with all OpenG2P services.
- **Self-service flow** — the existing OpenG2P mechanism for beneficiary-initiated program applications, reused by the portal.

## Cross-references

- Registry (module)
- PBMS (Program and Beneficiary Management System)
- SPAR (Social Payments Account Registry)
- G2P Bridge
- eSignet (authentication provider)

## Notes for synthesis

- Architecture and backend API content is referenced but not present in this document (embedded Miro and Figma links are inaccessible to synthesis). Any entity page for the Beneficiary Portal will be incomplete without those artefacts.
- The landing page contents are explicitly marked TBD.
- The registry self-service update flow is noted as intentionally simplified — the source acknowledges complexity but defers resolution.
- This document describes intent and design, not an implemented system; confidence is medium because claims are design-level rather than verified implementation-level.
