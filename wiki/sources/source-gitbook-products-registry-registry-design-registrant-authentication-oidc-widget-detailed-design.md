---
title: Registrant Authentication via OIDC Widget — Detailed Design
type: source
slug: >-
  source-gitbook-products-registry-registry-design-registrant-authentication-oidc-widget-detailed-design
sources:
  - >-
    gitbook/products/registry/registry/design/registrant-authentication-oidc-widget/detailed-design.md
related:
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-ui-widgets
tags:
  - registry
  - authentication
  - oidc
  - oauth2
  - gen2
  - design
  - keycloak
  - esignet
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 6bd781728ed14b8c2464f48271bd774667e932046532e7d1f5d125c4fd4b21c4
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/registrant-authentication-oidc-widget/detailed-design
---
## Origin

GitBook design document at `gitbook/products/registry/registry/design/registrant-authentication-oidc-widget/detailed-design.md`, dated 2026-04-10, describing the pre-implementation detailed design for Registrant Authentication in OpenG2P Registry Gen2.

## Summary

This document specifies the design for a staff-facilitated registrant authentication feature in OpenG2P Registry Gen2, which reuses OIDC/OAuth2.0 infrastructure from the IAM service but operates independently from user login. Staff initiate authentication on behalf of a registrant (farmer, vehicle owner, etc.) from within the registry portal; the system supports multiple pluggable authentication providers (Keycloak, eSignet) selectable per register. Authentication results are stored as long-term database records with an explicit expiry (default 2 years), a full audit trail, and encrypted user claims. A mixin-based ORM design (`G2PRegisterAuthentication`) lets domain registers opt into authentication fields without modifying the core `G2PRegister` model. Celery beat tasks periodically detect approaching expiries and dispatch notifications to registrants via SMS or email.

## Key claims

- Registrant authentication is **staff-initiated**, not self-service; a staff member opens a registrant's record and triggers the widget.
- The feature reuses IAM core libraries (`OidcClient`, `TokenValidatorService`, `AdapterFactory`) as imported dependencies rather than reimplementing OIDC logic.
- Authentication is tied to a registrant's `internal_record_id`, not to a user session, and is stored in the registry database.
- Multiple active providers can exist for the same register simultaneously (e.g., Keycloak password+OTP and eSignet biometric); registrants choose via a dropdown widget.
- The `G2PRegistrantAuthenticationProvider` table stores per-provider OIDC endpoints, client credentials, adapter name, and display order; `client_secret` is stored encrypted.
- The `G2PRegistrantAuthentication` table is an append-only audit trail capturing every authentication attempt (PENDING / COMPLETED / FAILED / EXPIRED), the staff initiator, timestamps, encrypted user claims, authentication method, claim verifications, and a SHA-256 hash of the token.
- Actual tokens are never stored; only a SHA-256 hash (`token_hash`) is persisted as proof of authentication.
- `G2PRegisterAuthentication` is an abstract SQLAlchemy mixin; domain registers (e.g., `G2PRegisterFarmer`) opt in by extending both `G2PRegister` and `G2PRegisterAuthentication`, which adds denormalised authentication-tracking columns to the domain table.
- `G2PRegisterDefinition` is extended with `requires_registrant_authentication`, `registrant_authentication_validity_days` (default 730), and `registrant_re_auth_warning_days_before` (default 30).
- Authentication validity defaults to 2 years; a Celery beat producer runs hourly to find registrants whose authentication expires within the configured warning window, then queues `registrant_authentication_expiry_notifier` tasks.
- PKCE, nonce, state, and at_hash are used for OAuth2 security; the callback endpoint is `/registrant-auth/callback` and requires no auth (standard OAuth2 redirect).
- The Keycloak adapter extracts `authentication_method` from the `acr` claim; the eSignet adapter extracts it from the `amr` claim and verified attributes from `verified_attributes`.
- Staff portal API enforces permission annotations: `registrantAuthentication:view` for read endpoints and `registrantAuthentication:initiate` for the initiation endpoint.
- `AuthenticationSession` (state, nonce, code_verifier, provider_id) has a TTL of 5 minutes and can be backed by Redis or in-memory storage.
- The design status is **pre-implementation**; no Alembic migrations or tests have been written yet as of the document date (2026-04-10).

## Terminology introduced

