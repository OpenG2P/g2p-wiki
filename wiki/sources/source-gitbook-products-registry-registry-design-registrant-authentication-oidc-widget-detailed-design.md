---
title: 'Detailed Design: Registrant Authentication via OIDC Widget'
type: source
slug: >-
  source-gitbook-products-registry-registry-design-registrant-authentication-oidc-widget-detailed-design
sources:
  - >-
    gitbook/products/registry/registry/design/registrant-authentication-oidc-widget/detailed-design.md
related: []
tags:
  - registry
  - authentication
  - oidc
  - oauth2
  - design
  - gen2
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: b8681c634658854a7c2ecb7bc9e2c73c784fab2f0de677aeb7db1782ebfbb030
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/registrant-authentication-oidc-widget/detailed-design
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/registrant-authentication-oidc-widget/detailed-design.md`, dated 2026-04-10, status Design/Pre-implementation for OpenG2P Registry Gen2.

## Summary

This document is a feature design specification for Registrant Authentication, a capability that allows registry staff to authenticate a registrant (e.g. a farmer or beneficiary) in-portal using OIDC/OAuth2.0, rather than through self-service login. The feature reuses IAM core libraries (OidcClient, TokenValidatorService, adapter pattern) but operates entirely independently from user authentication: it is tied to a `internal_record_id`, initiated by staff, stored with an explicit long-term expiry (default 2 years), and accompanied by a full audit trail. Multiple OIDC providers (Keycloak, eSignet) can be active simultaneously per register, with registrants selecting their preferred method via a staff-portal widget. A Celery beat job handles expiry detection and notification. The design uses a Python mixin (`G2PRegisterAuthentication`) so that authentication fields are opt-in per domain register type.

## Key claims

- Registrant authentication is staff-initiated, not self-service; staff opens a registrant record, clicks "Authenticate Registrant", and the system orchestrates an OIDC flow on behalf of that registrant.
- The feature imports IAM core libraries (`OidcClient`, `TokenValidatorService`, `AdapterFactory`) as dependencies rather than reimplementing OIDC — adapters (Keycloak, eSignet) are reused as-is from IAM.
- Two new database tables are introduced: `g2p_registrant_authentication_providers` (provider configuration, one row per provider per register) and `g2p_registrant_authentications` (immutable audit trail of every authentication attempt including failures).
- Authentication validity defaults to 730 days (2 years); a configurable warning threshold (default 30 days before expiry) triggers a Celery notification task via SMS/email.
- User claims from the ID token are stored encrypted at rest; the raw token is never stored — only a SHA-256 hash (`token_hash`) is kept as non-repudiable proof.
- The `G2PRegisterAuthentication` Python mixin is an opt-in base class: domain registers that need authentication extend both `G2PRegister` and `G2PRegisterAuthentication`; those that do not need it extend only `G2PRegister`.
- Denormalised fields on the domain register table (`last_authentication_id`, `authentication_expiry_at`, `authentication_expiry_notified`) enable fast expiry queries without joining to the audit table.
- PKCE, nonce, state parameter, at_hash, and JWKS-based signature verification are all carried over from IAM's OIDC implementation.
- `authentication_method` (password, OTP, biometric_fingerprint, face_recognition, voice) and `claim_verifications` (e.g. `{email_verified: true}`) are extracted from ID token claims via provider-specific adapter methods.
- The staff portal API exposes five endpoints under two path prefixes: `/register-data/*` (providers list, initiate, status, history) and `/registrant-auth/callback` (OAuth callback, no auth required).
- An `AuthenticationSession` object holding state/nonce/code_verifier/provider_id is stored with a 5-minute TTL (Redis or in-memory) to bridge the OAuth redirect round-trip.
- Per-register configuration in `G2PRegisterDefinition` controls whether authentication is required, the validity duration, and the re-auth warning window.

## Terminology introduced

- **Registrant Authentication** — staff-facilitated in-portal OIDC authentication of a beneficiary/registrant, distinct from user login.
- **`G2PRegistrantAuthenticationProvider`** — configuration record for one OIDC provider available for a given register (e.g. "Keycloak Password+OTP", "eSignet Biometric").
- **`G2PRegistrantAuthentication`** — audit trail record for a single authentication attempt (PENDING → COMPLETED / FAILED; can become EXPIRED).
- **`G2PRegisterAuthentication`** — SQLAlchemy abstract mixin base class that domain registers opt into to gain authentication tracking columns.
- **`authentication_method`** — string tag extracted from ID token claims (via adapter) indicating the credential type used (password, otp, biometric_fingerprint, face_recognition, voice).
- **`claim_verifications`** — JSON dict of verified attributes extracted from the ID token (e.g. `{email_verified: true, phone_verified: true}`).
- **`token_hash`** — SHA-256 hash of the received ID token stored as proof of authentication without retaining the token itself.
- **`AuthenticationSession`** — short-lived (5-minute TTL) server-side session object linking OAuth state/nonce/PKCE code_verifier to a pending registrant authentication.
- **`registrant_authentication_expiry_beat_producer`** — Celery Beat task that hourly finds registrants approaching expiry and queues notification tasks.
- **`registrant_authentication_expiry_notifier`** — Celery worker task that sends expiry-warning notifications to registrants via SMS/email.
- **`RegistrantAuthenticationWidget`** — React widget in the staff portal UI that presents provider selection, initiates authentication, and displays status.

## Cross-references

- IAM core service (`iam_core`) — OidcClient, TokenValidatorService, and AdapterFactory are imported as dependencies.
- OpenG2P Registry Core (`openg2p-registry-core`) — location of the new models, service, and controller service.
- OpenG2P Registry Staff Portal API (`openg2p-registry-staff-portal-api`) — location of the new controller and API endpoints.
- Registry UI widgets (`ui-widgets`) — location of the new React widgets.
- eSignet — one of the two named OIDC providers; uses KeyManager for private_key_jwt signing and returns `amr` and `verified_attributes` claims.
- Keycloak — second named OIDC provider; uses `acr` claim to determine authentication method.
- G2P Notification Service — used by the expiry notifier task to dispatch SMS/email messages.
- Celery / Celery Beat — task queue and scheduler for the expiry detection and notification pipeline.
- KeyManager (MOSIP) — optional integration for eSignet's `private_key_jwt_keymanager` token endpoint auth method.
- `G2PRegisterDefinition` — extended with three new fields controlling whether and how authentication is required for a register.

## Notes for synthesis

- This is a pre-implementation design document (status: Design/Pre-implementation as of 2026-04-10); none of the described tables, services, or endpoints necessarily exist in the codebase yet. Entity pages for the Registry should flag this feature as planned/in-design.
- The document uses a duplicate section number 13 (appears twice: "Comparison: User Login vs. Registrant Authentication" and "Database Migrations") — a minor authoring error with no impact on semantics.
- The `G2PRegisterAuthentication` mixin pattern is described as following an existing convention (`G2PPerson`, `G2PGeo` mixins), but those existing mixins are not documented elsewhere in the ingested sources — worth tracking as a cross-reference gap.
- The `AuthenticationSession` TTL store backend (Redis or in-memory) is configurable via `REGISTRY_REGISTRANT_AUTH_SESSION_STORE_BACKEND`; the design does not specify a production default, which may be an implementation decision to surface.
- Encryption key management for `user_claims` is mentioned ("environment or KeyVault") but the specific mechanism is left unspecified — a gap for the security/operations synthesis pass.
