---
title: SPAR Privacy & Security
type: source
slug: source-gitbook-spar-features-privacy-and-security
sources:
  - gitbook/spar/features/privacy-and-security.md
related: []
tags:
  - spar
  - security
  - authentication
  - authorization
  - jwt
  - partner-management
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: f27851be932f51180c6812e20b0c1250dc246889b9b7c3921961b6d3c4800077
source_urls:
  - https://docs.openg2p.org/products/spar/features/privacy-and-security
---
## Origin

GitBook page at `gitbook/spar/features/privacy-and-security.md`, part of the SPAR features documentation.

## Summary

SPAR serves two client categories — beneficiaries via the Beneficiary Portal API and partner systems (banks, clearing houses, PBMS/MIS) via the Mapper Partner API — with the Beneficiary Portal API itself treated as a partner when calling the mapper. Transport security is handled by HTTPS/TLS with PKI for all paths. Beneficiary authentication uses OIDC/OAuth2.0 against a National ID login provider, while partner authentication uses detached JWS signatures verified against RS256 public keys fetched from the Partner Manager (PM) service. Signature logic is not implemented in SPAR itself but delegated to `openg2p-fastapi-common`'s `CryptoHelper` interface, specifically the `PyJWTCryptoHelper` + `PartnerMgmtKeyStore` backend; SPAR only verifies inbound signatures and never signs outbound calls. Partners are onboarded in Partner Manager, not in SPAR, and SPAR's integration with PM is read-only (`GET /keys/…`). The MOSIP Key Manager backend used in SPAR 1.0.0 is a legacy path retained for backward compatibility but not used in current deployments.

## Key claims

- SPAR has two API surfaces: `openg2p-spar-bene-portal-api` (for beneficiaries) and `openg2p-spar-mapper-partner-api` (for partner systems).
- The Beneficiary Portal API behaves as a partner system when it calls the mapper APIs internally.
- Transport security uses HTTPS with PKI for both client categories.
- Beneficiary authentication is OIDC/OAuth2.0 via a National ID login provider; the `auth` and `oauth` path groups in `bene-portal-api` handle this.
- Partner authentication uses a detached JWS (`header..signature`) sent in the `Signature` HTTP header; the JSON business payload is the request body.
- SPAR verifies partner signatures by fetching the partner's public key from Partner Manager via `GET {partner_mgmt_api_url}/keys/PARTNER_<sender_app_mnemonic>`, matched by `kid`; keys are short-cached with refresh-on-unknown-kid, negative caching, and serve-stale behaviour.
- Only RS256 is accepted; `none` and all HMAC (`HS*`) algorithms are always rejected.
- Signature verification is controlled by the `SPAR_MAPPER_PARTNER_API_JWT_AUTH_ENABLED` flag (enabled by default in trial deployments).
- Partner onboarding happens in Partner Manager, not in SPAR; SPAR holds no admin token and registers no key of its own.
- The G2P Bridge chart includes a `pm-seed` Job that registers the Bridge as `PARTNER_G2P_BRIDGE` in PM, enabling out-of-the-box verified Bridge→SPAR resolve calls.
- The signature implementation lives in `openg2p-fastapi-common` behind the `CryptoHelper` interface, not in SPAR.
- SPAR 1.0.0 used MOSIP Key Manager (`keymanager` backend) for signature validation; this is now legacy and not used in current deployments.

## Terminology introduced

- **detached JWS** — a JSON Web Signature format where the payload is omitted from the compact serialisation (`header..signature`); SPAR rebuilds the signing input from the HTTP request body for verification.
- **`PyJWTCryptoHelper`** — the concrete `CryptoHelper` implementation used by SPAR and G2P Bridge, backed by `PartnerMgmtKeyStore`.
- **`PartnerMgmtKeyStore`** — the key store abstraction that fetches partner public keys from Partner Manager.
- **`SPAR_MAPPER_PARTNER_API_JWT_AUTH_ENABLED`** — feature flag controlling whether partner JWS verification is enforced.
- **`pm-seed` Job** — a Kubernetes Job in the G2P Bridge helm chart that onboards the Bridge as a named partner in Partner Manager.
- **`CryptoHelper`** — interface in `openg2p-fastapi-common` behind which all signature logic lives.

## Cross-references

- Beneficiary Portal (openg2p-spar-bene-portal-api)
- SPAR Mapper Partner API (openg2p-spar-mapper-partner-api)
- Partner Manager (PM) service
- `openg2p-fastapi-common` (platform library)
- G2P Bridge (signs outbound resolve requests as `PARTNER_G2P_BRIDGE`)
- PyJWTCryptoHelper (design document in platform/platform-services/privacy-and-security)
- MOSIP Key Manager (legacy backend, 1.0.0 only)

## Notes for synthesis

- The verify-only pattern (SPAR never signs) is a deliberate boundary: signing responsibility sits with callers. Entity synthesis for SPAR should reflect that SPAR has no private key material.
- The caching strategy (soft TTL, refresh-on-unknown-kid, negative cache, serve-stale) is documented by reference to the G2P Bridge partner APIs page rather than restated here — synthesis should avoid duplicating it.
- The `keymanager` backend still exists in `openg2p-fastapi-common` for backward compatibility; an entity page for the commons library should note this as a retained-but-inactive code path.
- The flag `SPAR_MAPPER_PARTNER_API_JWT_AUTH_ENABLED` implies JWS verification can be disabled; this is worth noting in any security posture or deployment guide.
