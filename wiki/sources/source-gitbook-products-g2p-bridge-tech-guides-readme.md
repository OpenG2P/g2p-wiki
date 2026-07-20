---
title: 'G2P Bridge Tech Guides: Extensions README'
type: source
slug: source-gitbook-products-g2p-bridge-tech-guides-readme
sources:
  - gitbook/products/g2p-bridge/tech-guides/README.md
related: []
tags:
  - g2p-bridge
  - extensions
  - connectors
  - tech-guide
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: a33be62460717b831da9530d3dd801ce6df52ba346aeaa684ed4f61570ff868d
source_urls:
  - 'https://docs.openg2p.org/latest/products/g2p-bridge/tech-guides'
---
## Origin

GitBook page at `gitbook/products/g2p-bridge/tech-guides/README.md` — the landing page for the G2P Bridge extension guides section.

## Summary

The G2P Bridge is designed to be extensible at the points where it touches external systems. Rather than forking the core, implementers provide their own connector by implementing a defined interface, extending the published Bridge Docker image via a `pip install` layer, selecting the implementation via config, and deploying. The guides section covers five distinct extension interfaces: financial address resolver, sponsor bank connector, geo resolver, warehouse and agency allocators, and notification connector. The page directs readers to a deeper design specification page for the end-to-end flow and to individual guides for per-interface method contracts.

## Key claims

- The G2P Bridge's external-facing parts are pluggable; the core does not need to be forked for country- or bank-specific customisation.
- The recommended extension pattern is: implement an interface → extend the published Bridge Docker image (`FROM … + pip install`) → select via config → deploy.
- Five named extension points exist: financial address resolver, sponsor bank connector, geo resolver, warehouse allocator, and agency allocator, and notification connector.
- SPAR is cited as one concrete implementation of the financial address resolver (account-mapper resolution).
- The authoritative conceptual overview of these extension points lives in `Features → Extensibility` (`../features/extensibility-connect-to-sponsor-banks.md`).
- The authoritative end-to-end implementation guide lives in `Design Specifications → Connectors and extensibility` (`../design-specifications/connectors-and-extensibility.md`).

## Terminology introduced

- **Financial address resolver** — interface for resolving a beneficiary ID to a financial address (e.g. account number via SPAR).
- **Sponsor Bank connector** — interface for integrating a real sponsor bank in place of the bundled Example Bank.
- **Geo resolver** — interface for resolving geography used in in-kind allocation.
- **Warehouse allocator** / **Agency allocator** — interfaces for in-kind fulfilment allocation logic.
- **Notification connector** — interface for delivering notifications to partners and beneficiaries.
- **Example Bank** — the stub bank bundled with the Bridge, replaced by a real Sponsor Bank connector in production.

## Cross-references

- G2P Bridge core (the extensible system described)
- SPAR (referenced as an account-mapper implementation of the financial address resolver)
- G2P Bridge Design Specifications — Connectors and Extensibility (the end-to-end how-to)
- G2P Bridge Features — Extensibility / Connect to Sponsor Banks (conceptual overview)

## Notes for synthesis

The page is a navigation hub; actual interface contracts live in child pages. Synthesis of the Bridge entity page should note the five extension points by name and point at the child guide pages for detail. The Docker image extension pattern (`FROM … + pip install`) is an important deployment-time detail that distinguishes this from compile-time or fork-based extension — worth capturing in the entity's Deployment shape or Rationale section.
