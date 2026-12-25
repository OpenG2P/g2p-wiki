---
title: OpenG2P FastAPI Common — README
type: source
slug: source-gitbook-platform-architecture-openg2p-fastapi-common-readme
sources:
  - gitbook/platform/architecture/openg2p-fastapi-common/README.md
related: []
tags:
  - fastapi
  - framework
  - python
  - auth
  - jws
  - crypto
  - microservices
  - partner-management
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: 734b3cf779d9f4e8455823df1c44f0d052aff56cebd876f0ffb7d12e9bba220f
source_urls:
  - https://docs.openg2p.org/platform/architecture/openg2p-fastapi-common
---
## Origin

GitBook page at `gitbook/platform/architecture/openg2p-fastapi-common/README.md`, documenting the `openg2p-fastapi-common` repository published at `https://github.com/OpenG2P/openg2p-fastapi-common`.

## Summary

`openg2p-fastapi-common` is the shared FastAPI base framework on which nearly every OpenG2P Python microservice is built (g2p-bridge, consent-manager, Partner Management, registry APIs, IAM staff-portal API, and others). It publishes four installable packages covering app bootstrap, OIDC/JWT auth, shared auth schemas, and partner-request JWS signature validation. The framework standardises app lifecycle, config conventions, async data access, error envelopes, and — critically for signed inter-service traffic — a JWS crypto implementation with three selectable backends. The `partner-mgmt` backend is the recommended path for partner key resolution, fetching and caching public keys from the Partner Management service rather than seeding them locally per consumer.

## Key claims

- Nearly every OpenG2P Python microservice is built on `openg2p-fastapi-common`; the repository is the single source of shared app infrastructure.
- Four packages are published: `openg2p-fastapi-common` (core), `openg2p-fastapi-auth` (OIDC/JWT), `openg2p-fastapi-auth-models` (shared auth schemas), `openg2p-fastapi-partner-auth` (partner JWS validation dependency).
- The `Initializer` class is the app bootstrap entry point; services subclass it and register their own controllers/services.
- Three JWS crypto backends exist, selected by the `crypto_backend` setting: `keymanager` (default, remote MOSIP Keymanager), `local` (local PKCS#12 keystore + seeded `partner_keys` table), and `partner-mgmt` (recommended; fetches and caches keys from Partner Management).
- Only asymmetric algorithms are accepted (RS256 by default); `none` and all HMAC (`HS*`) algorithms are always rejected.
- For the `partner-mgmt` backend, the caching policy is: soft TTL 300 s (refresh), hard TTL 6 h (serve-stale during PM outage), negative cache 30 s, refresh cooldown 10 s per partner, single-flight on concurrent misses.
- Unknown-kid on inbound JWS triggers a rate-limited immediate key refresh, making partner key rotation near-instant without waiting for the soft TTL.
- The `reference_id` used for key lookup is derived as `PARTNER_<MNEMONIC>` from the JWS `sender_app_mnemonic`; for lookups to resolve, Partner Management must onboard the partner under a matching `partner_id`.
- Services install these packages from a git ref — `develop` by default — pinnable per service via the `FASTAPI_COMMON_REF` build-arg.
- The `openg2p-fastapi-auth` settings use the `COMMON_AUTH_*` env prefix, while the `crypto_*` settings live under each consuming service's own prefix (e.g. `G2P_BRIDGE_CRYPTO_BACKEND`).

## Terminology introduced

- **`Initializer`** — the FastAPI app bootstrap base class; services subclass it.
- **`BaseController` / `BaseService`** — APIRouter-backed controller base and component-registry service base; components discover each other as singletons through the service base.
- **`Settings`** — Pydantic-settings config class, subclassed per service with an env prefix.
- **`crypto_backend`** — setting that selects JWS crypto behaviour (`keymanager`, `local`, or `partner-mgmt`).
- **detached JWS** — signature format used for inter-service signing: `header..signature` (empty payload segment).
- **`reference_id`** — the identifier used to look up a partner's public keys, derived as `PARTNER_<MNEMONIC>` from the inbound JWS `sender_app_mnemonic`.
- **`partner_id`** — the identifier under which a partner is onboarded in Partner Management; must match `reference_id` for key resolution to work.
- **`PartnerKeyStore`** — the contract (interface) for partner public key retrieval, returning `{kid, algorithm, public_key_pem}` dicts; implemented by both the local and partner-mgmt backends.
- **soft TTL / hard TTL** — two-tier cache TTL: soft controls routine refresh; hard controls serve-stale-on-PM-outage behaviour.
- **`FASTAPI_COMMON_REF`** — build-arg for pinning which git ref of the common packages a service installs.
- **`StaffKeycloakAuth`** — FastAPI dependency from `openg2p-fastapi-auth` that adds staff-realm role checks on top of `JwtBearerAuth`.

## Cross-references

- Partner Management service — provides the `/keys/{reference_id}` endpoint consumed by the `partner-mgmt` backend.
- MOSIP Keymanager — remote HSM/key service used by the `keymanager` (default) backend.
- g2p-bridge — named as a consumer of the framework.
- consent-manager — named as a consumer; noted as using `audience` rather than `sender_app_mnemonic` for keying, which requires special onboarding or a future PM alias.
- IAM staff-portal API — named as a consumer.
- Keycloak — referenced as the OIDC issuer for `JwtBearerAuth` / `StaffKeycloakAuth`.

## Notes for synthesis

- Entity pages for any OpenG2P Python service should note which `crypto_backend` they configure; the choice materially affects their dependency on Partner Management and/or MOSIP Keymanager.
- The `reference_id == PARTNER_<MNEMONIC>` convention is load-bearing for inter-service trust: any service that signs outbound requests must ensure its mnemonic matches its Partner Management `partner_id`.
- The consent-manager `audience`-keying exception is flagged but not resolved in this source — worth tracking as a research gap once a consent-manager source is ingested.
- The versioning note (`FASTAPI_COMMON_REF` build-arg, `develop` default) is worth surfacing in entity pages that bundle these packages, as it means production services can inadvertently track a moving branch unless explicitly pinned.
- The `local` backend keeps a per-service copy of all partner certs (seeded at migrate-time from Helm); this makes it operationally heavier to rotate keys compared to `partner-mgmt`, and the source explicitly recommends `partner-mgmt` as the preferred path.

## Links in the source

- [openg2p-fastapi-common](https://github.com/OpenG2P/openg2p-fastapi-common)
