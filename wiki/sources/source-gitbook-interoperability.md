---
title: Interoperability — OpenG2P Open Standards Interfaces
type: source
slug: source-gitbook-interoperability
sources:
  - gitbook/interoperability.md
related: []
tags:
  - interoperability
  - standards
  - g2p-connect
  - dci
  - govstack
  - open-standards
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 678c6476fab260ce134ac7e1422a6d87476b3a3ef879fa379e5c52b177efbf40
source_urls:
  - 'https://docs.openg2p.org/latest/interoperability'
---
## Origin

GitBook page `gitbook/interoperability.md` — the top-level Interoperability overview in the OpenG2P documentation.

## Summary

Interoperability is stated as a fundamental design principle for OpenG2P, with the team actively participating in initiatives such as G2P Connect, DCI, and GovStack from the outset. The source enumerates seven open standards that have been implemented across specific OpenG2P products, covering identity mapping, disbursement, registry access, verifiable credentials, object storage, QR-code identity, and authentication. Each standard is mapped to one or more OpenG2P components, making this the canonical reference for which products implement which interoperability interface.

## Key claims

- Interoperability is a founding design principle; OpenG2P deliberately avoids proprietary or custom integration methods.
- OpenG2P participates in G2P Connect, DCI, and GovStack interoperability efforts.
- G2P Connect ID Mapper APIs are implemented by SPAR.
- G2P Connect Disbursement APIs are implemented by G2P Bridge and PBMS.
- G2P Connect Registry APIs are implemented by PBMS and Social Registry.
- W3C Verifiable Credentials are implemented in e-Voucher and e-Card.
- S3 APIs are used for the document store.
- CWT (RFC 8392) is used for QR Code Scan of ID.
- OpenID Connect is used for authentication.

## Terminology introduced

- **G2P Connect** — an interoperability initiative defining open API specs for G2P payments, identity mapping, and registry access; OpenG2P implements its ID Mapper, Disbursement, and Registry API specs.
- **DCI** — Digital Convergence Initiative; an interoperability effort OpenG2P participates in.
- **GovStack** — an interoperability and digital public goods initiative OpenG2P engages with.
- **CWT** — CBOR Web Token (RFC 8392); used by OpenG2P for QR Code Scan of ID.

## Cross-references

- SPAR (Social Payments Account Registry) — implements G2P Connect ID Mapper APIs
- G2P Bridge — implements G2P Connect Disbursement APIs
- PBMS — implements G2P Connect Disbursement APIs and G2P Connect Registry APIs
- Social Registry — implements G2P Connect Registry APIs
- e-Voucher — implements W3C Verifiable Credentials
- Document store — uses S3 APIs

## Notes for synthesis

The source is a high-level table; it names the standard and the implementing component but provides no architectural detail on how each integration works. Synthesis of entity pages for SPAR, G2P Bridge, PBMS, and Social Registry should cross-reference this page as the authoritative mapping of standards to components. The entry for "Social Registry" links to an `_Archive` path, suggesting that component may be deprecated or superseded — worth flagging when synthesising the Social Registry entity.
