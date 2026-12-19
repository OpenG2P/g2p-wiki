---
title: Verification — How a Printed Credential Is Checked
type: source
slug: source-gitbook-platform-platform-services-vc-issuance-verification
sources:
  - gitbook/platform/platform-services/vc-issuance/verification.md
related: []
tags:
  - vc-issuance
  - verification
  - inji
  - certify
  - agent-portal
  - claim-169
  - cwt
  - qr-code
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 0ee706005c4fa5be093d7e5276693f5e4c8bbb317b6e273c2844b7fd8fa8c9ad
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/verification
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/verification.md`, part of the OpenG2P platform documentation for VC issuance.

## Summary

This source documents how a printed credential's QR code is verified in the Agent Portal. The credential carries a claim-169 QR (Base45-encoded, zlib-compressed, CBOR/COSE_Sign1/CWT, signed with ES256) and verification resolves the issuer's ES256 public key from Certify's JWKS endpoint (`/.well-known/jwks.json`) — not the DID document, which only contains the Ed25519 key. The Agent Portal reads the QR in-browser using PixelPass, so the credential image is never transmitted; only the hex-encoded CWT travels to the server. OpenG2P runs only `verify-service` (in stateless/HSQLDB mode, without PostgreSQL or the stock `verify-ui`), and the verify chart is deliberately separate from the certify chart because they sit on opposite sides of a trust boundary: certify is issuer-side, verify is verifier-side. Known gaps include no revocation support and no trusted-issuer allow-list.

## Key claims

- The printed credential QR is a claim-169 payload: Base45 → zlib → hex CWT → tag 61 (CWT) → tag 18 (COSE_Sign1), verified with the issuer's ES256 key.
- The trust anchor for paper credentials is `/.well-known/jwks.json` on Certify, not the DID document; the DID only exposes the Ed25519 key used for JSON-LD proof, not the ES256 key used for the QR.
- The JWKS path only exists because the Certify Helm chart adds a VirtualService rewrite; without it the path is a 404 and QR verification fails entirely.
- The credential image is decoded entirely in the browser (pdf.js + JS QR reader + MOSIP PixelPass); only the hex CWT is sent to the Agent Portal API, so the image is never buffered server-side or stored.
- Request path: browser → `POST /vc-verification/verify_vc` on Agent Portal API → `POST /v1/verify/vc-verification` on verify-service (in-cluster).
- `verify-service` accepts CWT payloads via `Content-Type: application/vc+cwt`; posting the raw Base45 QR text returns `ERR_INVALID_HEX`.
- A `SUCCESS` verdict does not cover revocation (no status list), anything outside the QR payload, or issuer allow-listing.
- The claim-169 QR expires 180 days after issue (set by Certify); the full JSON-LD credential is valid two years (`P730D`) by default.
- `verify-service` runs in `local` profile (HSQLDB) when `stateless: true` — the PostgreSQL-backed profile exists for OpenID4VP presentation flows which are not used here.
- `verify-service` returns only `{"verificationStatus": "SUCCESS"}` with no payload; the Agent Portal API decodes the CWT itself for display, and content is shown only after a `SUCCESS`.
- Permissions are gated by `register:verify_credential`, independent from `register:issue_credential`; both are Keycloak client roles on `agent-portal`.
- Every verification call is recorded through OpenG2P Audit Manager with agent identity, IP, session, endpoint, verdict, and Farmer ID; the credential payload itself is not stored; the verdict is recorded as the event `outcome`, not HTTP status.
- `openg2p-inji-verify` is a separate Helm chart from `openg2p-inji-certify` because verify is verifier-side and may be deployed by a different organisation in a different cluster.
- `keycloak-init` does not reconcile roles onto existing clients; in environments predating this feature, `register:verify_credential` must be added manually or the Verify card will not render.

## Terminology introduced

- **claim-169 QR** — the QR code format used on printed credentials: CBOR → COSE_Sign1 → CWT, zlib-compressed, Base45-encoded, signed with ES256.
- **COSE_Sign1** — CBOR Object Signing and Encryption single-signature structure (tag 18) used inside the CWT.
- **CWT** — CBOR Web Token (tag 61), the signed payload format carried in the QR.
- **PixelPass** — MOSIP library that unwraps Base45 → zlib → hex; used both in the browser and as a `pixelpass-jar` dependency inside `verify-service`.
- **verify-service** — the Inji Verify backend service that performs the actual signature verification; dispatches on `Content-Type`.
- **stateless mode** — `verify-service` profile (`local`) that uses an in-memory HSQLDB instead of PostgreSQL; sufficient for QR verification because `/vc-verification` is stateless; would not survive a restart for OpenID4VP flows.
- **ERR_INVALID_HEX** — error returned by `verify-service` when given Base45 text instead of hex-encoded CWT.
- **G2P-VC-400** — Agent Portal API error code for a non-hex payload, raised before the call to `verify-service`.
- **`register:verify_credential`** — Keycloak client role on `agent-portal` that gates access to the verification screen, independently of `register:issue_credential`.

## Cross-references

- Inji Certify (OpenG2P VC issuance service, issuer-side counterpart)
- Inji Verify / verify-service (MOSIP's verification backend)
- Agent Portal (OpenG2P field-agent web application hosting the Verify VC screen)
- OpenG2P Audit Manager (audit event recording)
- Keycloak / keycloak-init (role and realm management)
- MOSIP PixelPass (QR decode library)
- Phase 1 — Paper Credential (defines exact claim-169 fields in the QR payload)
- Deployment page for VC issuance (commons-services subchart relationships)
- Wallet Handover page (depends on Certify's well-known routes)

## Notes for synthesis

- The distinction between JWKS and DID as trust anchors for different key types (ES256 vs Ed25519) is architecturally significant and may not be obvious to entity page authors — worth surfacing explicitly in any entity page covering Certify or VC verification.
- The `stateless: true` default means OpenID4VP flows are silently broken unless explicitly re-enabled with a database; this is a potential operational footgun worth flagging in an entity or deployment page.
- The VirtualService rewrite for `/.well-known/jwks.json` being a hard dependency for paper credential verification is a non-obvious deployment constraint that belongs in any entity page covering Certify's deployment shape.
- The `keycloak-init` reconciliation gap (roles not added to pre-existing clients) is a known operational issue that may affect upgrade paths; worth tracking if not already in the research queue.
- The source states explicitly that web-based verification is "implemented and working" — a confidence anchor for synthesis passes covering the current state of VC issuance.
- Open items noted by the source itself: no trusted-issuer allow-list, no revocation support, stale examples in `examples/` directory.
