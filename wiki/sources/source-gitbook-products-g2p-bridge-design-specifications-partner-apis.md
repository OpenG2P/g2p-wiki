---
title: G2P Bridge Partner APIs Design Specification
type: source
slug: source-gitbook-products-g2p-bridge-design-specifications-partner-apis
sources:
  - gitbook/products/g2p-bridge/design-specifications/partner-apis.md
related:
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-spar
tags:
  - g2p-bridge
  - partner-api
  - disbursement
  - jwt
  - authentication
  - mt940
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: cbd14130905bb9c911f9d8b164f9d79a2f1c0a55c31edb9d33a60daaf59411e0
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/g2p-bridge/design-specifications/partner-apis
---
## Origin

GitBook page at `gitbook/products/g2p-bridge/design-specifications/partner-apis.md`, part of the OpenG2P G2P Bridge product documentation.

## Summary

The `openg2p-g2p-bridge-partner-api` module exposes nine POST endpoints across five controller groups — disbursements, disbursement envelopes, disbursement status, envelope status, and account statements — through which partner systems (PSPs, banks) submit and track G2P payment operations. All endpoints except `POST /upload_mt940` require a detached JWS signature in the `Signature` HTTP header; the signature is verified against the partner's RS256 public key fetched at runtime from the Partner Manager (PM) service, with the Bridge itself registered in PM as `PARTNER_G2P_BRIDGE`. Crypto logic lives entirely in `openg2p-fastapi-common` (`PyJWTCryptoHelper` + `PartnerMgmtKeyStore`); the Bridge contributes only a one-line initialisation call. All endpoints return HTTP 200 regardless of outcome — success or failure is signalled in the response body's `status` field, supporting partial-failure reporting for batch operations.

## Key claims

- The Partner API module lives at `openg2p-g2p-bridge/openg2p-g2p-bridge-partner-api`.
- JWT signature validation is enforced via `JWTSignatureValidator` from `openg2p_fastapi_partner_auth`; the Helm chart enables it by default (`signature_validation_enabled`).
- Signature verification is delegated to `PyJWTCryptoHelper` + `PartnerMgmtKeyStore` in `openg2p-fastapi-common` — no crypto or key storage exists in the Bridge itself.
- The signature mechanism uses a **detached JWS** (`header..signature`) in the `Signature` request header; the business payload is the request body; the signed content is `base64url(header) + "." + base64url(canonical_json(body))`; only RS256 is accepted.
- At runtime the Bridge resolves the partner's public key by calling PM's read surface: `GET {partner_mgmt_api_url}/keys/PARTNER_<upper-cased sender_app_mnemonic>` (unauthenticated, in-cluster).
- PM replaced two prior key-storage approaches: MOSIP Keymanager (used in 1.0.0) and a short-lived local `partner_keys` table in an early `develop` build.
- The Bridge self-registers its own public key in PM (`PARTNER_G2P_BRIDGE`) via a Helm chart Job (`pm-register`) that runs once per install/upgrade; SPAR verifies the Bridge's signed calls using this same PM registration.
- Key caching in `PartnerMgmtKeyStore`: soft TTL of 300 s (`partner_key_cache_ttl_seconds`), background refresh, refresh-on-unknown-kid for zero-downtime key rotation, negative cache for 404s, and serve-stale on PM outage.
- PM has two API surfaces: a public read API (no auth, in-cluster) for key fetches and an admin staff-portal API (Keycloak staff-realm token with `partner_manager` role) for partner onboarding.
- The `pm-register` chart Job onboards the Bridge using a two-step request → approve flow (idempotent); it also onboards test partners (`PARTNER_TEST_SANITY`, `PARTNER_TRAINING`) when `testPartnerEnabled` is set.
- There are nine endpoints in five controller groups: Disbursement (create, cancel), DisbursementEnvelope (create, cancel, amend), DisbursementStatus (get status, get batch control), DisbursementEnvelopeStatus (get envelope status), AccountStatement (upload MT940).
- `POST /upload_mt940` accepts multipart/form-data and does **not** require JWT signature validation.
- MT940 is a SWIFT-standardised bank statement format; the uploaded file is parsed, stored, and assigned a unique account statement ID.
- All endpoints return HTTP 200 always; callers must inspect the response body `status` field to determine success vs failure.
- Partial-failure semantics: `DisbursementException` returns successfully processed payloads alongside error details so callers can identify which individual disbursements failed.
- A disbursement envelope is a container grouping multiple disbursements; cancelling an envelope cancels all enclosed disbursements.
- All controllers extend `BaseController` from `openg2p_fastapi_common.controller`.

