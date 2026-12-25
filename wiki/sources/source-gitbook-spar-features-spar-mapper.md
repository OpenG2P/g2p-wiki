---
title: SPAR Mapper (ID Account Mapper) — Features
type: source
slug: source-gitbook-spar-features-spar-mapper
sources:
  - gitbook/spar/features/spar-mapper.md
related: []
tags:
  - spar
  - mapper
  - g2p-connect
  - financial-address
  - beneficiary-id
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 5316a846129a0fa5e19692747fd95d8e59b66a5dd8d6907d7be171c5ed48410a
source_urls:
  - https://docs.openg2p.org/products/spar/features/spar-mapper
---
## Origin

GitBook page `spar/features/spar-mapper.md` from the OpenG2P documentation repository, describing the SPAR Mapper (aka ID Account Mapper) feature.

## Summary

The SPAR Mapper maintains a one-to-one mapping between a Beneficiary ID and a Financial Address (bank account or mobile wallet). Beneficiary IDs may be national foundational IDs, department-issued IDs, widely-used local identifiers (SSN, passport, tax ID), or tokens issued by an authentication provider. The mapper exposes G2P Connect-compliant APIs (link, unlink, modify, resolve) and verifies client signatures via the Partner Manager service. In the G2P disbursement chain, the mapper is consumed by one of four participant systems — PBMS, G2P-Cash-Bridge, Sponsor Bank, or Clearing Network — to translate a beneficiary ID into a financial address before crediting the beneficiary. Mapper data is maintained either by banks and mobile wallet providers (via G2P Connect APIs) or by beneficiaries themselves through the SPAR Beneficiary Portal.

## Key claims

- The SPAR Mapper holds a strict one-to-one relationship: one Beneficiary ID maps to exactly one Financial Address at any time.
- Supported Financial Address types are bank account and mobile wallet.
- The four G2P Connect API operations exposed are: `link`, `unlink`, `modify`, and `resolve`.
- Signature verification for calling partners is delegated to the Partner Manager (PM) service.
- Four participant systems can perform the ID→FA lookup in the G2P disbursement chain: (1) PBMS, (2) G2P-Cash-Bridge, (3) Sponsor Bank, (4) Clearing Network/Switch.
- OpenG2P recommends that the PBMS work exclusively with Beneficiary IDs, never with financial addresses directly, decoupling program management from payment routing.
- Where a comprehensive national ID does not exist, the source recommends allocating IDs via a Social Registry system that is decoupled from the PBMS; the PBMS then stores only the Social Registry ID.
- Mapper data can be updated by banks/mobile wallet providers (Option 1) or by beneficiaries via the SPAR Beneficiary Portal API (Option 2).

## Terminology introduced

- **SPAR Mapper** (aka ID Account Mapper) — the component that stores and resolves Beneficiary ID ↔ Financial Address mappings.
- **Financial Address (FA)** — a bank account or mobile wallet identifier used to credit a beneficiary.
- **Beneficiary ID** — the identifier used to represent a beneficiary in the PBMS; may be a national ID, department ID, locally prevalent ID, or an auth-provider token.
- **Token Issuing Platform (Authentication Provider)** — a platform that issues a token against a Beneficiary ID (Login ID), used in the SPAR Self-Service flow.
- **G2P Connect** — the interoperability protocol standard whose mapper API spec the SPAR Mapper implements.
- **Social Registry ID** — a unique ID allocated to an individual by a Social Registry system that is decoupled from the PBMS.
- **SPAR Beneficiary Portal** — a frontend-facing API layer through which beneficiaries can self-register or update their financial address in the mapper.

## Cross-references

- PBMS (Program and Beneficiary Management System) — produces disbursement lists of Beneficiary IDs and entitlement amounts; primary consumer of the mapper.
- G2P-Cash-Bridge — an intermediary in the disbursement chain that can enrich lists with financial addresses by querying the mapper.
- Partner Manager (PM) service — used by the mapper for signature verification of partner/client API calls.
- Social Registry System — upstream of PBMS; allocates unique beneficiary IDs that flow into the mapper.
- G2P Connect — defines the interoperability API specification (`link`, `unlink`, `modify`, `resolve`) that the mapper implements.

## Notes for synthesis

- The source is written in a conceptual/feature style and does not reference any specific code, endpoints, or configuration. Confidence in factual claims is high, but implementation-level detail must come from other sources (API specs, repo code).
- The "More Clarity on Structure of ID required" editorial note inline in the source indicates the Beneficiary ID format/namespace was still being finalised at time of writing; synthesis passes should flag this as potentially incomplete.
- The four-consumer model (PBMS / Bridge / Sponsor Bank / Clearing Network) is described as implementation-dependent; no single option is prescribed, which is a deliberate design decision worth capturing in the SPAR entity page.
- The recommendation to decouple PBMS from financial address management is a strong design principle that should be surfaced in a concept page on beneficiary ID lifecycle or G2P disbursement architecture.
