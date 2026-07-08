---
title: 'G2P Bridge: Extensibility — Connect to Sponsor Banks'
type: source
slug: >-
  source-gitbook-products-g2p-bridge-features-extensibility-connect-to-sponsor-banks
sources:
  - >-
    gitbook/products/g2p-bridge/features/extensibility-connect-to-sponsor-banks.md
related:
  - entity-g2p-bridge
  - entity-openg2p-deployment
tags:
  - g2p-bridge
  - extensibility
  - sponsor-bank
  - connector
  - disbursement
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 030c5acd6be5de4e429186e94b9cc106d540eb1d05023d713bd7820ec622cf15
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/features/extensibility-connect-to-sponsor-banks
---
## Origin

GitBook page at `gitbook/products/g2p-bridge/features/extensibility-connect-to-sponsor-banks.md`, part of the G2P Bridge product documentation under the Features section.

## Summary

The G2P Bridge defines a formal extensibility layer to isolate integrations with external systems required during post-disbursement lifecycle processing. Two distinct integration tracks are described: one for cash digitally disbursed to beneficiary financial accounts or wallets, and one for physical goods, services, or physically distributed cash. Each track exposes named extension points with defined responsibilities, and G2P Bridge ships sample implementations for some (Warehouse Resolver, Agency Resolver) while expecting implementers to provide custom connectors for others (Sponsor Bank Connector, Address Resolver, Notification Connector).

## Key claims

- G2P Bridge requires an **Address Resolver** extension to translate a beneficiary ID into a financial address, email, or phone number in order to determine the destination account or wallet for digital disbursements.
- G2P Bridge requires a **Sponsor Bank Connector** extension to dispatch payment instructions to the sponsor bank: debit the program's account and credit the beneficiary's account in a destination bank.
- Payment instructions can be sent as single instructions per beneficiary (each with a unique Disbursement ID) or batched into a single API payload, with batch size controlled by configuration.
- For non-cash or physical-distribution flows, a **Geo Resolver** extension resolves a beneficiary's administrative large area and small area, enabling downstream warehouse and agency resolution.
- G2P Bridge ships sample implementations of the **Warehouse Resolver** and **Agency Resolver**, but allows custom implementations to be substituted.
- A **Notification Connector** extension handles dispatching notifications to warehouses, agencies, and beneficiaries; G2P Bridge allows custom connectors to any notification engine.

## Terminology introduced

- **Address Resolver** — extension point that maps a beneficiary ID to a financial address, email, or phone number.
- **Sponsor Bank Connector** — extension point that sends payment instructions (debit program account, credit beneficiary account) to the sponsor bank.
- **Disbursement ID** — unique identifier attached to each individual payment instruction sent to the sponsor bank.
- **Geo Resolver** — extension point that maps a beneficiary to administrative large and small areas.
- **Warehouse Resolver** — extension point (with a bundled sample) for resolving the appropriate warehouse for physical distribution based on administrative area.
- **Agency Resolver** — extension point (with a bundled sample) for resolving the appropriate agency for physical distribution based on administrative area.
- **Notification Connector** — extension point for dispatching lifecycle notifications to stakeholders (warehouses, agencies, beneficiaries).
- **Sponsor Bank** — the bank that holds the benefit program's account and from which disbursements are initiated.

## Cross-references

- G2P Bridge subsystem
- Sponsor Bank (external financial institution)
- Beneficiary financial accounts and wallets
- Notification engine (external, connector-based)
- Administrative area hierarchy (large area / small area) used for physical distribution routing

## Notes for synthesis

- The source describes the extension points at a conceptual level only; no API contracts, interface signatures, or configuration schema are provided here. The entity page for G2P Bridge should note that the Sponsor Bank Connector and Address Resolver are always custom (no bundled implementation), while Warehouse and Agency Resolvers ship with samples.
- The two tracks (digital cash vs. physical goods/services) imply meaningfully different deployment configurations; a synthesis pass should flag this as a variant axis for the G2P Bridge entity.
- Batch size for Sponsor Bank instructions is described as "configuration" but the configuration key is not named in this source — a gap worth noting in the research queue if it cannot be found in other sources.
