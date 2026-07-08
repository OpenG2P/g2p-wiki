---
title: Interoperability — OpenG2P Open Standards
type: source
slug: source-gitbook-interoperability
sources:
  - gitbook/interoperability.md
related:
  - entity-g2p-bridge
  - entity-pbms
  - entity-spar
tags:
  - interoperability
  - standards
  - g2p-connect
  - dci
  - govstack
  - spar
  - g2p-bridge
  - pbms
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 3b41f68d409708d7a3aa1d809042c7aa01c2e6f8d1e1f2f3724ddbf0dccea2ad
source_urls:
  - 'https://docs.openg2p.org/latest/interoperability'
---
## Origin

GitBook page at `gitbook/interoperability.md`, part of the OpenG2P documentation site, describing the platform's interoperability design principle and the open standards it has implemented.

## Summary

Interoperability is a foundational design principle for OpenG2P, explicitly chosen from the outset to avoid proprietary integration methods when connecting with Digital Public Goods and external systems. OpenG2P has participated in initiatives including G2P Connect, DCI, and GovStack. The platform implements seven open standards covering identity mapping, disbursement, registry queries, verifiable credentials, object storage, QR code encoding, and authentication.

## Key claims

- Interoperability is described as a "fundamental design principle" in OpenG2P, not an afterthought.
- OpenG2P has actively participated in G2P Connect, DCI, and GovStack interoperability initiatives.
- The G2P Connect ID Mapper API is implemented by SPAR (Social Payments Account Registry).
- The G2P Connect Disbursement APIs are implemented by G2P Bridge and PBMS.
- The G2P Connect Registry APIs are implemented by PBMS and Social Registry.
- W3C Verifiable Credentials are used for e-Voucher and e-Card functionality.
- S3 APIs are used for the document store.
- CWT (RFC 8392) is used for QR code scanning of IDs.
- OpenID Connect is used for authentication.

## Terminology introduced

- **G2P Connect** — an interoperability initiative whose specs cover ID mapping, disbursement, and registry APIs; OpenG2P implements these specs.
- **DCI** — Digital Convergence Initiative; an interoperability effort OpenG2P participates in.
- **GovStack** — another interoperability initiative OpenG2P is engaged with.
- **SPAR** — Social Payments Account Registry; implements G2P Connect ID Mapper APIs.
- **G2P Bridge** — implements G2P Connect Disbursement APIs.
- **PBMS** — implements both G2P Connect Disbursement and Registry APIs.
- **CWT** — CBOR Web Token (RFC 8392); used for QR code scan of IDs.
- **e-Voucher / e-Card** — disbursement modalities using Verifiable Credentials.

## Cross-references

- SPAR (Social Payments Account Registry)
- G2P Bridge
- PBMS (Payments and Benefits Management System)
- Social Registry
- G2P Connect (external specification initiative)
- DCI (Digital Convergence Initiative)
- GovStack

## Notes for synthesis

- The source lists e-Voucher as an archived (`_archive`) path, suggesting it may be a legacy or deprecated feature; synthesis passes touching PBMS or disbursement modalities should flag this.
- Social Registry's G2P Connect Registry API implementation is also referenced via an archive path, warranting a check on whether that capability is current or legacy.
- No versioning information is given for most standards (e.g., which OpenID Connect version, which VC data model version), except G2P Connect specs which include version numbers (v1.0.0).
