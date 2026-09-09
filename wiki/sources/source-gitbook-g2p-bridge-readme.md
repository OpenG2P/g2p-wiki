---
title: G2P Bridge README
type: source
slug: source-gitbook-g2p-bridge-readme
sources:
  - gitbook/g2p-bridge/README.md
related: []
tags:
  - g2p-bridge
  - disbursement
  - dpi
  - reconciliation
  - cash-transfer
  - in-kind
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 9282d263c2effa92c3db9ccb640b759190925b0366679f60cb56f77190ad59ae
source_urls:
  - 'https://docs.openg2p.org/latest/g2p-bridge'
---
## Origin

GitBook page at `gitbook/g2p-bridge/README.md`, the top-level overview of the G2P Bridge component in the OpenG2P documentation.

## Summary

G2P Bridge is a standalone Digital Public Infrastructure (DPI) component that sits between upstream Social Protection Systems (and other G2P bulk benefit systems) and downstream Disbursement Service Providers (DSPs). It standardises the dispatch of disbursement instructions and reconciles those instructions against actual deliveries reported by DSPs. For digital cash transfers, it interfaces with a Sponsor Bank, which in turn routes payments through the National Switch/Clearing network; for in-kind benefits, it issues instructions to the responsible agency and expects status callbacks for reconciliation. The system is designed for nationwide, multi-department deployment, providing a single consolidated infrastructure for all benefit types. Its five stated design principles — asynchronous processing, batch transaction handling, cost-effective deployment, robust reconciliation, and extensibility — reflect a deliberate choice to avoid expensive real-time payment processing.

## Key claims

- G2P Bridge is architecturally independent (standalone DPI component), not embedded in any specific social protection system.
- It supports two transfer modalities: digital cash (bank/mobile wallet) and in-kind (goods and services).
- For digital cash, the payment path is: G2P Bridge → Sponsor Bank → National Switch/Clearing network.
- For in-kind, G2P Bridge issues instructions to agencies; agencies are expected to send disbursement status back for reconciliation.
- A single G2P Bridge deployment can serve multiple government departments and benefit programs simultaneously.
- The system provides a centralised, consolidated view of all G2P transactions and reconciliations from various upstream systems.
- Asynchronous, batch-oriented processing is an explicit design decision to reduce cost versus real-time payment rails.
- The bridge is designed for extensibility to ease onboarding of new banks and service providers.

## Terminology introduced

- **G2P Bridge** — the standalone DPI middleware component described throughout.
- **Disbursement Service Provider (DSP)** — any downstream entity that executes or delivers benefits; examples given include a commercial bank, a health centre, and a food-aid provider.
- **Sponsor Bank** — the bank that holds program funding and initiates transfers on behalf of the bridge for digital cash disbursements.
- **National Switch/Clearing** — the national interbank network through which the Sponsor Bank routes payments to beneficiary accounts.
- **Disbursement instruction** — the standardised message G2P Bridge sends to a DSP specifying what to disburse to whom.
- **Reconciliation** — the process of matching disbursement instructions sent by the bridge against delivery status reports received from DSPs.

## Cross-references

- Upstream Social Protection Systems (generic; no specific OpenG2P module named here)
- Sponsor Bank (external financial institution; not an OpenG2P module)
- National Switch / Clearing network (external payment infrastructure)
- OpenG2P platform (implied broader context but not explicitly named in this document)

## Notes for synthesis

- The source contains figures (G2P Bridge Overview diagram, Dashboard screenshot, landscape diagram, technical architecture diagram) that are image assets and not readable as text; the technical architecture detail in those diagrams is not captured here.
- No specific API surface, data model, or deployment configuration is described in this README — those would need to be sourced from deeper technical documents under `gitbook/g2p-bridge/`.
- The document positions G2P Bridge as usable independently of OpenG2P's other modules, which may be architecturally significant for entity synthesis.
- "Sponsor Bank" is a key domain concept not defined elsewhere in this document; synthesis should look for a dedicated page that elaborates its role and integration pattern.
