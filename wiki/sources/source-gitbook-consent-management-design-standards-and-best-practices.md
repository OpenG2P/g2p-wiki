---
title: 'Consent Management: Standards & Best Practices'
type: source
slug: source-gitbook-consent-management-design-standards-and-best-practices
sources:
  - gitbook/consent-management/design/standards-and-best-practices.md
related:
  - entity-awe
  - entity-partner-management
tags:
  - consent-management
  - standards
  - gdpr
  - kantara
  - iso-27560
  - depa
  - dci
  - oidc
  - security
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: ead9259627c1b1bb07d7639254d1c649c4deb070ab46d11783cd69dc87d6cfba
source_urls:
  - >-
    https://docs.openg2p.org/latest/consent-management/design/standards-and-best-practices
---
## Origin

GitBook page at `gitbook/consent-management/design/standards-and-best-practices.md`, part of the Consent Manager design documentation.

## Summary

This page maps the Consent Manager design against four external reference frameworks — Kantara/ISO 29184 & 27560, GDPR, DEPA/Account Aggregator, and DCI+OIDC — documenting where the design aligns and explicitly recording gaps closed relative to an earlier prototype. The prototype used symmetric (HS256) signing, carried only a hash+signature in receipts, lacked partner/policy concepts, and did not propagate revocation. The design closes all these gaps: receipts now carry the full Kantara-compliant record set, signing is asymmetric throughout (partner keys sourced from Partner Management; CM receipts signed with its own `.p12` key and published via `/.well-known/jwks.json`), and DEPA fetch semantics (`fetch_type`, `max_fetch_frequency`, `data_life`) are added. All eight major conformance capabilities are marked "Designed" — meaning specified in the design docs, with implementation tracking deferred to release pages.

## Key claims

- Consent receipts carry the full Kantara/ISO 27560 record set (controller identity, DPO, purposes with legal basis, data categories, retention, third parties, withdrawal method, sensitivity, jurisdiction, version), signed with an asymmetric key.
- GDPR data-subject rights are addressed: `GET /my/consents`, `GET /my/receipts/{id}` (right of access); `POST /my/consents/{id}/revoke` with propagation (right to withdraw); lawful basis recorded per purpose.
- DEPA fetch semantics added: `fetch_type` (oneshot/periodic), `max_fetch_frequency`, `data_life` on both the policy and the consent artefact.
- A purpose-code taxonomy is asserted in the consent object and capped by policy; consent templates support standardised, comparable consents.
- Partner consent objects are verified as compact JWS (RFC 7515) using public keys fetched from Partner Management by `partner_mgmt_id` + `kid`; the CM keeps no partner-key store of its own.
- ID-token validation is real: JWKS-based, checking `iss`, `aud`, `exp`, `auth_time`, `amr` — replacing the prototype's HS256 shortcut.
- An append-only signed decision log provides non-repudiation; revocation is propagated via webhooks and an OCSP-like status endpoint.
- Replay protection is implemented via `jti` + freshness window.
- Policies are versioned; decisions record the policy version in effect at grant time.
- The CM publishes its own signing keys at `/.well-known/jwks.json`.

## Terminology introduced

- **Consent receipt** — the full, signed, human-readable consent record as defined by Kantara/ISO 27560, carrying all required fields.
- **`fetch_type`** — DEPA-style field distinguishing oneshot vs. periodic data fetch; lives on the policy and consent artefact.
- **`max_fetch_frequency`** — DEPA-derived cap on how often data may be fetched under a consent.
- **`data_life`** — DEPA-derived field specifying post-fetch data retention at the partner.
- **Purpose-code taxonomy** — controlled vocabulary of purpose codes asserted in the consent object, upper-bounded by policy.
- **Consent templates** — standardised, reusable consent blueprints enabling comparable consent artefacts across partners.
- **`jti` + freshness window** — replay protection mechanism: each consent payload carries a JWT ID that is checked within an expiry window.
- **`CryptoHelper`** — shared utility used for JWS verification of partner-signed consent objects.
- **PDP/PEP split** — Policy Decision Point / Policy Enforcement Point separation; CM returns effective fields rather than letting the Registry interpret raw consent.
- **Append-only transitions** — consent state changes are recorded as new rows with timestamps, never by overwriting existing state.

## Cross-references

- Consent Manager (the module this design belongs to)
- Partner Management (source of partner public keys, looked up by `partner_mgmt_id` + `kid`)
- Approval Workflow Engine (AWE) — gates policy widening
- Social Registry (would have interpreted consent under the old design; now CM returns effective fields via PDP/PEP split)
- DCI (Digital Convergence Infrastructure) — interoperability standard for consent payloads
- Kantara Initiative / ISO 27560 — consent receipt standard
- GDPR — EU data protection regulation
- DEPA / Account Aggregator — Indian data-sharing consent framework
- OIDC / OAuth2 — authentication and authorisation protocols

## Notes for synthesis

- "Designed" is explicitly not "Implemented" — the page states implementation tracking lives in development/release pages not yet created. Entity pages for Consent Manager should reflect this design-vs-implementation distinction.
- The asymmetric signing architecture has two distinct key chains: (a) partner keys held in Partner Management and fetched on demand; (b) the CM's own `.p12` key for signing receipts. These are separate trust roots and should not be conflated.
- The OCSP-like status endpoint is mentioned but not detailed here; cross-reference with the API docs when synthesising the entity page.
- The "gap closed" framing throughout assumes the reader knows about a prior prototype — that prototype is not ingested and its details are only visible through these delta descriptions.
