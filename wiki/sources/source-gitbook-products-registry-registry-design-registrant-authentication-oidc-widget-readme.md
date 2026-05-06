---
title: Registrant Authentication - OIDC Widget (Registry Design)
type: source
slug: >-
  source-gitbook-products-registry-registry-design-registrant-authentication-oidc-widget-readme
sources:
  - >-
    gitbook/products/registry/registry/design/registrant-authentication-oidc-widget/README.md
related:
  - entity-farmer-registry
tags:
  - registry
  - oidc
  - authentication
  - security
  - pkce
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 937c6e7f3c6b7dcc68550646a520e9a53e1157011160e18aaf8434539a6daacd
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/registrant-authentication-oidc-widget
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/registrant-authentication-oidc-widget/README.md`, part of the OpenG2P Registry product design documentation.

## Summary

This document specifies the eleven-step OIDC Authorization Code flow used to authenticate registrants in the OpenG2P Registry via an embedded OIDC Widget. The Registry server, not the widget, owns the authentication transaction — it generates and persists an `AuthTransaction` object in Redis keyed by a random `state` value. The flow employs PKCE (Proof Key for Code Exchange) to ensure that only the transaction initiator can redeem the authorization code, and a `nonce` to bind the returned token to the original transaction state. After the IdP returns tokens, the Registry validates the ID token signature (via the IdP's JWKS endpoint), checks standard claims (`iss`, `aud`, `exp`, `nonce`, `sub`), and creates a persistent `Identity-Verification` context record, marking the registrant record as identity-verified.

## Key claims

- The OIDC Widget initiates authentication by calling the Registry API `/registrant-authentication/start-authentication-transaction`; transaction ownership resides on the Registry server side, not in the widget.
- The Registry generates a random `state` value stored in the `AuthTransaction` Redis object; the IdP returns this value unchanged in the callback, and the Registry validates it to mitigate CSRF attacks.
- PKCE is implemented with `code_challenge = BASE64(SHA256(code_verifier))` and `code_challenge_method=S256`; the `code_verifier` is stored in the `AuthTransaction` and sent to the IdP during token exchange to prove the requester originated the transaction.
- A `nonce` is generated and stored in the `AuthTransaction`; the Registry validates it against the returned ID token to prevent token replay attacks.
- The `AuthTransaction` object stored in Redis includes: `state`, `codeVerifier`, `nonce`, `clientId`, `redirectUri`, `createdAt`, `expiresAt`, and `registrantId`.
- Token validation requires checking the signature via the IdP's `/.well-known/jwks.json` endpoint, and validating claims: `iss`, `aud` (must contain the registry `client_id`), `exp`, `iat`, `nbf` (if present), `nonce`, and `sub` (must match `auth_transaction.registrantId`).
- Successful authentication creates an `Identity-Verification` context record with fields: `identity-verificationId`, `registrantId`, `idp`, `subject`, `verifiedAt`, `validUntil`, `assuranceLevel`, `verificationMethod`, and `claimsVerified`.
- The registrant record is updated with a boolean `status = "Identity-verified"` flag and a reference to the latest `identity-verificationId`.
- The scope requested is always `openid profile`; the documentation explicitly states the registry should not request additional claims beyond this.
- The `AuthTransaction` has a short TTL (example shows 5-minute window: `createdAt` to `expiresAt`).

## Terminology introduced

- **AuthTransaction** — a Redis-persisted object keyed by `state` that holds all parameters needed to complete and validate an OIDC authorization code exchange.
- **OIDC Widget** — the frontend component embedded in the Registry UI that initiates the registrant authentication flow by calling the Registry server API.
- **PKCE (Proof Key for Code Exchange)** — the security mechanism using `code_verifier` and `code_challenge` to bind an authorization code to its originating requester.
- **Identity-Verification context** — a persisted record created after successful OIDC authentication, capturing the verification result, assurance level, method, and verified claims.
- **`start-authentication-transaction`** — the Registry API endpoint that initialises the `AuthTransaction` and returns the redirect parameters for the OIDC Authorization Code flow.
- **`registrant_authentication/callback`** — the Registry-implemented redirect URI that receives the authorization code and state from the IdP and performs token exchange.

## Cross-references

- OpenG2P Registry (the server-side component implementing the OIDC flow)
- Identity Provider (IdP) — an external OIDC-compliant identity provider (e.g., MOSIP or any OpenID-compliant IdP)
- Redis — used as the backing store for `AuthTransaction` objects
- Farmer Registry (used as the example registry deployment in the document)
- JWKS endpoint (`/.well-known/jwks.json`) — IdP public key endpoint used for ID token signature verification

## Notes for synthesis

- The document uses "Farmer Registry DOA Some Province" as a concrete example `client_id` and `redirect_uri`; these are illustrative, not canonical values.
- The `state` validation step (Step 8) and the `nonce` validation (Step 10) are both described as security controls but the exact error-handling behaviour on validation failure is not specified.
- The document does not specify whether the `Identity-Verification` context table is part of the core Registry schema or an extension; synthesis of entity pages should cross-check against migration files.
- The assurance level field (`"strong"` in the example) is present in the Identity-Verification context but no enumeration of valid values or mapping to any standard (e.g., eIDAS LoA) is provided.
- The flow description mentions Steps 4, 5, 6, and 7 are handled by the browser engine or IdP and provides no Registry-side implementation detail for those steps.
