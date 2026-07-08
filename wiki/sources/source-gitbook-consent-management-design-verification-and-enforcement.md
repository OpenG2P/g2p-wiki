---
title: 'Consent Management Design: Verification & Enforcement'
type: source
slug: source-gitbook-consent-management-design-verification-and-enforcement
sources:
  - gitbook/consent-management/design/verification-and-enforcement.md
related:
  - concept-consent-management
  - entity-partner-management
tags:
  - consent-management
  - verification
  - enforcement
  - pdp
  - pep
  - policy
  - jws
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 0ce40d27f6282b56174ab39103a3913932f143b77b878f3555382e5f43ed9bae
source_urls:
  - >-
    https://docs.openg2p.org/latest/consent-management/design/verification-and-enforcement
---
## Origin

GitBook page at `gitbook/consent-management/design/verification-and-enforcement.md`, part of the Consent Management design section.

## Summary

This document describes the primary consent enforcement flow: a partner embeds a partner-signed JWS consent object in a registry API call, the registry (acting as PEP) forwards it to the Consent Manager's `/validate` endpoint, and the CM (acting as PDP) runs a 10-step validation pipeline before returning a permit-or-deny decision with the effective field set. The registry then projects the response record down to only those fields. The `/validate` endpoint on the partner API requires no Keycloak token — trust rests on the partner-signed JWS verified against keys retrieved from Partner Management, with the registry-to-CM hop secured via Istio mTLS. Every evaluation (permit or deny) produces an immutable DecisionLog entry; permits additionally produce a ConsentArtefact and a signed ConsentReceipt anchored to the CM's published JWKS.

## Key claims

- The registry acts as a Policy Enforcement Point (PEP): it extracts the embedded consent object, calls the CM, and releases only the fields the CM returns — it performs no consent interpretation.
- The Consent Manager acts as a Policy Decision Point (PDP): it verifies the JWS, evaluates policy, and returns the effective set of data scopes.
- `POST /consent/v1/validate` lives on the partner API and requires no Keycloak token; the partner-signed JWS plus a `jti` replay guard carry the trust.
- Validation is a strict 10-step ordered pipeline: schema check → partner binding/key fetch from PM → alg-confusion guard + signature verify → audience/data-controller match → subject id type check → purpose check → scope intersection → validity window → revocation check → replay guard.
- A Partner Management `404` (unknown/disabled partner or no active key for the `kid`) is a fail-closed reject with reason code `unknown_partner`.
- Effective scope is the intersection of `requested_scopes`, `data_scopes` (from the consent object), and `allowed_data_scopes` (from policy) — policy is a ceiling and can never widen scope.
- The registry's enforcement contract is intentionally minimal: call `/validate`, deny if `decision != "permit"`, otherwise project the record to `effective_data_scopes` and echo `receipt_id`.
- On every evaluation the CM writes an immutable `DecisionLog`; on a permit it also records a `ConsentArtefact` (`source = embedded`) and signs a `ConsentReceipt` with its own `.p12` key, self-verifiable via the CM's published JWKS.
- Re-validating the same JWS object (same `jti`) within its validity window is idempotent — returns the same `consent_id` / `receipt_id` rather than minting duplicates.
- Partner keys fetched from PM are cached per pod with soft/hard/negative TTLs; an unknown `kid` triggers a cache refresh before failing.

## Terminology introduced

- **PEP (Policy Enforcement Point)** — the registry; enforces the CM's decision by field projection; holds no consent logic.
- **PDP (Policy Decision Point)** — the Consent Manager; evaluates policy and returns the permit/deny decision with effective fields.
- **Consent JWS** — a compact JWS (RFC 7515) embedding consent claims, signed by the partner using a key registered in Partner Management.
- **effective_data_scopes** — the field set the CM returns after intersecting requested scopes, consented scopes, and policy-allowed scopes.
- **DecisionLog** — immutable per-evaluation audit record written by the CM on every permit or deny.
- **ConsentArtefact** — record of the verified consent claims stored by the CM on a permit (`source = embedded`).
- **ConsentReceipt** — CM-signed receipt (using its `.p12` key) returned to the partner on a permit; independently verifiable via the CM's published JWKS.
- **jti (JWT ID)** — per-consent-object unique identifier used as a replay guard; re-submission of the same `jti` within its validity returns the same receipt rather than creating a duplicate.
- **alg-confusion guard** — check at step 3 that the JWS `alg` header is in the policy-allowed signing algorithms and matches the PM key type before verifying the signature.
- **reason_code** — machine-readable denial code returned in deny decisions (e.g., `malformed_object`, `unknown_partner`, `signature_invalid`, `scope_exceeds_policy`, `revoked`, `replay`).

## Cross-references

- Partner Management — provides the public key (PEM) for each partner's `partner_mgmt_id` + `kid`; a 404 fails closed.
- Consent lifecycle — governs revocation store checked at step 9; enforcement points caching decisions must respect the status endpoint.
- Partner Management Integration design page — further detail on key fetch, caching TTLs, and the alg-confusion guard.
- Registry — the data store acting as PEP in this flow.
- Keycloak — explicitly NOT used for the `/validate` endpoint trust chain (trust rests on the JWS signature instead).
- Istio mTLS — secures the registry-to-CM transport hop.

## Notes for synthesis

- The deliberate design decision to make the registry a "dumb enforcement point" (no consent logic, only field projection) is stated explicitly and is architecturally significant — worth carrying into entity/concept pages.
- The 10-step pipeline with fail-closed PM lookup is a security-critical flow; synthesis should characterise it but not reproduce the full table — point at this source for the authoritative step list.
- The idempotency guarantee on `jti` re-submission is a non-obvious behavioural contract that operators need to know.
- The receipt signing uses the CM's own `.p12` key with verification via published JWKS — this introduces a CM-level key management concern not fully documented here; worth flagging as a gap.
- The source states the `/validate` endpoint is on the "partner API" but requires no Keycloak token — this is an unusual trust model that may surprise integrators and should be highlighted in any entity page covering the CM's API surface.
