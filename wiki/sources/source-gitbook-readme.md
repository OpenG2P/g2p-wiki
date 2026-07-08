---
title: OpenG2P Platform Overview (GitBook README)
type: source
slug: source-gitbook-readme
sources:
  - gitbook/README.md
related:
  - entity-pbms
  - entity-spar
tags:
  - openg2p
  - platform
  - overview
  - dpg
  - modules
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 1feb30ea68953615c144fe63b2859a4bd34733b1061d32d40dd309eb6f93a553
source_urls:
  - 'https://docs.openg2p.org/latest'
---
## Origin

GitBook documentation root (`gitbook/README.md`) — the top-level overview page of the OpenG2P documentation site.

## Summary

OpenG2P is an open-source platform enabling governments and humanitarian organisations to deliver social benefits to recipients. It is recognised as a Digital Public Good (DPG) by the DPGA and positions itself as a building block of a country's Digital Public Infrastructure (DPI), specifically contributing to the G2P transfers layer. The platform is modular and interoperable, designed to augment existing country systems rather than replace them. Four primary modules are offered: Dynamic Registry, Program and Beneficiary Management System (PBMS), Social Payments Account Registry (SPAR/ID Mapper), and G2P Disbursement Bridge. Beyond modules, OpenG2P provides reference designs drawn from real-world country deployments and offers country support services including local capacity building and long-term L3 support.

## Key claims

- OpenG2P is an open-source platform for delivering social benefits (registries, program management, digital cash transfer delivery).
- It is a recognised Digital Public Good (DPG) listed by the DPGA.
- It is a building block of a country's Digital Public Infrastructure (DPI), specifically the G2P transfers DPI layer.
- The architecture is modular and interoperable; all modules can be used standalone or in combination.
- Four modules are offered: Dynamic Registry, PBMS (Program and Beneficiary Management System), SPAR (Social Payments Account Registry / ID Mapper), and G2P Disbursement Bridge.
- OpenG2P provides reference designs informed by real-world country deployments.
- Country support services include local capacity building, customisation support, long-term L3 platform support, and commercial ecosystem development.
- The platform supports offline registration for beneficiaries in remote areas without network connectivity.
- The code is hosted on GitHub under open-source licenses and is institutionally housed at IIITB (International Institute of Information Technology, Bangalore), a non-profit research university.

## Terminology introduced

- **Dynamic Registry** — the registry module within OpenG2P (also referred to historically as "Social Registry").
- **PBMS** — Program and Beneficiary Management System; the program management module.
- **SPAR** — Social Payments Account Registry; the ID Mapper module linking beneficiary identities to payment accounts.
- **G2P Disbursement Bridge** — the digital cash transfer delivery module.
- **DPG (Digital Public Good)** — designation by the DPGA; OpenG2P holds this status.
- **DPI (Digital Public Infrastructure)** — the country-level infrastructure layer; OpenG2P contributes to the G2P transfers sub-layer.
- **G2P** — Government-to-Person; the transfer direction this platform serves.
- **L3 support** — long-term third-level (platform-level) support provided to country deployments.
- **Building blocks (modules)** — OpenG2P's term for its independently deployable, interoperable software units.

## Cross-references

- DPGA (Digital Public Goods Alliance) — the body that recognises OpenG2P as a DPG.
- CDPI (Centre for Digital Public Infrastructure) — referenced via the DPI documentation link.
- GitHub (`github.com/openg2p`) — where the code is hosted.
- IIITB (International Institute of Information Technology, Bangalore) — institutional home of the project.
- Dynamic Registry module (also called Social Registry in older references).
- PBMS module.
- SPAR module.
- G2P Disbursement Bridge module.

## Notes for synthesis

- The module formerly called "Social Registry" appears to have been renamed or rebranded to "Dynamic Registry"; the card label reads "Dynamic Registry" but the GitBook link still points to `products/registry/registry/_archive/social-registry/`, suggesting the archive path may be stale or the rename is in progress. Entity synthesis should reconcile this.
- The page is high-level marketing/overview material; it does not provide architectural depth. Confidence is high for the claims it does make, but the claims are broad.
- "Reference designs" are mentioned but not enumerated — a gap for future ingestion of deeper documentation.
