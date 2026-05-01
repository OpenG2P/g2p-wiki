---
title: "Registrant Authentication OIDC Widget — Detailed Design"
type: source
slug: source-gitbook-detailed-design
sources:
  - gitbook/products/registry/registry/design/registrant-authentication-oidc-widget/detailed-design.md
related: []
tags:
  - registry
  - authentication
  - oidc
  - oauth2
  - gen2
  - design
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/design/registrant-authentication-oidc-widget/detailed-design.md`, dated 2026-04-10, status Design / Pre-implementation for the OpenG2P Registry Gen2 project.

## Summary

This document specifies the detailed design for Registrant Authentication in OpenG2P Registry Gen2 — a feature that lets staff initiate OIDC/OAuth2.0-based authentication of a registrant (farmer, disabled person, vehicle owner, etc.) from within the staff portal. Authentication is tied to a registrant record (`internal_record_id`), not to a user session, and is stored in the registry database with a configurable validity period (default 2 years) and an audit trail. The design reuses IAM core libraries (`OidcClient`, `TokenValidatorService`, adapter factory) as imported dependencies while keeping registrant auth entirely separate from system-user login. Multiple authentication providers (e.g., Keycloak for password/OTP, eSignet for biometric) can be active simultaneously per register, and a Celery-based scheduled task handles expiry notifications. The document is a pre-implementation design; no migration files or production code are referenced.

## Key claims

- Registrant authentication is staff-initiated and in-portal; it is not self-service login.
- Authentication is scoped to an `internal_record_id` (registrant record), not a user session, and persists in the registry database.
- The feature reuses IAM OIDC core libraries (`OidcClient`, `TokenValidatorService`, `AdapterFactory`) imported as a dependency rather than duplicating them.
- `G2PRegistrantAuthenticationProvider` is a configuration table supporting multiple simultaneous providers per register, ordered by `display_order`.
- `G2PRegistrantAuthentication` is an append-only audit trail table recording every authentication attempt (PENDING, COMPLETED, FAILED, EXPIRED) with `initiated_by_staff_id`, `authentication_method`, `claim_verifications`, `token_hash` (SHA-256 of the token, not the token itself), and `expiry_at`.
- User claims are encrypted at rest using a master encryption key; only the token hash is stored, not the token itself.
- `G2PRegisterAuthentication` is an abstract mixin base class that domain registers (e.g., `G2PRegisterFarmer`) opt into by multiple inheritance; it adds denormalised `last_authentication_id`, `last_authenticated_at`, `authentication_expiry_at`, and `authentication_expiry_notified` columns for fast query performance.
- Authentication validity is configurable per register definition via `registrant_authentication_validity_days` (default 730 days) and `registrant_re_auth_warning_days_before` (default 30 days).
- A Celery Beat producer (`registrant_authentication_expiry_beat_producer`) runs hourly to find expiring authentications and enqueue notification tasks; a separate worker (`registrant_authentication_expiry_notifier`) sends SMS/email/push notifications via the G2P Notification Service.
- The widget uses PKCE, nonce, state parameter, and `at_hash` validation; all security primitives are reused from IAM.
- The staff portal exposes five REST endpoints: `GET /register-data/get-available-authentication-providers`, `POST /register-data/authenticate-registrant`, `GET /registrant-auth/callback`, `POST /register-data/get-registrant-authentication-status`, and `POST /register-data/get-registrant-authentication-history`.
- Two React UI widgets are specified: `RegistrantAuthenticationWidget` (initiate + provider selector + popup flow) and `RegistrantAuthenticationStatusWidget` (read-only status display with colour coding).
- Provider adapters for Keycloak and eSignet are described; adapters extract `authentication_method` from `acr` / `amr` claims and `claim_verifications` from `email_verified`, `phone_number_verified`, or eSignet's `verified_attributes`.
- New database tables (`g2p_registrant_authentication_providers`, `g2p_registrant_authentications`) and additions to `G2PRegisterDefinition` are to be created via Alembic migrations.

## Terminology introduced

- **Registrant Authentication** — staff-initiated, in-portal identity verification of a beneficiary against an OIDC/OAuth2.0 provider, distinct from user login.
- **`G2PRegistrantAuthenticationProvider`** — ORM model and configuration table for an authentication provider usable for registrant auth (keycloak, esignet, custom).
- **`G2PRegistrantAuthentication`** — append-only audit trail ORM model recording each authentication attempt for a registrant.
- **`G2PRegisterAuthentication`** — abstract SQLAlchemy mixin base class that adds authentication-tracking columns to any domain register that opts in.
- **`AuthenticationStatusEnum`** — enumeration of authentication states: PENDING, COMPLETED, FAILED, EXPIRED.
- **`AuthenticationSession`** — short-lived (TTL 5 minutes) server-side session storing state, nonce, code_verifier, and provider_id for an in-flight PKCE flow.
- **`authentication_method`** — string field recording how authentication was performed (e.g., `password`, `otp`, `biometric_fingerprint`, `face_recognition`), extracted from `acr` or `amr` claims by the adapter.
- **`claim_verifications`** — JSON field recording which identity attributes were verified (e.g., `{email_verified: true, phone_verified: true}`).
- **`token_hash`** — SHA-256 hash of the received ID token stored as proof of authentication without retaining the token itself.
- **`expiry_at`** — the datetime after which a completed authentication is no longer considered valid (configurable, default 2 years from completion).
- **`registrant_authentication_expiry_beat_producer`** — Celery Beat periodic task that finds registrants approaching authentication expiry and enqueues notification tasks.
- **`registrant_authentication_expiry_notifier`** — Celery worker task that dispatches expiry warning notifications to registrants via the G2P Notification Service.
- **`RegistrantAuthenticationWidget`** — React UI widget for the staff portal that renders provider selection, initiates the auth flow, and polls for result.
- **`RegistrantAuthenticationStatusWidget`** — React UI widget displaying current authentication status with colour-coded expiry indicator.

## Cross-references

- OpenG2P Registry Gen2 (the product this feature belongs to)
- IAM service (provides `OidcClient`, `TokenValidatorService`, `AdapterFactory`, PKCE/nonce/state/at_hash primitives)
- Keycloak (supported authentication provider; uses `acr` claim for method detection)
- eSignet / MOSIP e-Signet (supported authentication provider; uses `amr` and `verified_attributes` claims; optionally uses KeyManager for `private_key_jwt_keymanager` token endpoint auth)
- KeyManager (MOSIP component; referenced for eSignet JWT signing via `keymanager_sign_app_id`)
- G2P Notification Service (used to send SMS/email/push expiry warnings to registrants)
- Celery / Celery Beat (task queue for periodic expiry checks and notification dispatch)
- Redis (referenced as an optional session store backend for `AuthenticationSession`)
- Alembic (database migration tool; migrations listed in implementation checklist)
- `G2PRegister` base class (domain registers extend this alongside the authentication mixin)
- `G2PRegisterDefinition` (extended with `requires_registrant_authentication`, validity days, warning days fields)
- `G2PRegisterFarmer` (example domain register that extends both `G2PRegister` and `G2PRegisterAuthentication`)

## Notes for synthesis

- The document is explicitly dated 2026-04-10 with status **Design / Pre-implementation**; all described models, endpoints, widgets, and tasks are planned, not confirmed as shipped. Entity and concept pages synthesised from this source should reflect this pre-implementation status.
- The document refers to `openg2p-registry-gen2-core` and `openg2p-registry-gen2-apis` as target repositories but no commit SHA or branch is cited; the entity synthesis pass should verify these repos exist under `raw/repos/` and cross-reference actual file paths before asserting file locations.
- The comparison table in section 13 distinguishes user login (IAM) from registrant authentication (Registry) clearly and would be valuable input for a comparison page on identity and authentication architecture.
- The mixin pattern (`G2PRegisterAuthentication`) parallels what the document says is an existing convention (`G2PPerson`, `G2PGeo` mixins); the entity synthesis pass should look for those existing mixins in `raw/repos/` to validate the claim and establish the pattern's scope.
- The document lists `GET /register-data/get-available-authentication-providers` in one place and `POST /register-data/authenticate-registrant/initiate` in the implementation checklist, but `POST /register-data/authenticate-registrant` (without `/initiate`) in the endpoint specification table — a minor inconsistency to flag.
- No error-handling, rate-limiting, or concurrent-authentication semantics are specified; these are gaps the entity/concept synthesis pass should note as open questions.
- The `AuthenticationSession` TTL mechanism (Redis or in-memory) is mentioned but its interface and failure modes are not specified.
