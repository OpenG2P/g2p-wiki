---
title: OpenG2P FastAPI Common — README
type: source
slug: source-gitbook-platform-architecture-openg2p-fastapi-common-readme
sources:
  - gitbook/platform/architecture/openg2p-fastapi-common/README.md
related:
  - entity-g2p-bridge
  - entity-partner-management
tags:
  - fastapi
  - python
  - framework
  - jws
  - crypto
  - auth
  - oidc
  - partner-management
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: b08a60535e088926f20c739198416ed096af51f4a7e1573016e30d082ef1f58f
source_urls:
  - 'https://docs.openg2p.org/latest/platform/architecture/openg2p-fastapi-common'
---
## Origin

GitBook page at `gitbook/platform/architecture/openg2p-fastapi-common/README.md`, documenting the shared FastAPI base framework used by OpenG2P Python microservices.

## Summary

`openg2p-fastapi-common` is the foundational Python framework on which nearly every OpenG2P microservice is built, including g2p-bridge, consent-manager, Partner Management, registry APIs, and the IAM staff-portal API. It publishes four installable packages covering app bootstrap, OIDC/JWT auth, shared auth schemas, and partner-request JWS signature validation. The core package provides a standardised `Initializer` (app lifecycle, CORS, DB, logging), `BaseController`/`BaseService` (singleton component registry), `Settings` (Pydantic-settings with per-service env prefix), async SQLAlchemy 2.0 base models, and a `{code, message}` error envelope. JWS crypto for signing and verifying inter-service traffic is a first-class concern, with three pluggable backends: `keymanager` (MOSIP HSM, legacy default), `local` (Helm-seeded partner certs, in-process), and `partner-mgmt` (partner keys fetched and cached from Partner Management, recommended). The `partner-mgmt` backend implements a layered JWKS caching policy with soft TTL, hard TTL (serve-stale during PM outage), negative cache, refresh-on-unknown-kid, and single-flight semantics.

## Key claims

- Nearly every OpenG2P Python microservice subclasses `Initializer` from `openg2p-fastapi-common`.
- The repository publishes four packages: `openg2p-fastapi-common`, `openg2p-fastapi-auth`, `openg2p-fastapi-auth-models`, and `openg2p-fastapi-partner-auth`.
- Three `crypto_backend` options exist: `keymanager` (default, uses MOSIP Keymanager remotely), `local` (in-process, Helm-seeded partner certs), and `partner-mgmt` (fetches partner keys from Partner Management, recommended).
- Only asymmetric algorithms are accepted (RS256 by default); `none` and HMAC (`HS*`) are always rejected.
- Signing keys for `local` and `partner-mgmt` backends are loaded from a password-protected PKCS#12 (`.p12`) keystore; the `kid` defaults to the signing certificate's SHA-256 thumbprint.
- Partner public keys are retrieved via `PartnerKeyStore.get_keys(reference_id)`, which returns `{kid, algorithm, public_key_pem}` dicts.
- The `partner-mgmt` cache uses a soft TTL (default min(300s, PM Cache-Control), floor 30s), hard TTL (6h serve-stale on PM outage), 30s negative cache, 10s refresh cooldown, and single-flight for concurrent misses.
- Refresh-on-unknown-kid makes partner key rotation near-instant; the soft TTL's primary role is bounding revocation latency.
- `crypto_*` settings use each service's own env prefix (e.g. `G2P_BRIDGE_CRYPTO_BACKEND`), not a shared `COMMON_` prefix; `openg2p-fastapi-auth` settings use `COMMON_AUTH_*`.
- Partner Management partner IDs are expected to follow the pattern `PARTNER_<MNEMONIC>` for the commons partner-auth path to resolve correctly.
- Services install packages from the `develop` git ref, pinnable to a tag via a `FASTAPI_COMMON_REF` build-arg.

## Terminology introduced

- **`Initializer`** — the base class services subclass to bootstrap their FastAPI app, DB, logging, and CORS.
- **`BaseController` / `BaseService`** — APIRouter-backed controller and singleton component-registry service bases.
- **`Settings`** — Pydantic-settings config class with a per-service env prefix.
- **`BaseORMModelWithId` / `BaseORMModelWithTimes`** — async SQLAlchemy 2.0 base models for idempotent migrations.
- **`BaseAppException`** — exception hierarchy producing a platform-standard `{code, message}` error envelope.
- **`crypto_backend`** — setting selecting between `keymanager`, `local`, and `partner-mgmt` JWS crypto modes.
- **Detached JWS** — `header..signature` form (empty payload slot) used for signing inter-service requests.
- **`PartnerKeyStore`** — interface (with `local` and `partner-mgmt` implementations) for resolving a partner's public keys by `reference_id`.
- **`PartnerMgmtKeyStore`** — the `partner-mgmt` implementation; fetches from PM's `/keys/{reference_id}` endpoint and caches in-process.
- **Soft TTL / Hard TTL** — the two-tier TTL policy in `PartnerMgmtKeyStore`: soft governs normal refresh, hard governs serve-stale during PM outage.
- **Refresh-on-unknown-kid** — cache behaviour that triggers an immediate PM fetch when a JWS arrives with an unrecognised `kid`.
- **`reference_id`** — the identifier used by a verifier to look up a partner's public keys; for the commons path, `PARTNER_<MNEMONIC>`.
- **`JwtBearerAuth` / `StaffKeycloakAuth`** — FastAPI dependency classes in `openg2p-fastapi-auth` for Keycloak JWT and staff-realm role validation.
- **`FASTAPI_COMMON_REF`** — Docker build-arg controlling which git ref of the common packages a service installs.

## Cross-references

- Partner Management service (provides the `/keys/{reference_id}` endpoint consumed by `PartnerMgmtKeyStore`)
- MOSIP Keymanager (remote key-management/HSM service used by the `keymanager` backend)
- Keycloak (OIDC issuer against which `JwtBearerAuth` validates JWTs)
- g2p-bridge (named as a consumer of the framework)
- Consent Manager (named as a consumer of the framework)
- Registry APIs (named as consumers of the framework)
- IAM staff-portal API (named as a consumer of the framework)
- Helm chart configuration (`crypto_partner_certs`, `FASTAPI_COMMON_REF` build-arg)

## Notes for synthesis

- The `keymanager` backend is described as "legacy/HSM path" and `partner-mgmt` as "recommended", but no deprecation timeline is given; entity synthesis should note this as a live migration path, not a completed one.
- The caching policy for `PartnerMgmtKeyStore` is specified in detail but the source does not identify which service owns or implements the cache — it lives inside each consuming service's in-process memory. This per-service cache topology (rather than a shared sidecar) is an architectural decision worth capturing in a concept or entity page.
- `reference_id` vs `partner_id` alignment (`PARTNER_<MNEMONIC>`) is flagged as a convention that services must follow; consent-manager's use of `audience` as the key is called out as an exception needing a future PM alias — flag this as a gap for the consent-manager entity page.
- The source says services use `develop` git ref for package installation, implying the framework is not yet publishing stable versioned releases to PyPI; this is a dependency-hygiene concern worth noting in entity synthesis.
- Four packages are listed but only three have clear semantics described; `openg2p-fastapi-auth-models` is only briefly mentioned as "shared auth schemas". Entity synthesis may want to read the package source for more detail.
