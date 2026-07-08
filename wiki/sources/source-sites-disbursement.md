---
title: OpenG2P Disbursement — Website Overview (SPAR & G2P Bridge)
type: source
slug: source-sites-disbursement
sources:
  - sites/disbursement.md
related:
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-spar
tags:
  - disbursement
  - spar
  - g2p-bridge
  - financial-address
  - dpi
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 5919870417f3368a635c10e98c6ebc1340d8be6791d2eee2f54a4b9bf082fd04
source_urls:
  - null
---
## Origin

Website page at https://www.openg2p.org/disbursement (fetched 2026-06-09), presenting the two OpenG2P disbursement components: SPAR and G2P Bridge.

## Summary

The page describes OpenG2P's disbursement layer as two distinct modules. SPAR (Social Payments Account Registry) manages the mapping between a beneficiary's unique ID and their Financial Address (FA) — bank account, mobile wallet, etc. — and extends a traditional ID–Account Mapper by adding a self-service portal and agent-assisted update capability. G2P Bridge is a standalone Digital Public Infrastructure component that sits between government social protection systems and downstream Disbursement Service Providers (DSPs), standardising the dispatch of disbursement instructions and the reconciliation of deliveries across programs and channels. Both modules are positioned as interoperable, scalable building blocks for cash and benefit transfer in social protection programs.

## Key claims

- SPAR stands for Social Payments Account Registry and manages ID-to-Financial Address (FA) mappings.
- SPAR extends a traditional ID–Account Mapper by offering a self-service interface for beneficiaries to add or update their FA directly or through authorised agents.
- SPAR key features: ID–Financial Address Mapping, Self-Service Beneficiary Portal, Agent-Assisted Updates, Flexible Deployment, Improved Payment Accuracy, Integration with G2P Systems.
- G2P Bridge is a standalone DPI component connecting government social protection systems to Disbursement Service Providers (DSPs).
- G2P Bridge enables standardised dispatch of disbursement instructions and reconciliation of deliveries.
- G2P Bridge supports transfer of cash, goods, and services to beneficiaries across multiple programs and delivery channels.
- G2P Bridge key features: Unified Disbursement Infrastructure, Multi-Channel Benefit Delivery, Efficient Reconciliation and Auditing, Cross-Program Interoperability, Standardised Disbursement Processing, Seamless Integration with Financial Systems, Consolidated Transaction Visibility, Scalable and Cost-Effective Delivery.
- Further documentation for SPAR is at docs.openg2p.org/spar; for G2P Bridge at docs.openg2p.org/g2p-bridge.

## Terminology introduced

- **SPAR** — Social Payments Account Registry; the OpenG2P module for ID-to-Financial Address mapping.
- **Financial Address (FA)** — the payment instrument associated with a beneficiary (bank account, mobile wallet number, etc.).
- **DSP** — Disbursement Service Provider; downstream entity that executes payment delivery on behalf of government programs.
- **G2P Bridge** — OpenG2P's standalone DPI component bridging government systems to DSPs.
- **ID–Account Mapper** — the traditional pattern SPAR extends, which links a national/foundational ID to a payment account.

## Cross-references

- SPAR (Social Payments Account Registry) module
- G2P Bridge module
- OpenG2P Program Management (listed as sibling solution in site navigation)
- OpenG2P Registry (listed as sibling solution in site navigation)
- MOSIP (mentioned as foundational ID system partner, incubated at IIIT Bangalore)

## Notes for synthesis

- The page is a marketing/overview page; it lists feature names without implementation detail. Depth on SPAR and G2P Bridge must come from the GitBook sources (docs.openg2p.org/spar, docs.openg2p.org/g2p-bridge) and repo sources, not this page.
- "Flexible Deployment" is listed as a SPAR feature but the page does not elaborate on what flexibility means (multi-cloud, on-prem, etc.) — worth flagging as a gap for entity synthesis.
- The page groups SPAR and G2P Bridge under a single "Disbursement" solution, implying they are complementary but separate modules — the synthesis pass should model them as distinct entities, not a single combined one.
