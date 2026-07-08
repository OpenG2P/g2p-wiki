---
title: Integration — Consuming Partner Keys from Partner Management
type: source
slug: source-gitbook-platform-platform-services-partner-management-integration
sources:
  - gitbook/platform/platform-services/partner-management/integration.md
related:
  - entity-g2p-bridge
  - entity-partner-management
tags:
  - partner-management
  - integration
  - jws
  - crypto
  - caching
  - openg2p-fastapi-common
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 7825678ea85142f986e22a98d7e09877b21a2ce6a26665ed0a4e7745a871ee68
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/partner-management/integration
---
## Origin

GitBook page at `gitbook/platform/platform-services/partner-management/integration.md` — a handover note for OpenG2P service developers who need to verify partner signatures by consuming partner public keys from Partner Management (PM).

## Summary

This document explains how any OpenG2P service that needs to verify partner JWS signatures should consume partner public keys from Partner Management rather than storing or seeding keys locally. Services built on `openg2p-fastapi-common` need only set environment variables to wire in the `PartnerMgmtKeyStore`; services with custom key handling must call PM's unauthenticated `/keys` fetch API and implement a compliant caching policy themselves. The document defines firm caching rules (short TTL, unknown-kid refresh, fail-closed on 404, bounded hard TTL for PM outages) and emphasises that `partner_id` alignment between the calling service's lookup key and PM's onboarded value is the single most critical correctness requirement.

## Key claims

- Services built on `openg2p-fastapi-common` require only env-var config (`CRYPTO_BACKEND=partner-mgmt` + PM URL) — no code changes — to delegate partner key resolution to PM.
- The commons `PartnerMgmtKeyStore` provides soft/hard TTL, unknown-kid refresh, negative cache, and single-flight fetch out of the box.
- PM exposes three unauthenticated fetch endpoints under `{PM_PARTNER_API_URL}/keys/{partner_id}`: active keys (PEM + kid + alg), single key by kid, and JWKS.
- These fetch endpoints require no caller signature — they are accessible via internal gateway without authentication.
- PM returns `404` for both unknown and disabled partners; services must treat "no keys" as a hard rejection (fail closed).
- Cache TTL must be short (minutes) to bound the propagation delay for revoked keys or disabled partners.
- On cache miss for an unknown `kid`, services must refresh immediately (rate-limited) to pick up key rotation without waiting for TTL expiry.
- During a PM outage, services may serve last-known-good keys up to a bounded hard TTL, then fail closed; `404`s should be negatively cached briefly to prevent hammering PM.
- The commons path derives `partner_id` as `PARTNER_<MNEMONIC>` from the JWS `sender_app_mnemonic` field; partners must be onboarded in PM using exactly that value.
- Partner keys must not be shipped in a service's own Helm values or database — PM is the sole source of truth for partner keys.
- Key rotation is a PM admin operation; consuming services receive updated keys automatically via cache refresh or unknown-kid refresh, with no code or config change required.

## Terminology introduced

- **`PartnerMgmtKeyStore`** — the commons component in `openg2p-fastapi-common` that handles partner key fetch and in-process caching when `crypto_backend=partner-mgmt` is set.
- **`partner_id`** — the string identifier by which PM keys a partner; must match exactly the lookup key derived by the consuming service.
- **`PARTNER_<MNEMONIC>`** — the `partner_id` format derived by the commons partner-auth path from the JWS `sender_app_mnemonic` field.
- **unknown-kid refresh** — a cache-miss strategy: when an inbound JWS references a `kid` not in the local cache, immediately re-fetch from PM (rate-limited) rather than waiting for TTL expiry.
- **negative cache** — caching a `404` response for a short TTL to prevent repeated calls to PM for a disabled or unknown partner.
- **single-flight** — a concurrency pattern in `PartnerMgmtKeyStore` ensuring only one in-flight fetch per partner runs at a time.
- **soft TTL / hard TTL** — two-tier cache expiry: soft TTL triggers a background refresh; hard TTL is an absolute upper bound after which stale keys are no longer served.
- **`crypto_backend=partner-mgmt`** — the env-var value that switches a commons-based service from local key handling to PM-backed key resolution.

## Cross-references

- Partner Management (PM) — the service providing partner key storage and the `/keys` fetch API.
- `openg2p-fastapi-common` — the shared FastAPI library whose `PartnerMgmtKeyStore` and partner-auth path are the integration target for commons-based services.
- g2p-bridge — cited as an example of a service that uses the commons partner-auth path.
- Consent Manager — cited as an example of a service with its own key model (keyed on `audience`) that must implement caching itself.
- JWS (JSON Web Signature) — the signature format whose verification drives the need to fetch partner public keys.
- JWKS (JSON Web Key Set) — one of the three fetch response formats PM supports.

## Notes for synthesis

- The document does not describe the PM admin/staff API surface — it explicitly tells consumers to avoid those endpoints. The admin side (partner onboarding, key upload, approval flow) is a separate concern not covered here.
- The `partner-management-partner-api` internal Service DNS name is mentioned as the expected in-cluster hostname; this is an operational detail that could drift.
- Cache TTL values given in the env-var comments (300 s soft, 21600 s hard, 30 s negative, 10 s cooldown) are defaults mentioned only in comments — they are not normatively defined in this document and may differ from what the commons code ships with.
- The document refers to `../../architecture/openg2p-fastapi-common/README.md#jws-crypto` for deeper commons JWS crypto detail — that source should be ingested if not already done.
