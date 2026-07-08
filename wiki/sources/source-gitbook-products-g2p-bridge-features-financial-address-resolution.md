---
title: 'G2P Bridge: Financial Address Resolution'
type: source
slug: source-gitbook-products-g2p-bridge-features-financial-address-resolution
sources:
  - gitbook/products/g2p-bridge/features/financial-address-resolution.md
related:
  - entity-g2p-bridge
tags:
  - g2p-bridge
  - financial-address
  - account-mapper
  - payment
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_hash: bc14252a9406f8a89ef8d941df6708f4656f410a7c2a23206dc33e9a7a7915dc
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/features/financial-address-resolution
---
## Origin

GitBook documentation page at `gitbook/products/g2p-bridge/features/financial-address-resolution.md`, describing the financial address resolution feature of the G2P Bridge product.

## Summary

Financial address resolution in G2P Bridge is the process of looking up a beneficiary's payment destination (bank account, mobile wallet, or email wallet) prior to disbursement. The feature integrates with an Account Mapper (depicted in the accompanying diagram as "G2P Bridge Account Mapper Resolution") to resolve addresses across multiple types in a single operation. Once resolved, the system determines the preferred payment method per beneficiary and caches the result for audit and future use.

## Key claims

- Bank account resolution retrieves account number, bank code, and branch code for a beneficiary.
- Mobile wallet resolution retrieves phone number and wallet provider.
- Email wallet resolution retrieves email address and email provider.
- All three address types can be resolved in a single operation.
- The system determines the best (preferred) payment method based on what addresses are available for a given beneficiary.
- Resolved addresses are cached for future reference and audit purposes.

## Terminology introduced

- **Financial address resolution** — the act of mapping a beneficiary identifier to a concrete payment destination (bank account, mobile wallet, or email wallet).
- **Account Mapper** — the external or internal component G2P Bridge queries to look up beneficiary financial addresses.
- **Preferred payment method** — a derived selection of the best payment channel for a beneficiary, based on resolved address data.

## Cross-references

- G2P Bridge (the parent product this feature belongs to)
- Account Mapper (the resolution backend, referenced in the diagram)

## Notes for synthesis

- The source is a high-level feature list with no implementation detail — confidence is medium rather than high.
- The diagram (`G2P Bridge Account Mapper Resolution.jpg`) is referenced but not textually described; the Account Mapper's protocol, API shape, and whether it is an internal or external service is not stated here.
- It is unclear whether the cache is persisted in G2P Bridge's own store or shared with another component.
- The mechanism by which "preferred payment method" is determined (priority rules, fallback order) is not described.
