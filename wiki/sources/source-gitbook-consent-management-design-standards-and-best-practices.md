---
title: 'Consent Management Design: Standards & Best Practices'
type: source
slug: source-gitbook-consent-management-design-standards-and-best-practices
sources:
  - gitbook/consent-management/design/standards-and-best-practices.md
related: []
tags:
  - consent-management
  - standards
  - gdpr
  - kantara
  - depa
  - dci
  - oidc
  - compliance
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 916f6e41fa6ecaef4b78f613ff2e5e04cff5ccae7ebf9d5f9d7c8e6d63244992
source_urls:
  - https://docs.openg2p.org/platform/platform-services/consent-management/design/standards-and-best-practices
---
## Origin

GitBook page at `gitbook/consent-management/design/standards-and-best-practices.md`, part of the Consent Manager design documentation.

## Summary

This source measures the Consent Manager design against four reference frameworks: Kantara Consent Receipt v1.1 / ISO/IEC 29184 & 27560, GDPR, DEPA / Account Aggregator, and DCI + OAuth2 / OIDC. For each framework it states the best practice, what has been built, and what is not yet implemented. Cross-cutting concerns — signing, partner agreement versioning, separation of duties (PDP/PEP), non-repudiation, replay prevention, and append-only audit history — are addressed in a summary table. The source is explicit that some requirements (DPO/retention/jurisdiction on receipts, subject notifications, fetch-frequency and data-life enforcement) remain unimplemented gaps.

## Key claims

- Every consent carries a **consent receipt** signed with the CM's asymmetric key (EdDSA / ES256 / RS256), containing controllers, purposes with legal basis, data categories, third parties, withdrawal method, version, and the artefact hash; the CM's public keys are published at `/.well-known/jwks.json`.
- The consent receipt is distinct from the **consent token**: the token is a short-lived JWS scoped to one registry-and-query operation, closer to an OAuth 2.0 token-exchange token (RFC 8693), not a durable receipt.
- GDPR subject rights implemented: access via `GET /my/consents` and `GET /my/receipts/{id}`, withdrawal via `POST /my/consents/{id}/revoke`; both on the beneficiary API which is off by default.
- GDPR gap: subject notification of grants, revocations, and expiry is not yet implemented.
- DEPA artefact semantics implemented: per-controller grants, policy-bounded validity, per-artefact revocation with a status endpoint, and `fetch_type` / `max_fetch_frequency` / `data_life` fields on the partner access policy and on the artefact.
- DEPA gap: fetch-frequency and data-life enforcement, and notification of all parties on revocation, are not yet implemented.
- DCI/OIDC: a partner-signed consent is accepted as a compact JWS in the DCI `authorize` block, verified against Partner Management keys (for partners whose policy allows it); ID tokens are checked against the provider's JWKS with JWKS-based key rotation.
- Kantara/ISO 27560 gaps: controller name, contact, DPO, retention period, and jurisdiction fields are not yet included in receipts.
- Separation of duties is explicit: the CM is the PDP (policy decision point), the registry is the PEP (policy enforcement point).
- Non-repudiation is achieved via signed receipts and an append-only decision log; status changes only add rows and timestamps are never overwritten.
- Replay is mitigated via `jti` claims combined with a freshness window.
- Partner agreement versioning: access policies in Partner Management are versioned; the policy version in force is recorded on every decision.

## Terminology introduced

- **Consent receipt** — a complete, signed consent record per Kantara / ISO 27560; distinct from a consent token.
- **Consent token** — a short-lived JWS scoped to one registry and query operation; analogous to an OAuth 2.0 token-exchange token (RFC 8693).
- **PDP (Policy Decision Point)** — the Consent Manager; it evaluates policy and issues decisions.
- **PEP (Policy Enforcement Point)** — the registry; it enforces decisions issued by the CM.
- **`fetch_type`** — a field on the partner access policy (and on the consent artefact) indicating one-shot vs. periodic data access; derived from DEPA / Account Aggregator semantics.
- **`max_fetch_frequency`** — DEPA-derived field on the access policy limiting how often a partner may fetch data under a given consent.
- **`data_life`** — DEPA-derived field on the access policy specifying how long fetched data may be retained by the partner.
- **DCI `authorize` block** — a DCI protocol structure that carries a partner-signed consent as a compact JWS.

## Cross-references

- Consent Manager (entity)
- Consent receipt data model (referenced at `data-model.md#consent-receipt-kantara-iso-27560`)
- Exchange consent tokens (`exchange-consent-tokens.md`)
- Subject API (`api/subject-api.md`)
- Partner Management (access policies: `platform/platform-services/partner-management/functional-specifications.md#access-policies`)
- Security & trust (`security-and-trust.md#id-token-validation-origination`)
- Kantara Consent Receipt v1.1
- ISO/IEC 29184 and ISO/IEC 27560
- GDPR
- DEPA / Account Aggregator
- DCI (Data & Credential Interoperability) + OAuth2 / OIDC
- RFC 8693 (OAuth 2.0 Token Exchange)

## Notes for synthesis

- The "not yet" items are explicitly flagged per framework; the entity page for Consent Manager should carry these implementation gaps rather than presenting the CM as fully compliant with any of the four frameworks.
- The PDP/PEP split (CM decides, registry enforces) is a load-bearing architectural claim worth capturing on the Consent Manager entity page and in any flow pages that cross that boundary.
- The consent token / consent receipt distinction is subtle and easily conflated; both terms should appear in the wiki glossary with cross-references.
- DEPA `fetch_type`, `max_fetch_frequency`, and `data_life` fields are present on the partner access policy and mirrored to the consent artefact — the entity page should note that enforcement of these fields is a known gap.
- The beneficiary (subject) API being off by default is worth flagging in deployment documentation — GDPR subject-access rights depend on it being enabled.
