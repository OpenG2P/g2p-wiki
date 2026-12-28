---
title: 'Interoperability: OpenG2P Open Standards'
type: source
slug: source-gitbook-interoperability
sources:
  - gitbook/interoperability.md
related: []
tags:
  - interoperability
  - open-standards
  - g2p-connect
  - dci
  - govstack
  - spar
  - g2p-bridge
  - pbms
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: aed17397f96fbd2dc5a5baa98705289a5e396a0030ca69775f5e5eade2278e59
source_urls:
  - 'https://docs.openg2p.org/platform/platform-services/interoperability'
---
## Origin

GitBook documentation page at `gitbook/interoperability.md`, part of the OpenG2P documentation site, covering interoperability principles and implemented open standards.

## Summary

Interoperability is described as a fundamental design principle of OpenG2P, with the team emphasising participation in cross-sector interoperability efforts including G2P Connect, DCI, and GovStack. The page documents seven open standards that have been concretely implemented across OpenG2P components, mapping each standard to the specific product or module where it is realised. The intent is to avoid proprietary or custom integration methods in favour of recognised open interfaces for identity mapping, disbursement, registry access, credentials, document storage, QR scanning, and authentication.

## Key claims

- Interoperability is a fundamental, explicit design principle of OpenG2P from inception.
- OpenG2P has been an active participant in G2P Connect, DCI, and GovStack interoperability initiatives.
- G2P Connect ID Mapper APIs are implemented in SPAR.
- G2P Connect Disbursement APIs are implemented in G2P Bridge and PBMS.
- G2P Connect Registry APIs are implemented in PBMS and Social Registry.
- Verifiable Credentials (W3C VC Data Model) are used for e-Voucher and e-Card functionality.
- S3 APIs are used for the document store.
- CWT (RFC 8392) is used for QR Code scanning of ID.
- OpenID Connect is used for authentication.

## Terminology introduced

- **G2P Connect** — an interoperability initiative whose published API specifications OpenG2P implements (ID Mapper, Disbursement, Registry APIs).
- **DCI** — Digital Convergence Initiative; an interoperability effort OpenG2P participates in.
- **GovStack** — a standards and interoperability initiative that OpenG2P engages with.
- **SPAR** — the OpenG2P component that implements the G2P Connect ID Mapper API.
- **G2P Bridge** — the OpenG2P component that implements G2P Connect Disbursement APIs.
- **PBMS** — Programme and Benefit Management System; implements both G2P Connect Disbursement and Registry APIs.
- **CWT** — CBOR Web Token (RFC 8392), used for QR code-based ID scanning.
- **e-Voucher / e-Card** — disbursement modalities in PBMS that use Verifiable Credentials.

## Cross-references

- SPAR (ID Mapper)
- G2P Bridge (Disbursement)
- PBMS / Programme and Benefit Management System (Disbursement, Registry)
- Social Registry (Registry)
- Document store (S3)
- G2P Connect specifications
- W3C Verifiable Credentials
- OpenID Connect

## Notes for synthesis

- The page is sparse — it is essentially a mapping table with a brief introductory paragraph. It does not describe implementation depth, compliance levels, or any caveats about partial implementation.
- The Social Registry reference under G2P Connect Registry APIs points to an `_archive` path, suggesting that the Social Registry's direct use of this API may be deprecated or superseded; synthesis passes should flag this when writing entity pages for Social Registry or PBMS.
- The e-Voucher reference also points to an `_archive` path, indicating this may be a previous-generation feature.
- No versioning information is given for the implemented standards beyond the spec URLs; implementers should consult spec links directly.
