---
title: Interoperability — OpenG2P Overview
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
  - spar
  - g2p-bridge
  - pbms
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 5684321be2ce311f6b33dc85999ff630f711a1249408220acc1e6f8a4a9f5709
source_urls:
  - https://docs.openg2p.org/platform/platform-services/interoperability
---
## Origin

GitBook page at `gitbook/interoperability.md` in the OpenG2P documentation repository, providing a top-level overview of OpenG2P's interoperability stance and the open standards it has implemented.

## Summary

OpenG2P treats interoperability as a fundamental design principle, deliberately avoiding proprietary integration methods in favour of recognised open standards. The team has participated in multi-stakeholder interoperability initiatives including G2P Connect, DCI, and GovStack. Seven open standards have been formally implemented across the platform, mapped to specific product components: G2P Connect ID Mapper APIs in SPAR, G2P Connect Disbursement APIs in G2P Bridge and PBMS, G2P Connect Registry APIs in PBMS and Social Registry, W3C Verifiable Credentials in e-Voucher and e-Card, S3 APIs for document storage, CWT (RFC 8392) for QR code-based ID scanning, and OpenID Connect for authentication.

## Key claims

- Interoperability is stated as a fundamental design principle, not a retrofit — the decision to use open standards was made at the outset of the project.
- OpenG2P is an active participant in G2P Connect, DCI, and GovStack interoperability efforts.
- G2P Connect ID Mapper APIs (v1.0.0) are implemented by SPAR.
- G2P Connect Disbursement APIs (v1.0.0) are implemented by both G2P Bridge and PBMS.
- G2P Connect Registry APIs (v1.0.0) are implemented by both PBMS and Social Registry.
- W3C Verifiable Credentials are used for e-Voucher and e-Card disbursement artefacts.
- S3 APIs are used as the interface for the document store component.
- IETF CWT (RFC 8392) is used for QR code scanning of beneficiary IDs.
- OpenID Connect is the authentication protocol across the platform.

## Terminology introduced

- **G2P Connect** — a multi-stakeholder interoperability initiative that has produced open API specifications for ID mapping, disbursement, and registry operations; OpenG2P implements these specifications.
- **DCI** — Digital Convergence Initiative; an interoperability body OpenG2P participates in alongside G2P Connect and GovStack.
- **GovStack** — another interoperability standards effort OpenG2P actively participates in.
- **DPG** — Digital Public Good; the source uses this term to describe external components OpenG2P must interoperate with.
- **e-Voucher / e-Card** — disbursement artefact types within PBMS that use Verifiable Credentials.
- **CWT** — CBOR Web Token (RFC 8392); used for QR code representation of beneficiary identity.

## Cross-references

- SPAR (Social Payments Account Registry) — implements G2P Connect ID Mapper APIs
- G2P Bridge — implements G2P Connect Disbursement APIs
- PBMS (Payments and Benefits Management System) — implements G2P Connect Disbursement APIs and G2P Connect Registry APIs
- Social Registry — implements G2P Connect Registry APIs
- Document store component — uses S3 APIs

## Notes for synthesis

- The Social Registry link in the source points to an `_archive` path, suggesting the Social Registry entry under G2P Connect Registry APIs may reflect an older or deprecated integration; entity synthesis should verify against current Social Registry sources.
- e-Voucher is also referenced via an `_archive` path, indicating it may be a previous-generation feature; Verifiable Credentials usage should be confirmed as current.
- The page does not specify which version of OpenID Connect is in use, nor whether a specific IdP (e.g., Keycloak) is mandated — this is a gap for entity-level synthesis of the IAM/authentication layer.
- No mention of MOSIP or other identity provider integrations here, though those are referenced elsewhere in the docs; this page scopes only to open standard interfaces, not proprietary integrations.

## Links in the source

- [SPAR](https://github.com/OpenG2P/openg2p-documentation/blob/latest/social-payments-account-registry-spar/README.md)
