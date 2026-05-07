---
title: Interoperability — OpenG2P GitBook Overview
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
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 678c6476fab260ce134ac7e1422a6d87476b3a3ef879fa379e5c52b177efbf40
source_urls:
  - 'https://docs.openg2p.org/latest/interoperability'
---
## Origin

GitBook documentation page at `gitbook/interoperability.md`, part of the OpenG2P documentation root.

## Summary

This page declares interoperability as a foundational design principle for OpenG2P and lists the open standards the platform has implemented. The team has been an active participant in G2P Connect, DCI (Digital Convergence Initiative), and GovStack interoperability efforts. Seven open standards are implemented across specific OpenG2P components: G2P Connect ID Mapper APIs (SPAR), G2P Connect Disbursement APIs (G2P Bridge, PBMS), G2P Connect Registry APIs (PBMS, Social Registry), W3C Verifiable Credentials (e-Voucher and e-Card), S3 APIs (document store), CWT/RFC 8392 (QR code ID scanning), and OpenID Connect (authentication).

## Key claims

- Interoperability is a fundamental design principle, adopted from the outset — not retrofitted.
- OpenG2P implements G2P Connect ID Mapper APIs in SPAR.
- OpenG2P implements G2P Connect Disbursement APIs in G2P Bridge and PBMS.
- OpenG2P implements G2P Connect Registry APIs in PBMS and Social Registry.
- W3C Verifiable Credentials are used for e-Voucher and e-Card functionality in PBMS.
- S3 APIs are the interface standard for the document store.
- CWT (RFC 8392) is used for QR code scanning of IDs.
- OpenID Connect is used for authentication across the platform.
- OpenG2P actively participates in G2P Connect, DCI, and GovStack interoperability initiatives.

## Terminology introduced

- **G2P Connect** — an interoperability initiative defining open APIs for government-to-person payment flows (ID mapping, disbursement, registry).
- **DCI (Digital Convergence Initiative)** — an interoperability effort OpenG2P participates in.
- **GovStack** — a digital public infrastructure interoperability initiative OpenG2P participates in.
- **CWT (CBOR Web Token / RFC 8392)** — the standard used for QR code scanning of beneficiary IDs.
- **DPGs (Digital Public Goods)** — the broader category of open-source components OpenG2P is designed to interoperate with.

## Cross-references

- SPAR (Social Payments Account Registry) — implements G2P Connect ID Mapper APIs
- G2P Bridge — implements G2P Connect Disbursement APIs
- PBMS — implements G2P Connect Disbursement APIs and G2P Connect Registry APIs
- Social Registry — implements G2P Connect Registry APIs
- e-Voucher (PBMS) — uses W3C Verifiable Credentials
- e-Card (PBMS) — uses W3C Verifiable Credentials
- Document store — uses S3 APIs

## Notes for synthesis

- The page is high-level and declarative; it does not describe implementation depth, version numbers, or compliance certification status for any of the listed standards.
- The Social Registry link in the source points to an `_archive` path (`products/registry/registry/_archive/social-registry/`), suggesting the Social Registry may be a legacy or deprecated component — synthesis passes should note this ambiguity when linking to Social Registry entity pages.
- No mention of which standards are fully conformant vs. partially implemented; synthesis should flag this as an open question if conformance depth matters.
- CWT and Verifiable Credentials are distinct credential/token standards listed without further elaboration; entity pages for PBMS and any QR-code scanning flow would benefit from cross-referencing this page.
