---
title: Registrant Authentication via OIDC/OAuth2.0 — Detailed Design
type: source
slug: >-
  source-gitbook-products-registry-registry-design-registrant-authentication-oidc-widget-detailed-design
sources:
  - >-
    gitbook/products/registry/registry/design/registrant-authentication-oidc-widget/detailed-design.md
related: []
tags:
  - registry
  - gen2
  - oidc
  - oauth2
  - authentication
  - registrant
  - iam
  - esignet
  - keycloak
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 6bd781728ed14b8c2464f48271bd774667e932046532e7d1f5d125c4fd4b21c4
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/registrant-authentication-oidc-widget/detailed-design
---
## Origin

GitBook page at `products/registry/registry/design/registrant-authentication-oidc-widget/detailed-design.md`, dated 2026-04-10, status Design / Pre-implementation for OpenG2P Registry Gen2.

## Summary

This document is the detailed feature design for Registrant Authentication in Registry Gen2 — a staff-facilitated flow that authenticates a registrant (farmer, disabled person, vehicle owner, etc.) against a configured OIDC/OAuth2.0 provider and stores a long-lived authentication proof in the registry database. The feature reuses IAM core libraries (`OidcClient`, `TokenValidatorService`, adapter pattern) as a dependency but operates entirely independently of user login: authentication is tied to a `internal_record_id`, initiated by staff, stored with a full audit trail, and subject to explicit multi-year expiry with automated re-authentication notifications. Multiple providers (e.g., Keycloak with password+OTP, eSignet with biometrics) can be active simultaneously for the same register, and registrants choose their preferred method via a dropdown widget. The design is in pre-implementation state; the document doubles as an implementation checklist with all tasks still unchecked.

## Key claims

- Registrant authentication is architecturally separate from user login: it is stored in the registry database, tied to a registrant record (`internal_record_id`), not a user session.
- IAM core libraries (`OidcClient`, `TokenValidatorService`, `AdapterFactory`) are imported as a dependency and reused directly; the service wraps them rather than reimplementing OIDC.
- Two new database tables are introduced: `g2p_registrant_authentication_providers` (provider configuration, supports multiple active providers per register) and `g2p_registrant_authentications` (append-only audit trail with status `PENDING → COMPLETED/FAILED/EXPIRED`).
- Domain registers opt-in to authentication by extending both `G2PRegister` and the `G2PRegisterAuthentication` mixin; registers that don't need authentication only extend `G2PRegister`.
- The mixin adds denormalised fields (`last_authentication_id`, `authentication_expiry_at`, `authentication_expiry_notified`) to domain register tables to enable efficient expiry queries without joining the audit table.
- `G2PRegisterDefinition` gains three new fields: `requires_registrant_authentication`, `registrant_authentication_validity_days` (default 730, i.e., 2 years), `registrant_re_auth_warning_days_before` (default 30).
- User claims are encrypted at rest; the original token is never stored — only a SHA-256 hash is kept as proof of authentication.
- Security reuses PKCE, nonce, state parameter, `at_hash`, and JWKS signature verification from IAM.
- A Celery Beat producer (`registrant_authentication_expiry_beat_producer`) runs hourly to find expiring authentications and queue `registrant_authentication_expiry_notifier` tasks that deliver SMS/email notifications via the G2P notification service.
- The staff portal API exposes five endpoints for this feature, all under `@require_permissions("registrantAuthentication:<action>")`, except the OAuth callback which requires no auth.
- Two React widgets are specified: `RegistrantAuthenticationWidget` (initiate + provider dropdown) and `RegistrantAuthenticationStatusWidget` (status display with colour coding).
- Provider adapter pattern (`KeycloakAdapter`, `EsignetAdapter`) extracts `authentication_method` (from `acr` / `amr` claims) and `claim_verifications` — information not needed by user login adapters.
- eSignet integration supports `private_key_jwt_keymanager` token endpoint auth method with optional `keymanager_sign_app_id` for MOSIP KeyManager signing.

## Terminology introduced

- **Registrant Authentication** — staff-facilitated, long-lived (2-year) OIDC authentication of a beneficiary/registrant, distinct from user login.
- **`G2PRegistrantAuthenticationProvider`** — configuration record for one OIDC provider available to a register (Keycloak, eSignet, etc.).
- **`G2PRegistrantAuthentication`** — audit trail record for a single authentication attempt; carries status, token hash, method, claim verifications, and expiry.
- **`G2PRegisterAuthentication` mixin** — abstract base class whose columns are included in domain register tables that opt into authentication.
- **`authentication_method`** — string identifying how the registrant was authenticated (e.g., `password`, `otp`, `biometric_fingerprint`, `face_recognition`), extracted from `acr` or `amr` claims via adapter.
- **`claim_verifications`** — JSON map of what was verified during authentication (e.g., `{email_verified: true, phone_verified: true}`).
- **`token_hash`** — SHA-256 of the received ID token, stored as proof of authentication without retaining the token itself.
- **`AuthenticationSession`** — short-lived (TTL 5 min) session object holding OAuth state, nonce, code_verifier, and provider_id during the in-flight auth exchange.
- **`registrant_authentication_expiry_beat_producer`** — hourly Celery Beat task that identifies expiring authentications.
- **`registrant_authentication_expiry_notifier`** — Celery worker task that sends re-authentication reminders to registrants.
- **`display_order`** — integer on `G2PRegistrantAuthenticationProvider` controlling provider ordering in the UI dropdown.

## Cross-references

- IAM core module (provides `OidcClient`, `TokenValidatorService`, `AdapterFactory`, `LoginProvider`)
- Registry Gen2 Core (`openg2p-registry-gen2-core`) — models, services, controller services reside here
- Registry Gen2 APIs / Staff Portal API (`openg2p-registry-staff-portal-api`) — API controller and callback endpoint
- Registry Gen2 UI Widgets (`openg2p-registry-gen2-ui-widgets`) — React widget implementations
- Registry Gen2 Celery (`openg2p-registry-gen2-celery`) — beat producer and notifier tasks
- MOSIP eSignet — external OIDC/biometric provider; uses `amr` claim and KeyManager JWK signing
- Keycloak — external OIDC provider; uses `acr` claim for authentication method
- G2P Notification Service — downstream service for SMS/email/push delivery
- `G2PRegisterDefinition` — core register metadata model extended with authentication requirement fields
- `G2PRegisterFarmer` — example domain register that extends the authentication mixin

## Notes for synthesis

- This document is explicitly **pre-implementation** (all checklist items unchecked, dated 2026-04-10); entity pages for the affected modules should reflect that this feature is designed but not yet confirmed as shipped.
- The document has a duplicate section heading: section 12 is labelled "Audit Trail Features" but section 13 appears twice — once labelled "Comparison: User Login vs. Registrant Authentication" and once "Database Migrations". This is a numbering error in the source; the comparison table appears before the database migrations section.
- The document presupposes that `G2PPerson` and `G2PGeo` mixin patterns already exist in Gen2 Core (mentioned as precedents for `G2PRegisterAuthentication`); synthesis should verify these mixins are real.
- The relationship between `G2PRegistrantAuthenticationProvider.register_id` and `G2PRegisterDefinition` is described as a loose string reference, not a formal FK — synthesis should flag this design ambiguity.
- Encryption key management for user claims is described only as "environment or KeyVault" with no further detail; this is a gap the entity synthesis pass should note as needing deeper sourcing.
