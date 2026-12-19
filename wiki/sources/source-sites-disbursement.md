---
title: 'OpenG2P Website: Disbursement Page'
type: source
slug: source-sites-disbursement
sources:
  - sites/disbursement.md
related: []
tags:
  - disbursement
  - spar
  - g2p-bridge
  - website
  - dpi
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 2772e3f9625aa622bd833464a57eb70a54d89553835c6f3790f83d4dd53d2145
source_urls:
  - null
---
## Origin

Marketing page from the OpenG2P website at https://www.openg2p.org/disbursement, fetched 2026-12-19.

## Summary

The disbursement page presents two OpenG2P modules: SPAR (Social Payments Account Registry) and G2P Bridge. SPAR manages the mapping between a beneficiary's unique ID and their Financial Address (bank account, mobile wallet, etc.), extending a traditional ID–Account Mapper with a self-service portal and agent-assisted update capability. G2P Bridge is a standalone DPI component that connects government social protection systems with Disbursement Service Providers (DSPs), handling standardised dispatch of disbursement instructions and reconciliation across programs and delivery channels. Both are positioned as reusable Digital Public Infrastructure components for governments delivering social benefit transfers.

## Key claims

- SPAR stands for Social Payments Account Registry; it stores and maintains ID–Financial Address mappings for beneficiary payment routing.
- SPAR extends a traditional ID–Account Mapper by adding a self-service beneficiary portal and support for agent-assisted updates.
- SPAR key features include: ID–Financial Address Mapping, Self-Service Beneficiary Portal, Agent-Assisted Updates, Flexible Deployment, Improved Payment Accuracy, and Integration with G2P Systems.
- G2P Bridge is described as a standalone DPI component (not embedded in a larger module), positioned to connect government social protection systems with downstream Disbursement Service Providers.
- G2P Bridge supports dispatch of disbursement instructions and reconciliation for cash, goods, and services across multiple programs and delivery channels.
- G2P Bridge key features include: Unified Disbursement Infrastructure, Multi-Channel Benefit Delivery, Efficient Reconciliation and Auditing, Cross-Program Interoperability, Standardised Disbursement Processing, Seamless Integration with Financial Systems, Consolidated Transaction Visibility, and Scalable and Cost-Effective Delivery.
- Deeper documentation for SPAR is at docs.openg2p.org/spar; for G2P Bridge at docs.openg2p.org/g2p-bridge.
- Supporters listed include Co-Develop, Pratiksha Trust, and Norad.

## Terminology introduced

- **SPAR** — Social Payments Account Registry; the OpenG2P module for ID–Financial Address mapping.
- **Financial Address (FA)** — the payment account identifier (bank account number, mobile wallet number, etc.) associated with a beneficiary's unique ID.
- **G2P Bridge** — standalone DPI component connecting government social protection systems to Disbursement Service Providers.
- **Disbursement Service Provider (DSP)** — downstream entity (bank, mobile money operator, etc.) that executes the actual transfer to beneficiaries.
- **ID–Account Mapper** — the foundational concept SPAR extends; a registry linking identity to payment account.

## Cross-references

- SPAR module (OpenG2P)
- G2P Bridge module (OpenG2P)
- Registry module (OpenG2P) — linked in page navigation alongside Disbursement and Program Management
- Program Management module (OpenG2P) — linked in page navigation
- MOSIP — cited in the footer as an open-source foundational ID system incubated at IIIT Bangalore, OpenG2P's host institution

## Notes for synthesis

- This is a marketing page; feature lists are aspirational/promotional and may not fully reflect current implementation state. Claims should be cross-checked against technical documentation in gitbook sources before being treated as authoritative.
- G2P Bridge is explicitly described as "standalone" DPI, suggesting it is designed for use independent of the broader OpenG2P stack — this architectural positioning is worth capturing in an entity page.
- The page navigation places SPAR and G2P Bridge both under the "Disbursement" solution category, implying a logical grouping worth reflecting in a comparison or concept page.
