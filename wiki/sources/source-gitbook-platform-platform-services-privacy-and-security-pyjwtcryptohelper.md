---
title: >-
  PyJWTCryptoHelper: Local JWS Signing and Verification in
  openg2p-fastapi-common
type: source
slug: >-
  source-gitbook-platform-platform-services-privacy-and-security-pyjwtcryptohelper
sources:
  - gitbook/platform/platform-services/privacy-and-security/pyjwtcryptohelper.md
related:
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-spar
tags:
  - cryptography
  - jwt
  - jws
  - partner-auth
  - security
  - fastapi-common
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 476cf518a849303ec4dcbf1a17fbdab6a18471aa2b276797f4342b0c3d5f131b
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/privacy-and-security/pyjwtcryptohelper
---
## Origin

GitBook page at `gitbook/platform/platform-services/privacy-and-security/pyjwtcryptohelper.md`, documenting the local (Keymanager-free) JWS signing and verification backend introduced into `openg2p-fastapi-common`.

## Summary

`openg2p-fastapi-common` exposes a `CryptoHelper` abstract interface that all partner-facing APIs use for JWT/JWS sign and verify operations; products never implement crypto directly. Two backends exist behind that interface: `KeymanagerCryptoHelper` (delegates to a remote Key Manager microservice) and the new `PyJWTCryptoHelper` (performs sign/verify in-process using PyJWT and the `cryptography` library, with no Key Manager or Keycloak dependency). The wire protocol is a detached JWS in the `Signature` HTTP header — the partner signs the canonical JSON of the request body, sends only `header..signature`, and the server reconstructs the full JWS for verification. Only RS256 is permitted; HMAC and `none` are unconditionally rejected. Partner public certs are stored in a DB-backed `partner_keys` table (seeded at migrate-time); the service's own private key is loaded from a PKCS#12 (`.p12`) keystore mounted from a Kubernetes Secret.

## Key claims

- `CryptoHelper` is the single abstract interface for all partner-signature operations; `openg2p_fastapi_partner_auth` uses only this interface and has no knowledge of the active backend.
- The active backend is selected at startup by `build_crypto_helper()` reading the `crypto_backend` config value (`"keymanager"` or `"local"`).
- The detached JWS protocol is identical for both backends — the partner signature travels in the `Signature` HTTP header; the business payload is the request body only, never duplicated in the token.
- Canonical JSON is computed with `orjson.dumps(payload, option=orjson.OPT_SORT_KEYS)` (compact, UTF-8, sorted keys) so both sides produce byte-identical bytes.
- RS256 is the only permitted algorithm; the allowed set is pinned server-side and the token header's own `alg` claim is never trusted to select behaviour, blocking algorithm-confusion attacks.
- Partner public certs live in the `partner_keys` DB table (`reference_id` derived from `sender_app_mnemonic` as `PARTNER_<MNEMONIC>`), with short-TTL caching to avoid per-request DB hits; multiple active rows per partner enable overlap-based rotation.
- The service private key is loaded from a `.p12` keystore at startup; a verify-only service configures no `.p12`.
- Partner cert onboarding is seed-based at migrate-time via `seed_partner_certs()`; a runtime admin API for cert registration and revocation is a planned follow-up (noted as TODO).
- `verify_jwt` always returns `False` on any failure (never raises); `create_jwt_token` is allowed to raise if the private key cannot be loaded.
- No CA-chain or trusted-root check is performed; self-signed partner certs are acceptable.
- An earlier draft proposed reading keys directly from Kubernetes Secrets; the shipped implementation uses the DB-backed `partner_keys` table and a `.p12` keystore instead.

## Terminology introduced

- **`CryptoHelper`** — abstract interface in `openg2p-fastapi-common` for JWS sign/verify operations; all products depend on this, not on a specific backend.
- **`PyJWTCryptoHelper`** — local backend implementing `CryptoHelper` using PyJWT and the `cryptography` library; no remote Key Manager required.
- **`KeymanagerCryptoHelper`** — remote backend that delegates sign/verify to the Key Manager microservice over HTTP.
- **`build_crypto_helper()`** — factory function that instantiates the correct backend based on `crypto_backend` config; supports named instances for outbound signing.
- **Detached JWS** — JWS format where the payload segment is empty (`header..signature`) because the payload (HTTP request body) is transmitted separately.
- **`PartnerKeyStore`** — DB-backed, TTL-cached component that resolves active public certs for a given partner reference ID.
- **`seed_partner_certs()`** — idempotent function that populates the `partner_keys` table from `crypto_partner_certs` config at migrate-time.
- **`partner_keys` table** — DB table (`PartnerKey` model) storing partner public certs, keyed by `reference_id`, with status (`active`/`revoked`) and validity window.
- **`crypto_backend`** — config key selecting the active `CryptoHelper` implementation (`"keymanager"` or `"local"`).
- **`signature_validation_enabled`** — per-product gate that controls whether signature verification is enforced (useful for demo environments).

## Cross-references

- `openg2p-fastapi-common` — the library where `CryptoHelper`, `PyJWTCryptoHelper`, `PartnerKeyStore`, and related models live.
- `openg2p_fastapi_partner_auth` — the FastAPI auth layer (`JWTValidationHelper`, `JWTSignatureValidator`) that consumes `CryptoHelper`.
- Key Manager microservice — the remote service used by `KeymanagerCryptoHelper`; bypassed when the local backend is active.
- G2P Bridge — named as a product that adopts the new backend by switching its `Initializer` to call `build_crypto_helper()`.
- SPAR — named alongside G2P Bridge as a product that uses the `CryptoHelper` interface.
- Keycloak — noted only as something the local backend does not require (no Keycloak token needed for local signing).
- Kubernetes Secrets / Rancher — deployment mechanism for mounting the `.p12` keystore and supplying `crypto_partner_certs` seed values via Helm chart.

## Notes for synthesis

- The document explicitly records a design reversal: an earlier draft used Kubernetes Secrets directly for key storage; the shipped implementation uses a DB table for partner certs and a `.p12` for the service private key. Entity pages covering `openg2p-fastapi-common` or partner auth should reflect the shipped design, not the earlier draft.
- The runtime admin API for cert registration/revocation is explicitly flagged as a TODO; any entity page covering partner onboarding should note this gap.
- The `crypto_backend` config defaults to `"keymanager"`, meaning existing deployments are unaffected unless they explicitly opt in to `"local"`.
- The source does not describe how the `partner_keys` table is migrated or how the DB schema is versioned — worth noting as a gap if a detailed entity page is written for `openg2p-fastapi-common`.
