---
title: Partner Integration Guide — Consent Management
type: source
slug: source-gitbook-consent-management-partner-integration-guide
sources:
  - gitbook/consent-management/partner-integration-guide.md
related:
  - concept-consent-management
  - entity-partner-management
tags:
  - consent-management
  - partner-integration
  - data-sharing
  - JWS
  - cryptography
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: a354be5391f377e4e4172675c576ea8bcba0252f32c0add29c57253813d446a4
source_urls:
  - 'https://docs.openg2p.org/latest/consent-management/partner-integration-guide'
---
## Origin

GitBook page at `gitbook/consent-management/partner-integration-guide.md` — end-to-end integration guide for partners (data consumers) wishing to fetch beneficiary data from an OpenG2P registry via the Consent Management system.

## Summary

The guide describes the complete lifecycle for a partner integrating with OpenG2P's consent-enforced data-sharing architecture. The architectural centrepiece is that data is never fetched from the Consent Manager itself; instead, the partner signs a consent object using their private key and embeds it in a call to the **registry's** data API, which then calls the Consent Manager to validate the consent and returns only permitted fields. Partners must onboard in Partner Management (PM) by registering their public key, obtain a policy binding per target registry, capture beneficiary consent, construct and sign a compact JWS consent object, and handle permit/deny outcomes. The guide covers key generation (EdDSA/ES256/RS256), policy-ceiling semantics (returned data is `consent scope ∩ policy`), denial reason codes, receipt/audit handling, and key rotation and compromise procedures.

## Key claims

- The Consent Manager is the **policy decision point (PDP)**; the registry is the **policy enforcement point (PEP)** — data is served by the registry, not the Consent Manager.
- Partners share only their **public key** with Partner Management; the Consent Manager fetches it by `partner_id` + `kid` to verify signatures — the private key is never shared.
- Supported signing algorithms: **EdDSA (Ed25519, recommended)**, **ES256**, **RS256**.
- The consent object is signed as a **compact JWS** (RFC 7515) — standard `header.payload.signature` form; no custom canonicalisation.
- Required consent object fields: `jti` (unique replay guard), `subject_id`, `data_controller`, `aud` (partner's own `partner_id`), `purpose`, `data_scopes`, `fetch_type` (`oneshot` or `periodic`), `validity`, `issued_at`.
- Effective data returned is always `consent scope ∩ policy` — the partner cannot exceed the policy ceiling regardless of what the consent object claims.
- The registry calls `POST /consent/v1/validate` on the partner's behalf; partners may optionally pre-check via the partner-facing `/validate` endpoint but the authoritative decision comes through the registry.
- A signed **consent receipt** is issued on permit; it is publicly fetchable and self-verifying against the Consent Manager's JWKS (`GET /.well-known/jwks.json`).
- Key rotation is done by registering a new `kid` in PM (keeping the old key active briefly for in-flight objects), then revoking the old key — never reusing a `kid` for a different key.
- PM returns `404` for unknown/disabled partners, which the Consent Manager treats as **reject** (fail closed).
- The Consent Manager re-fetches partner public keys on encountering an unknown `kid`, enabling rapid key rotation pickup.
- Beneficiary revocation must be honoured — a revoked consent must stop further fetches immediately.

## Terminology introduced

- **Partner** — a data consumer system that requests beneficiary data from an OpenG2P registry under consent.
- **Partner Management (PM)** — the service where partners register and manage their public keys; serves keys at `GET {pm}/keys/{partner_id}`.
- **Consent object** — the JSON claims structure (signed as a JWS) that asserts consent for a specific data fetch; carries `jti`, `subject_id`, `data_controller`, `aud`, `purpose`, `data_scopes`, `fetch_type`, `validity`, `issued_at`.
- **Compact JWS** — RFC 7515 `header.payload.signature` encoding used to sign the consent object.
- **`kid`** — key id embedded in the JWS header and registered in PM; used to select the verification key during validation.
- **`data_controller`** — the registry's identifier used in the consent object to bind the consent to a specific registry.
- **Policy binding** — a per-partner, per-registry configuration in the Consent Manager that defines the ceiling of allowed scopes, purposes, fetch types, signing algorithms, and validity.
- **`fetch_type`** — `oneshot` or `periodic`; determines whether the consent allows a single or repeated data fetch.
- **Consent receipt** — a signed artefact issued by the Consent Manager on permit; publicly fetchable and self-verifiable against the Consent Manager's JWKS.
- **`reason_code`** — the denial reason returned by the Consent Manager (`unknown_partner`, `signature_invalid`, `audience_mismatch`, `purpose_not_allowed`, `scope_exceeds_policy`, `expired`, `revoked`, `replay`, `malformed_object`).

## Cross-references

- Partner Management service (key registration, approval, rotation, revocation)
- Consent Manager (policy decision point, `/consent/v1/validate`, receipts, JWKS)
- OpenG2P Registry (data API, DCI search endpoint, policy enforcement point)
- Consent Management Verification API (`POST /consent/v1/validate`, `GET /consent/v1/receipts/{receipt_id}`, `GET /consent/v1/consents/{consent_id}/status`)
- Partner Management integration design (how Consent Manager fetches and caches partner keys)
- Partner policy binding and approval design (policy ceiling configuration)
- Consent Management security and trust design
- Consent Management data model design (consent object and receipt structure)

## Notes for synthesis

- The guide notes the beneficiary-facing consent-origination surface is "being finalised" — entity pages for the Consent Manager should flag this as an incomplete area.
- The guide is written entirely from the partner's perspective; it does not describe the registry-side or Consent Manager-side implementation details of validation.
- The claim that the Consent Manager re-fetches keys "quickly" on unknown `kid` is qualitative — no SLA or cache TTL is stated; synthesis passes should flag this as a gap if latency matters.
- The DCI search embed path (`search_criteria.authorize.consent_jws`) is mentioned as the specific field for the OpenG2P registry but deferred to the Registry integration design page — cross-reference that source when available.
