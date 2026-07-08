---
title: SPAR Privacy & Security
type: source
slug: source-gitbook-spar-features-privacy-and-security
sources:
  - gitbook/spar/features/privacy-and-security.md
related:
  - entity-g2p-bridge
  - entity-pbms
  - entity-spar
tags:
  - spar
  - security
  - authentication
  - authorization
  - jwt
  - partner-manager
  - oidc
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 8e70cc5e6d2f2239866cb122caae559d213bddcf905091dbdb3665405c36ae88
source_urls:
  - 'https://docs.openg2p.org/latest/spar/features/privacy-and-security'
---
## Origin

GitBook page at `gitbook/spar/features/privacy-and-security.md`, part of the SPAR Features section of the OpenG2P documentation.

## Summary

SPAR exposes two API surfaces — `openg2p-spar-bene-portal-api` for beneficiaries and `openg2p-spar-mapper-partner-api` for partner systems — each with a distinct authentication path. Beneficiary authentication is delegated to an OIDC/OAuth 2.0 login provider (using National ID), which issues ID and Access tokens carried on subsequent requests. Partner authentication uses detached JWS (RS256 only) in a `Signature` HTTP header; SPAR verifies the signature against the partner's public key fetched from the Partner Manager (PM) service. The signature-verification logic itself lives in `openg2p-fastapi-common` (`CryptoHelper` / `PyJWTCryptoHelper` + `PartnerMgmtKeyStore`); SPAR is a pure verifier and never signs. Partners are onboarded exclusively in PM, not in SPAR. All transport is secured by HTTPS/SSL (PKI). SPAR 1.0.0 previously used MOSIP Key Manager for verification; that `keymanager` backend is retained for backward compatibility but is no longer active.

## Key claims

- SPAR serves two client categories: beneficiaries (via Beneficiary Portal front-end) and partner systems (Banks, National Clearing, PBMS/MIS, G2P Bridge).
- The `openg2p-spar-bene-portal-api` acts as a partner system when it calls `openg2p-spar-mapper-partner-api` internally.
- Transport security is HTTPS/SSL using PKI for both client categories.
- Beneficiary authentication uses OIDC/OAuth 2.0; the login provider issues tokens consumed by the `auth` and `oauth` API paths in `bene-portal-api`.
- Partner authentication uses a detached JWS (`header..signature`) in the `Signature` HTTP header; the JSON business payload travels in the request body; RS256 is the only accepted algorithm — `none` and all HMAC variants are rejected.
- Signature verification is implemented in `openg2p-fastapi-common` (`PyJWTCryptoHelper`); SPAR itself carries no signing key or `.p12`.
- SPAR fetches the partner's public key from PM via `GET {partner_mgmt_api_url}/keys/PARTNER_<sender_app_mnemonic>`, matched against the JWS `kid`; the key is short-cached with soft TTL, refresh-on-unknown-kid, negative-cache, and serve-stale behaviour.
- Signature validity only — no CA-chain or trusted-root check.
- Verification is toggled by the environment variable `SPAR_MAPPER_PARTNER_API_JWT_AUTH_ENABLED`.
- Partners are onboarded in Partner Manager, not in SPAR; the bundled trial chart includes a `pm-seed` Job that registers the G2P Bridge as `PARTNER_G2P_BRIDGE` in PM.
- SPAR's PM integration is read-only (`GET /keys/…`, unauthenticated, in-cluster); SPAR holds no PM admin token and never onboards or registers keys.
- SPAR 1.0.0 validated signatures via MOSIP Key Manager; the `keymanager` backend in `openg2p-fastapi-common` is retained for backward compatibility but unused by current deployments.

## Terminology introduced

- **openg2p-spar-bene-portal-api** — SPAR's API layer serving beneficiaries via the Beneficiary Portal front-end.
- **openg2p-spar-mapper-partner-api** — SPAR's mapper API consumed by partner systems (Banks, National Clearing, PBMS/MIS, G2P Bridge).
- **CryptoHelper** — interface in `openg2p-fastapi-common` abstracting signature verification; SPAR uses the `partner-mgmt` backend.
- **PyJWTCryptoHelper** — concrete implementation of `CryptoHelper` using PyJWT; used by SPAR for RS256 JWS verification.
- **PartnerMgmtKeyStore** — key-store component that fetches and caches partner public keys from Partner Manager.
- **Detached JWS** — a JSON Web Signature where the payload is omitted from the token (`header..signature`); the canonical payload is the request body, reconstructed by the verifier.
- **PARTNER_<mnemonic>** — naming convention for partner key identifiers in Partner Manager (e.g. `PARTNER_G2P_BRIDGE`).
- **pm-seed Job** — Kubernetes Job in the bundled trial chart that pre-registers the G2P Bridge partner entry in Partner Manager.
- **SPAR_MAPPER_PARTNER_API_JWT_AUTH_ENABLED** — feature flag controlling whether inbound JWS verification is enforced on mapper partner API calls.

## Cross-references

- Partner Manager (PM) service — SPAR's sole external dependency for partner key retrieval.
- G2P Bridge — primary partner that sends signed resolve requests to SPAR's mapper API; self-registered in PM as `PARTNER_G2P_BRIDGE`.
- Beneficiary Portal — front-end that consumes `openg2p-spar-bene-portal-api`.
- `openg2p-fastapi-common` — shared library hosting `CryptoHelper`, `PyJWTCryptoHelper`, `PartnerMgmtKeyStore`, and the legacy `keymanager` backend.
- MOSIP Key Manager — legacy (SPAR 1.0.0) signature-verification backend, no longer active.
- PyJWTCryptoHelper design page — full design documented separately in the platform services section.

## Notes for synthesis

- The caching strategy (soft TTL, refresh-on-unknown-kid, negative-cache, serve-stale) is described here but detailed design lives in the G2P Bridge partner APIs page; entity synthesis for SPAR should cross-link rather than reproduce.
- The source explicitly notes that the verify flow is identical to G2P Bridge's inbound verification — this is a cross-cutting pattern worth capturing in a comparison or concept page.
- Legacy MOSIP Key Manager path is present in `openg2p-fastapi-common` but not in active use; any entity page for SPAR or `openg2p-fastapi-common` should flag this as dead/legacy code.
- No information is provided on authorisation (fine-grained access control beyond partner authentication) — this may be a gap worth tracking.
