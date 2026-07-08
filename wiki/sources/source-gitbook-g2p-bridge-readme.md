---
title: G2P Bridge README
type: source
slug: source-gitbook-g2p-bridge-readme
sources:
  - gitbook/g2p-bridge/README.md
related:
  - entity-g2p-bridge
  - entity-openg2p-deployment
tags:
  - g2p-bridge
  - disbursement
  - dpi
  - reconciliation
  - cash-transfer
  - in-kind
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 75ebd7427ecd6c30e4e8e003e596f3fb0b6cce82d879c4609e0325147e5c00ba
source_urls:
  - 'https://docs.openg2p.org/latest/g2p-bridge'
---
## Origin

GitBook page at `gitbook/g2p-bridge/README.md` — the top-level overview of the G2P Bridge component.

## Summary

G2P Bridge is a standalone Digital Public Infrastructure (DPI) component that connects upstream social protection systems with downstream Disbursement Service Providers (DSPs). It handles both digital cash transfers (bank accounts, mobile wallets) and in-kind benefits (goods, services, vaccines, food aid). For digital cash, it interfaces with a Sponsor Bank that then routes through the National Switch/Clearing network. The system is designed around five explicit principles: asynchronous processing, batch transaction handling, cost-effective deployment, robust reconciliation, and extensibility. It is intended for nationwide deployment serving multiple government departments through a single shared infrastructure.

## Key claims

- G2P Bridge is described as a standalone, independent DPI component — not embedded within any single social protection system.
- It dispatches disbursement instructions to DSPs and reconciles those instructions against actual delivery confirmations.
- Digital cash transfers flow through a Sponsor Bank (which holds program funds), then to the National Switch/Clearing network.
- In-kind disbursements are handled by issuing instructions to relevant agencies, who return status updates for reconciliation.
- A single nationwide G2P Bridge instance can serve multiple government departments and benefit programs simultaneously.
- The system deliberately avoids real-time payment processing in favour of asynchronous, batch-oriented processing to reduce cost.
- Reconciliation and auditing are explicitly cited as core capabilities, not afterthoughts.

## Terminology introduced

- **G2P Bridge** — the standalone DPI middleware between social protection systems and disbursement providers.
- **Disbursement Service Provider (DSP)** — any downstream entity that executes benefit delivery: banks, mobile wallet providers, health centres, food-aid agencies.
- **Sponsor Bank** — the bank that manages program funding and initiates transfers into the National Switch/Clearing network on behalf of the Bridge.
- **National Switch/Clearing** — the payment network through which the Sponsor Bank routes digital cash transfers to beneficiary accounts.
- **In-kind benefits** — non-cash benefits (vaccines, food, services) dispatched via disbursement instructions to delivery agencies.

## Cross-references

- Upstream Social Protection Systems (unspecified; OpenG2P's own social registry and beneficiary management systems are implied upstream sources)
- Sponsor Bank (external financial institution)
- National Switch / Clearing network (national payment infrastructure)
- Disbursement Service Providers: commercial banks, mobile wallet providers, health centres, food-aid agencies

## Notes for synthesis

- The README references architecture diagrams (`g2p-bridge-overview.png`, `g2p-bridge-landscape.jpg`, `g2p-bridge-tech-architecture.jpg`) that are image assets — their content is not captured in this text source; a synthesis pass cannot derive architectural detail from them.
- No mention of which OpenG2P repositories implement the Bridge; entity synthesis should cross-reference the repos ingest to locate the codebase.
- "Standalone, independent" framing is notable — the Bridge is positioned as a reusable DPI component usable outside the full OpenG2P stack.
- The document does not specify API contracts, data formats, or integration protocols; those will need to come from deeper technical sources.
