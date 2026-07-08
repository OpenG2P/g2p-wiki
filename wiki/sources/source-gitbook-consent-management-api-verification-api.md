---
title: 'Consent Management: Verification API'
type: source
slug: source-gitbook-consent-management-api-verification-api
sources:
  - gitbook/consent-management/api/verification-api.md
related:
  - concept-consent-management
  - entity-openg2p-deployment
  - entity-partner-management
tags:
  - consent-management
  - verification
  - api
  - pdp
  - pep
  - jws
  - mtls
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: c4fbe6f59ff890c99a6c6f0c4bb41aafded8e4c843353e461ea9c47357c95a9b
source_urls:
  - 'https://docs.openg2p.org/latest/consent-management/api/verification-api'
---
## Origin

GitBook page at `gitbook/consent-management/api/verification-api.md`, part of the Consent Management API reference section.

## Summary

The Verification API is the machine-to-machine hot path used by the registry (and any Policy Enforcement Point) to authorise outbound data sharing. It is served by the CM's PDP deployment under the `partner-api` audience and deliberately has no Keycloak authentication — trust rests entirely on the partner-signed JWS consent object, whose signature is verified against Partner Management keys, with replay guarded by the `jti` claim. The Registry–CM transport is secured by Istio mTLS. The API exposes four endpoints: a validate endpoint that returns a permit/deny decision with effective data scopes, a lightweight OCSP-like status check endpoint, a signed receipt fetch endpoint, and a JWKS endpoint so any party can independently verify receipts.

## Key claims

- `POST /consent/v1/validate` accepts a compact JWS (RFC 7515) consent object plus a `partner_id` and `request_context`; it returns a `decision` of `permit` or `deny` in both cases via HTTP 200 so the PEP can always read the `reason_code`.
- The registry releases data only when `decision == "permit"` and only the fields listed in `effective_data_scopes`.
- Transport/auth failures use standard 4xx/5xx; the 200 response convention is specific to the permit/deny decision path.
- `GET /consent/v1/consents/{consent_id}/status` returns `status` ∈ `active | revoked | expired`; a `404` means no such consent exists.
- `GET /consent/v1/receipts/{receipt_id}` returns the signed Consent Receipt (JSON-LD, Kantara/ISO 27560 format); it is public-read because the receipt signature is self-verifying.
- `GET /.well-known/jwks.json` exposes the CM's Ed25519 signing public keys so any party can verify receipts independently.
- Shared reason codes include `unknown_partner`, `signature_invalid`, `audience_mismatch`, `purpose_not_allowed`, `scope_exceeds_policy`, `expired`, `revoked`, and `replay`.
- There is no bearer token on this path; the signed consent object is the sole proof of authorisation.

## Terminology introduced

- **PDP** — Policy Decision Point; the CM deployment component that evaluates consent and issues decisions.
- **PEP** — Policy Enforcement Point; any system (e.g., the registry) that calls the CM to authorise data sharing before releasing data.
- **consent_jws** — compact JWS (RFC 7515) encoding the consent claims; the protected header carries `alg` + `kid`, the payload carries `jti`, `subject_id`, `data_controller`, `aud`, `purpose`, `data_scopes`, `fetch_type`, `validity`, `issued_at`.
- **effective_data_scopes** — the intersection of requested scopes and policy-permitted scopes returned in a permit decision; the registry must release only these fields.
- **receipt_id** — identifier of a signed Consent Receipt document (Kantara/ISO 27560 JSON-LD).
- **jti** — JWT ID claim used as a replay guard on consent objects.

## Cross-references

- Consent Management module (CM)
- Partner Management (PM) — holds partner public keys used to verify JWS signatures
- Registry — primary caller of this API as a PEP
- Istio mTLS — transport security layer between Registry and CM
- Consent Receipt (Kantara / ISO 27560 data model)
- Verification & enforcement design document (`consent-management/design/verification-and-enforcement.md`)
- API conventions / shared reason codes (`consent-management/api/README.md`)

## Notes for synthesis

- The deliberate absence of Keycloak on this path is architecturally significant — it means the CM PDP can be called without the overhead of token exchange, trading off centralised auth for cryptographic proof embedded in the consent object itself. This design decision is worth surfacing on any entity page for the CM.
- The HTTP 200 for both permit and deny is a noteworthy API convention that diverges from typical REST practice; PEP implementers must check `decision`, not HTTP status, to gate data release.
- The OCSP-like status endpoint implies that enforcement points are expected to cache decisions and re-check periodically rather than calling `/validate` on every data access — a performance/consistency trade-off worth capturing in a flow or entity page.
- The source references `../design/verification-and-enforcement.md` and `../design/data-model.md#consent-receipt-kantara-iso-27560` — those pages should be ingested to complete the CM picture.
