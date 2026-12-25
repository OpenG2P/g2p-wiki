---
title: 'Consent Management: Verification API'
type: source
slug: source-gitbook-consent-management-api-verification-api
sources:
  - gitbook/consent-management/api/verification-api.md
related: []
tags:
  - consent-management
  - verification
  - api
  - partner-api
  - pep
  - exchange
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: cbcb7b685ec21a7b1ea6d111385eb3209922d8f65d9f19736632ae0351dff7a0
source_urls:
  - https://docs.openg2p.org/platform/platform-services/consent-management/api/verification-api
---
## Origin

GitBook page at `consent-management/api/verification-api.md` in the OpenG2P documentation repo — the Verification API reference for the Consent Management module's partner-facing surface.

## Summary

The Verification API is the hot-path enforcement surface that registries and other Policy Enforcement Points (PEPs) call before releasing data. It is the partner (internal cluster) API, reached over Istio mTLS with no additional auth. The core endpoint is `POST /consent/v1/validate`, which accepts a consent by ID, by partner-signed JWS, or by lookup, evaluates it against the calling registry's policy, and returns a permit/deny decision with effective data scopes. The API also supports an Exchange role in which a Composite actor can request consent tokens (signed JWTs) for downstream registries in a single call. Two additional GET endpoints provide lightweight OCSP-style status checks for cached consent and consent-token decisions. A JWKS endpoint exposes the CM's public signing key for self-verifying receipts and consent tokens.

## Key claims

- `POST /consent/v1/validate` returns HTTP 200 for both permit and deny outcomes; transport/auth failures use 4xx/5xx. The PEP must check `decision == "permit"` before releasing data.
- A consent JWS payload may carry multiple grants (`grants: [{data_controller, data_scopes}]`), one per registry; the calling registry selects its grant via `data_controller`. The older single-registry form (`data_controller` + `data_scopes` at top level) is still accepted.
- **Caller-terms mode** is activated when `request_context.purpose` is sent by a configured token presenter (the Composite); in this mode the CM ignores partner scope policies and applies the caller's `limits` instead.
- **`issue_receipts: true`** (exchange role only) causes the CM to return one signed consent token per granted controller on a permit. If any controller denies, no consent tokens are issued and the deny is returned.
- Consent tokens in `consent_jws` are accepted when their `typ` header is `consent-token+jwt` or `consent-receipt+jwt` and the CM is in the department role; `data_controller` must equal the token's `aud` and `partner_id` its `presenter`.
- **Idempotency is per (`jti`, `data_controller`)**: the same signed consent validated by the same registry returns its stored decision; a different registry gets its own `consent_id` and receipt.
- **Consent by lookup**: callers may omit both `consent_jws` and `consent_id`; the CM finds the most recent active consent it holds. Two forms — caller-terms mode (Composite) and at-registry (registry with no consent in the request).
- `GET /consent/v1/consents/{consent_id}/status` returns `active | revoked | expired` for OCSP-style caching by enforcement points.
- `GET /consent/v1/receipts/{jti}/status` returns token status for a department CM doing optional token-status checks (off by default).
- `GET /consent/v1/receipts/{receipt_id}` returns the full signed Consent Receipt (JSON-LD); a receipt from `/validate` covers exactly the one registry that validated.
- `GET /.well-known/jwks.json` exposes the CM's public Ed25519 signing key; this endpoint is routed from outside the cluster (unlike the partner-API endpoints).

## Terminology introduced

- **PEP (Policy Enforcement Point)** — a registry or other caller that calls `/validate` before releasing data
- **consent_jws** — a partner-signed compact JWS (RFC 7515) carrying consent claims; also accepts consent tokens from a trusted Exchange CM
- **consent token** (also `consent-receipt+jwt`) — a signed JWT issued by an Exchange CM to downstream registries; the earlier name `consent-receipt+jwt` is still accepted in `typ`
- **exchange role** — the CM acting as the Exchange-side issuer of consent tokens on behalf of a Composite caller
- **department role** — a registry-side CM accepting a consent token (from an Exchange CM) in `consent_jws`
- **caller-terms mode** — validation mode active when a configured token presenter sends `request_context.purpose`; the caller's `limits` replace partner scope policies
- **grant** — a `{data_controller, data_scopes}` pair inside a multi-registry consent; each grant is independently evaluated by its named controller
- **effective_data_scopes** — the intersection of the grant's scopes, the partner's policy for that controller, and any `requested_scopes`; the PEP must release only these fields
- **receipt_id** — identifier for a Kantara/ISO-27560 Consent Receipt document
- **jti** — per-JWS unique identifier; used as the idempotency key for consent objects and consent tokens
- **consent by lookup** — validating without supplying a consent reference; the CM locates the most recent active consent it holds for the subject and partner

## Cross-references

- Consent Management module (CM)
- Composite service (the Exchange-role caller using caller-terms mode)
- Partner Management (holds the partner scope policies that gate effective scopes)
- Verification & enforcement design page (`consent-management/design/verification-and-enforcement.md`)
- Exchange consent tokens design page (`consent-management/design/exchange-consent-tokens.md`)
- Data model page (`consent-management/design/data-model.md`) — Consent Receipt / Kantara ISO-27560 format
- Shared reason codes section of the CM API index page

## Notes for synthesis

- The distinction between the **exchange role** (CM issuing consent tokens) and the **department role** (CM accepting consent tokens) is non-obvious from the API surface alone; the design pages carry the rationale.
- Caller-terms mode is only activated for a configured token presenter; the source does not specify how that presenter list is configured (Partner Management policy or static config).
- The source states that `GET /.well-known/jwks.json` is "routed from outside the cluster" unlike all other Verification API endpoints — this asymmetry is worth capturing in the entity page for the CM's deployment shape.
- The source cross-references two design documents (`verification-and-enforcement.md` and `exchange-consent-tokens.md`) that carry the detailed enforcement ordering and token-lifecycle rationale; synthesis of an entity page for the CM should read those as well.
