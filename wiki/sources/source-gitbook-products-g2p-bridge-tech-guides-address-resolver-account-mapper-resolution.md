---
title: 'G2P Bridge: Address Resolver with SPAR (Account Mapper Resolution)'
type: source
slug: >-
  source-gitbook-products-g2p-bridge-tech-guides-address-resolver-account-mapper-resolution
sources:
  - >-
    gitbook/products/g2p-bridge/tech-guides/address-resolver/account-mapper-resolution.md
related:
  - entity-g2p-bridge
  - entity-spar
tags:
  - g2p-bridge
  - spar
  - address-resolver
  - account-mapper
  - g2pconnect
  - financial-address
  - disbursement
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 041f1fc3ba47cf9eae304c2213e7b15d98a47c3de1778343aa1c9c06ad4365fc
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/tech-guides/address-resolver/account-mapper-resolution
---
## Origin

GitBook page at `gitbook/products/g2p-bridge/tech-guides/address-resolver/account-mapper-resolution.md`, part of the G2P Bridge tech guides on address resolution.

## Summary

This document describes the specific implementation of G2P Bridge's address resolver that connects to OpenG2P SPAR (an ID-Account Mapper) to retrieve beneficiary financial addresses. Under the DPI paradigm, financial address information is decoupled from Program Management (MIS) systems into a purpose-built account mapper, so beneficiaries register their financial address in one place rather than in every social protection program. G2P Bridge receives only Beneficiary IDs from upstream MIS disbursement lists, then calls the G2PConnect-standard mapper resolve API against SPAR to obtain the corresponding financial address. The resolved financial address — containing the full account or mobile number plus the required domestic clearing codes — is then forwarded to the downstream Sponsor Bank for payment processing.

## Key claims

- Upstream Program Management (MIS) systems provide disbursement lists containing Beneficiary IDs, not financial addresses, to G2P Bridge.
- G2P Bridge resolves financial addresses by calling the ID-Account Mapper via the G2PConnect interoperable mapper resolve API.
- OpenG2P SPAR is the specific account mapper implementation used in this flow.
- The financial address stored in the ID-Account Mapper must include the full account or mobile number and the relevant bank/branch code or mobile service provider code as required by the nation's domestic clearing network.
- The resolved financial address is passed downstream to the Sponsor Bank for processing through the banking network.
- The DPI design rationale is that a beneficiary registers their financial address once in the account mapper, rather than separately in each program they are enrolled in.

## Terminology introduced

- **Address resolver** — the G2P Bridge component responsible for converting a Beneficiary ID into a financial address by querying an account mapper.
- **Financial address** — a beneficiary's payment destination: bank account number (plus bank/branch codes) or mobile wallet number (plus mobile service provider code), formatted for the domestic clearing network.
- **ID-Account Mapper** — a purpose-built service that maps beneficiary IDs to financial addresses; OpenG2P SPAR is the implementation referenced here.
- **Mapper resolve API** — the G2PConnect-standard interoperable API used to query an ID-Account Mapper for a beneficiary's financial address.
- **Sponsor Bank** — the downstream banking entity that G2P Bridge forwards the resolved financial address to for payment execution.
- **MIS (Program Management / Management Information System)** — upstream system that manages beneficiary enrolment and generates disbursement lists.

## Cross-references

- G2P Bridge
- OpenG2P SPAR (Social Protection Account Registry / ID-Account Mapper)
- G2PConnect (specifies the mapper resolve API standard)
- Sponsor Bank (downstream payment processor)
- Program Management / MIS systems (upstream disbursement source)

## Notes for synthesis

- The document does not describe fallback behaviour when SPAR returns no match or an error for a given Beneficiary ID.
- No versioning or API endpoint paths for the mapper resolve API are given; the G2PConnect specification is the authoritative reference.
- The figure referenced in the source (`G2P Bridge Account Mapper Resolution.jpg`) is an image asset not available as text; the flow described in prose is complete enough to synthesise from.
- This page is narrowly scoped to the SPAR-backed implementation; other address resolver backends (if any exist) are not covered here.
