---
title: Registrant Authentication via OIDC/OAuth2.0 — Detailed Design
type: source
slug: >-
  source-gitbook-products-registry-registry-design-registrant-authentication-oidc-widget-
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
  - iam
  - esignet
  - keycloak
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 6bd781728ed14b8c2464f48271bd774667e932046532e7d1f5d125c4fd4b21c4
---
## Origin

GitBook design document at `gitbook/products/registry/registry/design/registrant-authentication-oidc-widget/detailed-design.md`, dated 2026-04-10, covering the Registrant Authentication feature for OpenG2P Registry Gen2 at Design/Pre-implementation status.

## Summary

This document specifies a feature that allows registry staff to authenticate registrants (farmers, disabled persons, vehicle owners, etc.) using OIDC/OAuth2.0 without self-service login. The feature reuses IAM core libraries (OidcClient, TokenValidatorService, AdapterFactory) as a dependency but operates independently — authentication is tied to a registrant's `internal_record_id`, initiated by staff, stored with full audit trail, and valid for a configurable period (default 2 years). Two new database tables are introduced: `g2p_registrant_authentication_providers` for provider configuration and `g2p_registrant_authentications` for the audit trail. A mixin-based design (`G2PRegisterAuthentication`) allows domain-specific registers to opt into authentication support. As of the document date, all implementation checklist items are unchecked.

## Key claims

- Registrant authentication is staff-initiated in-portal, not self-service; it is tied to `internal_record_id`, not a user session.
- IAM OIDC/OAuth2.0 core libraries (OidcClient, TokenValidatorService, AdapterFactory) are imported as a dependency and reused directly rather than duplicated.
- Multiple authentication providers can be active simultaneously per register; registrants select their preferred provider via a widget dropdown sorted by `display_order`.
- Supported provider adapters at design time: Keycloak (password/OTP) and eSignet (biometric/face), with a pluggable adapter pattern for custom providers.
- User claims are encrypted at rest; the actual token is never stored — only a SHA-256 hash (`token_hash`) is persisted as proof of authentication.
- Authentication validity is per-register configurable (`registrant_authentication_validity_days`, default 730 days); a warning threshold (`registrant_re_auth_warning_days_before`, default 30 days) triggers expiry notification.
- Expiry checking runs as an hourly Celery Beat producer; notifications are dispatched via G2P Notification Service (SMS, email).
- The `G2PRegisterAuthentication` mixin is opt-in — domain registers extend it only if they require authentication; registers that do not need it extend only `G2PRegister`.
- Denormalized fields on the mixin (`last_authentication_id`, `authentication_expiry_at`, `authentication_expiry_notified`) enable fast queries without joining the audit table.
- Security reused from IAM: PKCE, nonce, state parameter, `at_hash`, HTTPS-only, JWKS token signature verification.
- Full audit trail captures who initiated (`initiated_by_staff_id`), when, what method (`authentication_method`), what was verified (`claim_verifications`), and proof (`token_hash`).
- Five staff portal API endpoints are defined: `GET /register-data/get-available-authentication-providers`, `POST /register-data/authenticate-registrant`, `GET /registrant-auth/callback`, `POST /register-data/get-registrant-authentication-status`, `POST /register-data/get-registrant-authentication-history`.
- Two React UI widgets are specified: `RegistrantAuthenticationWidget` (initiate + provider dropdown + popup flow) and `RegistrantAuthenticationStatusWidget` (status display with colour coding).

## Terminology introduced

- **G2PRegistrantAuthenticationProvider** — ORM model and table (`g2p_registrant_authentication_providers`) storing provider configuration; multiple records may be active per register.
- **G2PRegistrantAuthentication** — ORM model and table (`g2p_registrant_authentications`) recording every authentication attempt as an immutable audit trail.
- **G2PRegisterAuthentication** — abstract mixin base class; domain registers extend it to opt into authentication support, gaining denormalized tracking fields.
- **AuthenticationSession** — short-lived (TTL 5 minutes) session object holding state, nonce, code_verifier, and provider_id during an in-flight PKCE flow.
- **AuthenticationStatusEnum** — enumeration: PENDING, COMPLETED, FAILED, EXPIRED.
- **adapter_name** — string key used for provider adapter lookup (e.g., `keycloak`, `esignet`, `custom`).
- **authentication_method** — string describing how authentication was performed (e.g., `password`, `otp`, `biometric_fingerprint`, `face_recognition`, `voice`).
- **claim_verifications** — JSON dict of what the provider verified (e.g., `{"email_verified": true, "phone_verified": true}`).
- **token_hash** — SHA-256 of the original ID token; stored as proof of authentication without retaining the token itself.
- **expiry_at** — when the authentication record ceases to be valid (distinct from `token_expires_at`, which is the provider token's own expiry).
- **registrant_authentication_validity_days** — per-register configuration for authentication validity period (stored on `G2PRegisterDefinition`).
- **registrant_re_auth_warning_days_before** — per-register configuration for how far ahead of expiry to send re-authentication notifications.
- **keymanager_sign_app_id** — optional field on provider config for MOSIP KeyManager JWT signing, used with eSignet's `private_key_jwt_keymanager` auth method.

## Cross-references

- OpenG2P Registry Gen2 core module (`openg2p-registry-gen2-core`) — target of all new models and services.
- IAM service — source of reused OidcClient, TokenValidatorService, and AdapterFactory libraries.
- Keycloak — first-class supported authentication provider via dedicated adapter.
- eSignet (MOSIP e-Signet) — first-class supported authentication provider; uses `amr` claim for method detection and `verified_attributes` for claim verification.
- MOSIP KeyManager — used for private_key_jwt signing in the eSignet adapter.
- G2PRegisterDefinition — extended with three authentication requirement fields.
- G2P Notification Service — used for expiry notification delivery (SMS, email, push).
- Celery and Celery Beat — task queue infrastructure for expiry producer and notifier workers.
- Redis — named as optional backend for AuthenticationSession storage.
- Staff portal API (`openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api`) — hosts the five new controller endpoints.
- UI widgets package (`openg2p-registry-gen2-ui-widgets`) — hosts the two new React widgets.
- G2PRegisterFarmer (farmer extension) — used throughout as the concrete example of a domain register extending the authentication mixin.

## Notes for synthesis

- Document status is Design/Pre-implementation (2026-04-10); all implementation checklist items are unchecked — no code exists yet at time of writing.
- Section numbering has a duplication error: two sections are both labelled "13" (one is the comparison table, one is database migrations).
- Minor endpoint inconsistency: the flow in section 5.1 uses `POST /register-data/authenticate-registrant`, while the implementation checklist in section 14 names it `POST /register-data/authenticate-registrant/initiate`.
- The document does not specify the concrete mechanism for the OAuth popup/iframe to signal completion back to the staff portal — only mentions "postMessage or URL" without committing to one approach.
- `G2PRegistrantAuthenticationProvider.register_id` is typed as a single String, but the comment says "Which register(s) this provider is available for" — it is unclear whether multi-register assignment requires multiple rows or a comma-delimited/JSON value; synthesis of the entity page should flag this ambiguity.
- AuthenticationSession storage backend is configurable via `REGISTRY_REGISTRANT_AUTH_SESSION_STORE_BACKEND` (redis or memory) but the in-memory fallback's behaviour under horizontal scaling is not addressed.
