---
title: Registrant Authentication via OIDC Widget — Design
type: source
slug: >-
  source-gitbook-products-registry-registry-design-registrant-authentication-oidc-widget-readme
sources:
  - >-
    gitbook/products/registry/registry/design/registrant-authentication-oidc-widget/README.md
related:
  - entity-farmer-registry
  - entity-openg2p-deployment
tags:
  - registry
  - oidc
  - authentication
  - pkce
  - identity-verification
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 937c6e7f3c6b7dcc68550646a520e9a53e1157011160e18aaf8434539a6daacd
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/registrant-authentication-oidc-widget
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/registrant-authentication-oidc-widget/README.md`, part of the OpenG2P Registry product design documentation.

## Summary

This document describes the 11-step OIDC Authorization Code flow used to authenticate a registrant via a front-end widget embedded in the Registry. The Registry server (not the widget) owns the authentication transaction, generating PKCE parameters (`code_verifier`, `code_challenge`) and a `nonce`, storing them in Redis keyed by `state`. After the IdP authenticates the registrant and returns an authorization code, the Registry server-side callback exchanges the code for tokens, validates the ID token's signature and claims (including nonce and `sub` match against `registrant_id`), and writes an `IdentityVerification` record — marking the registrant record's status as identity-verified.

## Key claims

- The OIDC Widget initiates the flow by calling the Registry API `/registrant-authentication/start-authentication-transaction`; transaction ownership lives on the Registry server, not the widget.
- The Registry generates `state`, `code_verifier`, `nonce`, and `code_challenge` (BASE64(SHA256(code_verifier))) per transaction and stores an `AuthTransaction` object in Redis with a 5-minute TTL, keyed by `state`.
- PKCE (`code_challenge_method=S256`) is used to bind the authorization code to the originating component, preventing interception attacks.
- The `state` parameter is validated on callback to mitigate CSRF attacks.
- The `nonce` is validated against the stored `auth_transaction.nonce` when the ID token is received, binding the token to the original transaction.
- The Registry validates the ID token signature using the IdP's JWKS endpoint (`/.well-known/jwks.json`) and checks `iss`, `aud`, `exp`, `iat`, `nbf`, `nonce`, and `sub` claims.
- The `sub` claim in the ID token must match `auth_transaction.registrant_id`, linking the IdP identity to the Registry record.
- On successful validation, a structured `IdentityVerification` context object is persisted (with its own primary key `identity-verificationId`) and the registrant record is flagged `identity-verified = TRUE` with a reference to the latest `identity-verificationId`.
- The requested OIDC scope is limited to `openid profile`; the design explicitly states the registry "ideally should not request for any more claims."
- The token exchange (Step 8) is a server-to-server POST to the IdP's `/oauth2/token` endpoint, using Basic auth and sending the `code_verifier`.

## Terminology introduced

- **AuthTransaction** — Redis-stored object representing an in-flight OIDC authentication transaction; keyed by `state`, contains `codeVerifier`, `nonce`, `clientId`, `redirectUri`, `createdAt`, `expiresAt`, `registrantId`.
- **IdentityVerification context** — persisted record created after successful token validation; fields include `identity-verificationId`, `registrantId`, `idp`, `subject`, `verifiedAt`, `validUntil`, `assuranceLevel`, `verificationMethod`, `claimsVerified`.
- **PKCE (Proof Key for Code Exchange)** — per-transaction proof mechanism using `code_verifier` / `code_challenge` pair to ensure only the initiating component can redeem an authorization code.
- **identity-verified** — boolean status field on the registrant record, set `TRUE` after successful OIDC authentication.

## Cross-references

- OpenG2P Registry (the server implementing the OIDC callback and transaction management)
- OIDC Widget (front-end component initiating the flow)
- Identity Provider (IdP) — external system; examples use `idp.example.org`
- Redis — used as the store for in-flight `AuthTransaction` objects
- MOSIP or equivalent IdP (implied deployment partner, though not named in this document)

## Notes for synthesis

- The `registrantId` is stored in the `AuthTransaction` before the flow begins, implying the Widget knows the registrant's Registry ID at call time — the source does not explain how the Widget obtains this ID. Worth flagging as a gap.
- The `assuranceLevel` field in the `IdentityVerification` object (e.g., `"strong"`) is populated but the source does not specify how this value is determined or what levels are defined.
- The design assumes Redis availability for session state; no fallback or distributed-lock behaviour is described.
- The `client_id` value (`FARMER_REGISTRY_DOA_SOME_PROVINCE`) is from a Farmer Registry example — the pattern implies per-deployment configuration, not a fixed value.
