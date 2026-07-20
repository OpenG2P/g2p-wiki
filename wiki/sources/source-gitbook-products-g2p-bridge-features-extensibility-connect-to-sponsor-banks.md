---
title: 'G2P Bridge Extensibility Layer: Connect to Sponsor Banks'
type: source
slug: >-
  source-gitbook-products-g2p-bridge-features-extensibility-connect-to-sponsor-banks
sources:
  - >-
    gitbook/products/g2p-bridge/features/extensibility-connect-to-sponsor-banks.md
related: []
tags:
  - g2p-bridge
  - extensibility
  - connectors
  - sponsor-bank
  - disbursement
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: cab6d3b9bae1350bf366d99327392c6a311ff7275a8627164432a969a4405cdc
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/features/extensibility-connect-to-sponsor-banks
---
## Origin

GitBook page at `gitbook/products/g2p-bridge/features/extensibility-connect-to-sponsor-banks.md`, part of the G2P Bridge product documentation under Features.

## Summary

The G2P Bridge extensibility layer provides a set of named extension points that implementers use to plug in custom connectors for post-disbursement lifecycle processes, without forking the core. Two tracks of extensions are defined: one for cash digitally disbursed to beneficiary accounts or wallets (Address Resolver and Sponsor Bank Connector), and one for physical goods, services, or physically distributed cash (Geo Resolver, Warehouse Resolver, Agency Resolver, and Notification Connector). Connectors are implemented in a separate package, layered onto the published Bridge Docker image via `pip install`, and selected at runtime through configuration. The Sponsor Bank Connector dispatches payment instructions (debit the benefit program account, credit the beneficiary account) either one instruction per beneficiary or in batches, each instruction identified by a unique Disbursement ID.

## Key claims

- The extensibility layer exists specifically to support post-disbursement lifecycle processes that require interaction with external systems.
- Six named extension points are defined: Address Resolver, Sponsor Bank Connector, Geo Resolver, Warehouse Resolver, Agency Resolver, and Notification Connector.
- The Sponsor Bank Connector debits a department/benefit-program account at the sponsor bank and credits the beneficiary's account at a destination bank, one instruction per beneficiary identified by a unique Disbursement ID, with optional batching.
- Custom connectors are implemented by extending the published Bridge Docker image (`FROM … + pip install`) — no fork of the core codebase is required.
- Connector selection is done via configuration, not code changes.
- G2P Bridge ships sample implementations for Warehouse Resolver and Agency Resolver; implementers may override them with custom logic.
- Per-interface method contracts are documented in Tech Guides → Extensions (`gitbook/products/g2p-bridge/tech-guides/`).
- The Notification Connector supports dispatching notifications to warehouses, agencies, and beneficiaries.

## Terminology introduced

- **Extensibility Layer** — the set of defined interface points in G2P Bridge that implementers hook into without modifying core code.
- **Address Resolver** — extension that maps a beneficiary ID to a Financial Address, email, or phone number to determine the target account or wallet.
- **Financial Address** — the resolved destination account or wallet where disbursement proceeds are credited.
- **Sponsor Bank Connector** — extension that dispatches payment instructions to the sponsor bank (debit program account, credit beneficiary account).
- **Disbursement ID** — unique identifier assigned to each individual payment instruction within the Sponsor Bank Connector flow.
- **Geo Resolver** — extension that maps a beneficiary to Administrative Large Area and Administrative Small Area for downstream warehouse and agency resolution.
- **Warehouse Resolver** — extension (sample implementation bundled) for resolving the warehouse responsible for a beneficiary.
- **Agency Resolver** — extension (sample implementation bundled) for resolving the agency responsible for a beneficiary.
- **Notification Connector** — extension for integrating with a notification engine to alert warehouses, agencies, and beneficiaries.

## Cross-references

- G2P Bridge (core subsystem this layer extends)
- Connectors & Extensibility design specification (`gitbook/products/g2p-bridge/design-specifications/connectors-and-extensibility.md`)
- Tech Guides → Extensions (`gitbook/products/g2p-bridge/tech-guides/`)
- Sponsor Bank (external financial institution receiving payment instructions)
- Benefit Program / Department Account (the source account debited at the sponsor bank)

## Notes for synthesis

- The design specification at `gitbook/products/g2p-bridge/design-specifications/connectors-and-extensibility.md` and the tech guides at `gitbook/products/g2p-bridge/tech-guides/` contain the actual interface contracts; entity synthesis for G2P Bridge should point at those files rather than duplicating interface signatures from this overview page.
- The split between "cash digital" and "goods/services/physical cash" tracks is a meaningful architectural decision worth surfacing in the entity page — it drives which set of resolvers is activated.
- Batch size for Sponsor Bank Connector instructions is configuration-driven; the exact config key is not stated here and should be sourced from the design spec or deployment docs.
