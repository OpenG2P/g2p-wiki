---
title: 'Audit Trail for Write Operations: JWT User ID Capture'
type: source
slug: >-
  source-gitbook-products-registry-registry-design-audit-trail-for-write-operations
sources:
  - >-
    gitbook/products/registry/registry/design/audit-trail-for-write-operations.md
related: []
tags:
  - registry
  - audit-trail
  - security
  - jwt
  - fastapi
  - middleware
  - gen2
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: e7138453aa1569be7333e80d27b20d67baa048194bff9b2d7637085998eee471
---
## Origin

GitBook design document at `gitbook/products/registry/registry/design/audit-trail-for-write-operations.md`, dated April 2026, covering the OpenG2P Registry Gen2 system.

## Summary

This document specifies a middleware-based approach for the OpenG2P Registry Gen2 system to automatically capture the authenticated user's identity from JWT access tokens and inject it into all write operations for audit purposes. The design extends the existing `AuthMiddleware` to extract the `subject` claim from validated OIDC tokens and store it in FastAPI request state, then exposes it via a dependency (`get_current_user_id()`) that write-endpoint handlers consume. This eliminates the need for UI clients to transmit `user_id` explicitly, preventing client-side spoofing and centralising audit logic. A specific motivation is fixing a known `TODO` in `G2PRegisterVerificationService.add_verification()` where `verified_by` is currently hardcoded to `"system"` instead of the actual authenticated user.

## Key claims

- The `user_id` is sourced from the OIDC `subject` claim in the JWT, which is guaranteed present in all validated tokens.
- The existing `AuthMiddleware` already validates JWT tokens and populates `request.state.auth_principal`; the design extends it to also set `request.state.user_id`.
- Six write endpoints require modification: create/verify/approve for both change requests and intake forms, plus the add-verification endpoint.
- The `G2PRegisterVerificationService.add_verification()` method currently hardcodes `verified_by="system"` (a known TODO); this design fixes it by injecting the real user ID from the JWT.
- The `G2PRegisterVerification` table already has the correct schema (`verified_by`, `verified_at`, etc.) — no migration is needed for it; migrations may be needed for `G2PChangeRequest` and `G2PIntakeForm` audit fields.
- FastAPI's per-request `request.state` provides natural isolation — no cross-request leakage of user identity.
- The `get_current_user_id()` dependency raises HTTP 401 if `user_id` is absent from request state, failing fast on middleware misconfiguration.
- Audit fields tracked across affected models: `created_by`, `created_at`, `verified_by`, `verified_at`, `approved_by`, `approved_at`.
- The `G2PRegisterVerification` table allows multiple verification records per change request or intake form; parent entities track `no_of_verifications_required` and `no_of_verifications_done`.

## Terminology introduced

- **AuthMiddleware** — existing FastAPI middleware that validates JWT tokens and populates `request.state.auth_principal`.
- **`auth_principal.subject`** — the OIDC subject claim used as the canonical user identifier.
- **`get_current_user_id()`** — proposed FastAPI dependency that reads `user_id` from request state for injection into write handlers.
- **G2PChangeRequest** — Registry Gen2 model representing a change request, with audit fields `created_by`, `verified_by`, `approved_by`.
- **G2PIntakeForm** — Registry Gen2 model representing an intake form submission, parallel audit structure to G2PChangeRequest.
- **G2PRegisterVerification** — existing table storing per-verification audit records, keyed by `verification_id` (UUID).
- **`verified_by`** — field on `G2PRegisterVerification` that records which authenticated user performed a verification.

## Cross-references

- OpenG2P Registry Gen2 system
- FastAPI framework (dependency injection, request state)
- IAM service (OIDC/OAuth2.0 token issuance and validation)
- Change management / change request workflow
- Intake form workflow
- Verification log / audit log subsystem

## Notes for synthesis

- This is a design document, not a record of completed implementation; the implementation checklist items are all unchecked, so the described pattern may not yet be deployed.
- The document explicitly identifies a pre-existing `TODO` in `add_verification()` with hardcoded `verified_by="system"` — synthesis of entity pages for the Registry should flag this as a known gap pending resolution.
- No contradiction with other sources identified, but the document is self-contained and does not cross-reference other design documents in the registry.
- The scope is Registry Gen2 specifically; applicability to other OpenG2P modules is not addressed.