## Terminology introduced

- **Disbursement envelope** — a named container grouping one or more individual disbursements, supporting bulk lifecycle operations (create, cancel, amend).
- **MT940** — SWIFT standardised bank statement format accepted by the `upload_mt940` endpoint.
- **Detached JWS** — a JSON Web Signature where the payload is transported separately (in the request body) and only the header and signature are in the `Signature` HTTP header.
- **`sender_app_mnemonic`** — field in the G2PConnect request envelope that identifies the calling partner; uppercased and prefixed with `PARTNER_` to form the PM partner ID.
- **`PARTNER_G2P_BRIDGE`** — the Bridge's own partner identity in PM, used when the Bridge signs outbound calls to SPAR.
- **`pm-register` Job** — Helm chart Job that self-registers the Bridge's public key in PM and optionally onboards test partners; runs once per install/upgrade.
- **`PartnerMgmtKeyStore`** — `openg2p-fastapi-common` component that caches and fetches partner public keys from PM.
- **`PyJWTCryptoHelper`** — `openg2p-fastapi-common` implementation of the `CryptoHelper` interface using PyJWT for RS256 verification.
- **Batch control** — aggregate-level information (totals, counts, status) for a disbursement batch, retrievable via `get_disbursement_batch_control`.

## Cross-references

- G2P Bridge core module (`openg2p-g2p-bridge`)
- Partner Manager (PM) service — shared registry for partner public keys
- SPAR — verifies the Bridge's signed calls using `PARTNER_G2P_BRIDGE` registered in PM
- `openg2p-fastapi-common` — provides `PyJWTCryptoHelper`, `PartnerMgmtKeyStore`, `BaseController`, `CryptoHelper` interface
- `openg2p_fastapi_partner_auth` — provides `JWTSignatureValidator`
- Keycloak — issues staff-realm tokens for PM admin operations (client-credentials grant)
- MOSIP Keymanager — prior key storage mechanism superseded by PM (mentioned as historical context)
- Partner signing key deployment guide (`g2p-bridge/deployment/partner-signing-key.md`)
- Partner onboarding deployment guide (`g2p-bridge/deployment/onboarding-partners.md`)
- PyJWTCryptoHelper platform service page (`platform/platform-services/privacy-and-security/pyjwtcryptohelper.md`)

## Notes for synthesis

- The consistent HTTP-200-for-all-outcomes pattern (including errors) is a deliberate Bridge-wide convention, not a bug; entity pages and integration guides should flag this explicitly so consuming systems are not surprised.
- The `pm-register` Job's idempotency logic (check → onboard if absent → approve → verify) is worth capturing in the G2P Bridge entity page's deployment section.
- The caching strategy in `PartnerMgmtKeyStore` (serve-stale on PM outage, refresh-on-unknown-kid) has resilience and key-rotation implications that belong in the Bridge entity's rationale or dependency section.
- The historical lineage (Keymanager → local `partner_keys` table → PM) is a useful design-decision artefact for the Bridge entity's Rationale section.
- The dual role of the Bridge (verifier of inbound partners AND registered partner of SPAR, both through one PM) is a non-obvious cross-layer relationship that should be captured in a comparison or flow page rather than buried in the entity page.
- Source does not specify the data model for envelopes vs individual disbursements beyond lifecycle operations — the entity synthesis pass should look at migration files for schema detail.
