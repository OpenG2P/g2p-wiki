---
title: OpenG2P Platform Overview (GitBook README)
type: source
slug: source-gitbook-readme
sources:
  - gitbook/README.md
related: []
tags:
  - overview
  - platform
  - dpg
  - dpi
  - modules
  - architecture
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 1feb30ea68953615c144fe63b2859a4bd34733b1061d32d40dd309eb6f93a553
source_urls:
  - 'https://docs.openg2p.org/latest'
---
## Origin

GitBook documentation root (`gitbook/README.md`) — the top-level overview page of the OpenG2P platform documentation.

## Summary

OpenG2P is an open-source platform that enables governments and humanitarian organisations to deliver social benefits to recipients. It is recognised as a Digital Public Good (DPG) by the DPGA and functions as a building block of a country's Digital Public Infrastructure (DPI), specifically contributing to the G2P transfers DPI layer. The platform provides four core modules — Dynamic Registry, Program and Beneficiary Management System (PBMS), Social Payments Account Registry (SPAR/ID Mapper), and G2P Disbursement Bridge — all designed to be modular, interoperable, scalable, and secure. Modules can be deployed standalone or in combination, with the full benefit realised when used together. The platform is housed institutionally at IIITB (a non-profit research university in Bangalore) and its code is available on GitHub under open-source licenses.

## Key claims

- OpenG2P is recognised as a Digital Public Good (DPG) by the DPGA.
- OpenG2P contributes to the G2P transfers DPI layer in a digital economy.
- The platform provides four named modules: Dynamic Registry, Program and Beneficiary Management System (PBMS), Social Payments Account Registry (SPAR, also called ID Mapper), and G2P Disbursement Bridge.
- All modules are designed to be installed and used standalone, but deliver full value when used together.
- The platform supports offline registration for beneficiaries in remote areas without network connectivity.
- OpenG2P provides reference designs informed by real-world country deployments.
- Country support activities include local capacity building, customisation support, long-term L3 platform support, and commercial ecosystem development.
- The codebase is hosted on GitHub under open-source licenses and institutionally housed at IIITB.

## Terminology introduced

- **Dynamic Registry** — OpenG2P module for managing beneficiary registries.
- **PBMS (Program and Beneficiary Management System)** — OpenG2P module for program and beneficiary management.
- **SPAR (Social Payments Account Registry)** — OpenG2P module also referred to as the ID Mapper; maps beneficiary identities to payment accounts.
- **G2P Disbursement Bridge** — OpenG2P module for digital cash transfer delivery.
- **DPG (Digital Public Good)** — designation by the DPGA recognising OpenG2P as a public digital good.
- **DPI (Digital Public Infrastructure)** — country-level digital infrastructure layer; OpenG2P contributes to the G2P transfers DPI layer.
- **Building blocks (modules)** — the term OpenG2P uses for its interoperable, deployable software components.
- **L3 support** — long-term third-level platform support offered to countries.

## Cross-references

- DPGA (Digital Public Goods Alliance) — body that recognises OpenG2P as a DPG.
- CDPI (Centre for Digital Public Infrastructure) — referenced via DPI documentation link.
- GitHub (`github.com/openg2p`) — canonical location for OpenG2P source code.
- IIITB (International Institute of Information Technology, Bangalore) — institutional home of OpenG2P.

## Notes for synthesis

- The page references a `delivery-chain.png` diagram showing which modules cover which parts of the benefit delivery chain; the image is not available as text, so the exact mapping of modules to delivery-chain stages cannot be extracted from this source alone.
- The `openg2p-functional-view.png` diagram illustrates the typical connection of modules for digital cash delivery; again, content is not available as text.
- The source links the Dynamic Registry to a path under `_Archive` (`products/registry/registry/_archive/social-registry/`), which may indicate the registry module has been reorganised — synthesis passes should verify against current registry documentation.
- "Reference designs" are mentioned but not enumerated; a separate source page will be needed once those pages are ingested.
