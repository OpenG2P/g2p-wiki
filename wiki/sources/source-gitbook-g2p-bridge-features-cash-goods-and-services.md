---
title: 'G2P Bridge: Cash, Goods & Services Disbursement Types'
type: source
slug: source-gitbook-g2p-bridge-features-cash-goods-and-services
sources:
  - gitbook/g2p-bridge/features/cash-goods-and-services.md
related:
  - entity-g2p-bridge
  - entity-pbms
tags:
  - g2p-bridge
  - disbursement
  - benefits
  - cash-transfer
  - goods
  - services
  - pbms
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_hash: 759af63b7c6c7e4eeac30f5d6f9d831fc097d4364464b5d0ed660f101fe22ee8
source_urls:
  - https://docs.openg2p.org/products/g2p-bridge/features/cash-goods-and-services
---
## Origin

GitBook documentation page at `gitbook/g2p-bridge/features/cash-goods-and-services.md`, part of the G2P Bridge features section.

## Summary

The G2P Bridge subsystem supports five commodity/service types for benefit disbursement: digitally transferred cash, physically distributed cash via field agents, goods, services, and combinations thereof. Upstream benefit programs are managed in the PBMS system, which must split multi-product programs into distinct disbursement envelopes before handing them to G2P Bridge — one envelope per benefit code. The processing logic applied within G2P Bridge depends on the benefit code type associated with each envelope. A workflow diagram is referenced in the source but not reproduced in this summary.

## Key claims

- G2P Bridge classifies all disbursable commodities and services into exactly five types: digital cash, physical cash, goods, services, and combination.
- For physical cash disbursements, G2P Bridge transfers money into accounts or wallets of field agents, who then distribute to beneficiaries in person.
- A single benefit program in PBMS can deliver multiple benefit types simultaneously.
- Before disbursement information reaches G2P Bridge, the upstream PBMS must split the program into distinct disbursement envelopes, one per benefit code.
- Each disbursement envelope handles exactly one benefit code.
- The processing logic within an envelope is determined by the envelope's benefit code type.

## Terminology introduced

- **Disbursement envelope** — the unit of work passed from PBMS to G2P Bridge; scoped to a single benefit code and contains all individual disbursements under that benefit.
- **Benefit code** — an identifier representing one distinct product or service type within a benefit program; drives the processing path in G2P Bridge.
- **PBMS** — the upstream Payments and Benefits Management System that configures benefit programs and generates disbursement envelopes for G2P Bridge.
- **On-field agents** — intermediaries used in physical cash disbursement; G2P Bridge funds their accounts/wallets, and they distribute cash to beneficiaries directly.

## Cross-references

- G2P Bridge (the subsystem this page describes)
- PBMS (Payments and Benefits Management System) — the upstream system that splits programs into envelopes
- Beneficiary bank accounts and mobile wallets — targets for digital cash disbursement

## Notes for synthesis

- The source references a workflow diagram (`G2P Bridge Process flow.jpg`) that illustrates the detailed processing for each product type, but the image is not available as text; synthesis passes cannot extract detail from it.
- The distinction between "physical cash" and "digital cash" hinges on agent intermediation — worth capturing in an entity page on G2P Bridge under disbursement modes.
- The envelope-per-benefit-code constraint is a load-bearing design rule for upstream PBMS integration; entity pages for both G2P Bridge and PBMS should reflect it.
- No version, API, or schema detail is present in this source; confidence is medium due to the missing diagram content.
