---
title: 'G2P Bridge Tech Guides: Extensions Overview'
type: source
slug: source-gitbook-products-g2p-bridge-tech-guides-readme
sources:
  - gitbook/products/g2p-bridge/tech-guides/README.md
related:
  - entity-g2p-bridge
  - entity-spar
tags:
  - g2p-bridge
  - extensibility
  - tech-guides
  - integration
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 51a4982e92cb9baf2f89f120795bfb6f8bfcc8d1b7d180bfd3797921457cf62b
source_urls:
  - 'https://docs.openg2p.org/latest/products/g2p-bridge/tech-guides'
---
## Origin

GitBook page at `gitbook/products/g2p-bridge/tech-guides/README.md` — the index page for the G2P Bridge technical extension guides.

## Summary

This page serves as the entry point for the G2P Bridge's developer-facing extension guides. It establishes that the Bridge is designed with pluggable integration points so that country-specific, bank-specific, or delivery-model-specific behaviour can be added without forking the core. Five extension categories are enumerated: financial address resolution, sponsor bank connectivity, geo resolution, in-kind allocation (warehouse and agency allocators), and notification delivery. The page links each category to its dedicated guide and cross-references the conceptual extensibility overview in the Features section.

## Key claims

- The G2P Bridge's external-system integrations are pluggable extension points, not hard-coded implementations.
- Adapting the Bridge to a country, sponsor bank, or delivery model is the intended customisation path — forking core is not required.
- Five named extension points exist: financial address resolver, sponsor bank connector, geo resolver, warehouse/agency allocator, and notification connector.
- The financial address resolver has a documented SPAR-based implementation (`address-resolver/account-mapper-resolution.md`).
- The sponsor bank connector guide exists to replace the bundled Example Bank with a real institution.
- A conceptual companion page (`features/extensibility-connect-to-sponsor-banks.md`) covers the architectural rationale for these extension points.

## Terminology introduced

- **Financial address resolver** — extension point that maps a beneficiary ID to a financial address (e.g. account number via SPAR).
- **Sponsor Bank connector** — extension point for integrating a real sponsor bank; the bridge ships an Example Bank by default.
- **Geo resolver** — extension point for resolving geography, used in in-kind allocation flows.
- **Warehouse allocator** — extension point for in-kind fulfilment allocation via warehouse.
- **Agency allocator** — extension point for in-kind fulfilment allocation via agency.
- **Notification connector** — extension point for delivering notifications to partners and beneficiaries.

## Cross-references

- G2P Bridge (core product)
- SPAR (referenced as one implementation of the financial address resolver)
- Features → Extensibility page (`features/extensibility-connect-to-sponsor-banks.md`)

## Notes for synthesis

- This page is a navigation index; the substance lives in the linked sub-guides. Entity synthesis for G2P Bridge should treat these five extension points as the canonical list of pluggable surfaces.
- The distinction between "warehouse allocator" and "agency allocator" as two separate in-kind fulfilment strategies is worth surfacing in any G2P Bridge entity page under the extensibility or public surface sections.
- The SPAR integration is singled out as a concrete example of the financial address resolver — synthesis should link the G2P Bridge entity to a SPAR entity or concept page if one exists.
