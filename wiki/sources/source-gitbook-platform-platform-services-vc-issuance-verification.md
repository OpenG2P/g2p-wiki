---
title: Verification — how a printed credential is checked
type: source
slug: source-gitbook-platform-platform-services-vc-issuance-verification
sources:
  - gitbook/platform/platform-services/vc-issuance/verification.md
related: []
tags:
  - vc-issuance
  - verification
  - inji-verify
  - agent-portal
  - certify
  - qr-code
  - cwt
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: c4a9366717da473db6db0896ee9c365f8f7478196da733ab487c259debe2f504
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/verification
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/verification.md`, describing the Agent Portal's VC verification screen, the cryptographic trust anchor it uses, and the deployment rationale for running only `verify-service` from the Inji Verify stack.

## Summary

Printed credentials carry a claim-169 QR encoding a CBOR/COSE_Sign1/CWT payload signed with the issuer's ES256 key; verification means decoding Base45 → zlib → hex CWT and checking the ES256 signature against the issuer's JWKS endpoint (`/.well-known/jwks.json`). The Agent Portal exposes a Verify VC screen where an agent uploads a PDF or photo; the QR is decoded entirely in the browser via PixelPass so the image never leaves the device — only the hex CWT travels to the backend. The backend calls `verify-service` in-cluster, which returns a simple `{"verificationStatus": "SUCCESS"}` verdict; the Agent Portal API separately decodes the CWT to display claim contents to the agent. OpenG2P deliberately deploys only `verify-service` (stateless, no PostgreSQL, no `verify-ui`), not the full Inji Verify sandbox topology, and keeps it as a separate Helm chart from Certify because they sit on opposite sides of a trust boundary. Known open gaps are: no credential revocation, no trusted-issuer allow-list, and outdated examples.

## Key claims

- The printed QR is claim-169 encoded: CBOR → COSE_Sign1 → CWT, zlib-compressed, Base45-encoded, signed with ES256.
- Verification resolves the ES256 public key from `https://<certify-host>/.well-known/jwks.json`, not from the DID document — the DID document contains only the Ed25519 key used for the JSON-LD proof.
- The JWKS path exists only because Certify's VirtualService rewrites `/v1/certify/.well-known/jwks.json` to the standard well-known path; without that rewrite the URL is a 404 and QR verification cannot work.
- The QR is read in the browser (pdf.js + JS QR reader + PixelPass); only the resulting hex CWT is POSTed to the Agent Portal API, so the credential image is never transmitted or stored server-side.
- `verify-service` is called in-cluster via `POST /v1/verify/vc-verification` with `Content-Type: application/vc+cwt`; the agent-facing API never exposes `verify-service` directly.
- A `SUCCESS` verdict proves the ES256 signature is authentic against the issuer's published key; it does not prove revocation status, cover fields outside the QR payload, or enforce an issuer allow-list.
- `verify-service` runs in `local` (HSQLDB, stateless) profile by default; the PostgreSQL profile is only needed for OpenID4VP presentation flows, which are not used.
- `openg2p-inji-verify` is a separate Helm chart from `openg2p-inji-certify` because Certify is issuer-side (one per environment, not public) while verify-service is verifier-side (potentially a different organisation).
- Verification events are recorded in the OpenG2P Audit Manager with agent, IP, session, verdict, and Farmer ID; the credential payload itself is not stored.
- The `register:verify_credential` Keycloak role is separate from `register:issue_credential`; it must be added manually to existing clients predating the feature, as `keycloak-init` does not reconcile roles onto existing clients.
- Revocation is absent: credentials are valid until expiry (180 days by default) with no status list.

## Terminology introduced

- **claim-169 QR** — the QR encoding format used for printed credentials: CBOR/COSE_Sign1/CWT, zlib-compressed, Base45-encoded, ES256-signed.
- **PixelPass** — MOSIP JS/Java library that unwraps the Base45 → zlib → hex decode chain; used both in the browser (React) and as a JAR dependency of `verify-service`.
- **verify-service** — the MOSIP/Inji service that performs the actual cryptographic verification of a hex-encoded CWT against the issuer's JWKS.
- **`stateless: true`** — Helm chart value that switches `verify-service` to the bundled in-memory HSQLDB profile, eliminating the PostgreSQL dependency for deployments that only use `/vc-verification`.
- **`G2P-VC-400`** — Agent Portal API error code returned when the submitted payload is not valid hex before the call to `verify-service` is made.
- **`ERR_INVALID_HEX`** — error returned by `verify-service` when given raw Base45 QR text instead of a hex-encoded CWT.

## Cross-references

- Inji Certify — the issuer service that publishes the JWKS and creates the VirtualService rewrite for `/.well-known/jwks.json`.
- Agent Portal — the frontend that hosts the Verify VC card and performs in-browser QR decoding.
- Inji Verify (`verify-service`) — the MOSIP verification service deployed stateless in-cluster.
- OpenG2P Audit Manager — records every verification event including verdict and Farmer ID.
- Keycloak — governs `register:verify_credential` and `register:issue_credential` roles on the `agent-portal` client.
- Phase 1 — Paper Credential page — defines exactly which fields the claim-169 payload carries.
- Deployment page — describes how `openg2p-inji-verify` and `openg2p-inji-certify` install as sibling subcharts of commons-services.

## Notes for synthesis

- The distinction between the JWKS trust anchor (ES256, for QR verification) and the DID document (Ed25519, for JSON-LD proof) is a non-obvious correctness requirement; entity pages for Certify and verify-service should surface it explicitly.
- The VirtualService rewrite is a deployment prerequisite for verification to function; this is an operational constraint worth capturing in any deployment entity or playbook covering Certify.
- The `keycloak-init` reconciliation gap (roles not added to pre-existing clients) is a known operational footgun; worth a research-queue entry or a playbook pitfall if not already tracked.
- No revocation and no trusted-issuer allow-list are explicitly called out as open items by the source itself — these are appropriate candidates for `wiki/research-queue.md`.
- The stateless/PostgreSQL profile switch is a meaningful configuration decision for operators considering OpenID4VP flows in the future; entity or concept pages covering OpenID4VP should note the `stateless: false` + `database.*` requirement.