- **Registrant Authentication** — staff-facilitated identity verification of a registrant (beneficiary/farmer/etc.) stored as a long-lived database record, distinct from user login.
- **G2PRegistrantAuthenticationProvider** — ORM model for a configured OIDC/OAuth2 provider available to a register for registrant authentication.
- **G2PRegistrantAuthentication** — ORM audit-trail record for a single authentication attempt, including status, claims, method, and expiry.
- **G2PRegisterAuthentication** — abstract SQLAlchemy mixin that domain registers extend to inherit authentication-tracking fields (`last_authentication_id`, `authentication_expiry_at`, etc.).
- **AuthenticationSession** — short-lived (5 min TTL) in-memory or Redis object holding PKCE state, nonce, code_verifier, and provider_id during the OAuth2 flow.
- **authentication_method** — adapter-extracted label for how the registrant authenticated (e.g., `password`, `otp`, `biometric_fingerprint`, `face_recognition`).
- **claim_verifications** — adapter-extracted JSON map of which claims were verified by the provider (e.g., `{email_verified: true, phone_verified: true}`).
- **token_hash** — SHA-256 hash of the received ID token, stored as non-repudiation proof without exposing the token itself.
- **registrant_authentication_expiry_beat_producer** — Celery beat task that runs hourly to find expiring authentications and queue notifier tasks.
- **registrant_authentication_expiry_notifier** — Celery worker task that sends SMS/email re-authentication warnings to registrants.
- **RegistrantAuthenticationWidget** — React UI widget in the staff portal supporting provider dropdown, authentication initiation popup/iframe, and status display.
- **adapter_name** — string key used to look up the OIDC adapter class (e.g., `"keycloak"`, `"esignet"`, `"custom"`).

## Cross-references

- OpenG2P Registry Gen2 core (`openg2p-registry-gen2-core`) — home of models, service, and controller service.
- IAM service — source of `OidcClient`, `TokenValidatorService`, and `AdapterFactory` reused as dependencies.
- Keycloak — supported OIDC provider via the Keycloak adapter.
- eSignet (MOSIP e-Signet) — supported OIDC provider via the eSignet adapter; uses `private_key_jwt_keymanager` token endpoint auth and integrates with KeyManager for signing.
- G2P NotificationService — used by the expiry notifier to dispatch SMS and email messages.
- Staff portal API (`openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api`) — hosts the authentication controller endpoints.
- Registry Gen2 UI widgets (`openg2p-registry-gen2-ui-widgets`) — contains `RegistrantAuthenticationWidget` and `RegistrantAuthenticationStatusWidget`.
- `G2PRegisterFarmer` in `openg2p-registry-farmer-extension` — example domain register used to illustrate mixin inheritance.
- Celery Beat — used for the periodic expiry-detection producer task.
- Redis — optional backend for `AuthenticationSession` storage.
- Alembic — migration tool referenced for new table creation and domain-register column additions.

## Notes for synthesis

- The document is explicitly **pre-implementation** (status: "Design / Pre-implementation", date 2026-04-10); none of the described models, migrations, services, endpoints, or tests exist in code yet. Entity pages should reflect this state and not treat the design as shipped functionality.
- Section numbering contains a duplicate: the document has two sections labelled "13" (one for the comparison table, one for database migrations). This is a typo in the source; synthesis should not infer structural significance from the duplicate heading.
- The `GET /register-data/get-available-authentication-providers` endpoint is listed with a `GET` method in the flow description but the implementation checklist uses `POST /register-data/authenticate-registrant/initiate` (slightly different path). There is a minor path inconsistency between the narrative (`POST /register-data/authenticate-registrant`) and the checklist (`POST /register-data/authenticate-registrant/initiate`). Flag if building an entity page for the API surface.
- The mixin design assumes domain registers are known at migration time; the document does not describe a mechanism for registering new domain extensions dynamically.
- Encryption key management for `user_claims` is described only abstractly ("environment or KeyVault"); no specific key rotation or envelope encryption scheme is specified.
- The document states the IAM adapters are "identical to user login adapters" and "reused as-is," yet defines additional methods (`get_authentication_method`, `get_claim_verifications`) not present in user-login adapters — this implies subclassing or augmentation, not pure reuse.
- No rate-limiting or lockout policy for failed authentication attempts is described.
