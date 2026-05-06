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
  - jwt
  - authentication
  - fastapi
  - middleware
  - write-operations
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: e7138453aa1569be7333e80d27b20d67baa048194bff9b2d7637085998eee471
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/audit-trail-for-write-operations
---
## Origin

GitBook design document at `gitbook/products/registry/registry/design/audit-trail-for-write-operations.md`, dated April 2026, describing a middleware-based approach for capturing `user_id` from JWT access tokens in OpenG2P Registry Gen2 write operations.

## Summary

This document specifies a four-layer implementation strategy to automatically extract `user_id` from the OIDC `subject` claim of validated JWT tokens and inject it into all write operations in the Registry Gen2 system. The approach extends the existing `AuthMiddleware` to populate `request.state.user_id`, then exposes it via a FastAPI dependency (`get_current_user_id()`) injected into change-request, intake-form, and verification endpoints. The service layer stores the injected user ID in `created_by`, `verified_by`, and `approved_by` audit fields on three database tables. A primary motivation is resolving an existing codebase TODO where `G2PRegisterVerificationService.add_verification()` hardcodes `verified_by="system"` instead of recording the authenticated user.

## Key claims

- The `user_id` is sourced from the `subject` claim of the OIDC JWT token, which is guaranteed present in all validated tokens; the UI never sends `user_id` explicitly.
- The existing `AuthMiddleware` already validates JWT tokens and populates `request.state.auth_principal`; this design extends it to also set `request.state.user_id`.
- Eight write endpoints require the new dependency: `POST /change-request`, `PATCH /change-request/{id}/verify`, `PATCH /change-request/{id}/approve`, `POST /intake-form`, `PATCH /intake-form/{id}/verify`, `PATCH /intake-form/{id}/approve`, and `POST /verifications/add_verification`.
- The `G2PRegisterVerification` table already has the correct schema (`verified_by`, `verified_at`, etc.) and requires no migration; the `G2PChangeRequest` and `G2PIntakeForm` tables may need new audit columns (`created_by`, `created_at`, `approved_by`, `approved_at`).
- FastAPI's per-request `request.state` provides natural isolation, preventing cross-request user ID leakage under concurrency.
- The design eliminates client-side user ID spoofing because the user ID is always derived from a server-validated, IAM-signed JWT.
- The existing `add_verification()` service hardcodes `verified_by="system"` with a TODO comment; this design replaces that with the JWT-sourced user ID.

## Terminology introduced

- **AuthMiddleware** — existing Registry middleware that validates JWT tokens and populates `request.state.auth_principal`.
- **`get_current_user_id()`** — new FastAPI dependency that reads `user_id` from request state, raising HTTP 401 if absent.
- **`request.state.user_id`** — request-scoped slot where the middleware stores the extracted user ID.
- **`subject` claim** — OIDC JWT claim used as the unique user identifier; maps to `auth_principal.subject` in the existing infrastructure.
- **G2PChangeRequest** — database model for change requests; receives `created_by`, `verified_by`, `approved_by` audit fields.
- **G2PIntakeForm** — database model for intake form submissions; same audit fields as G2PChangeRequest.
- **G2PRegisterVerification** — existing verification log table; each row records one verification event including `verified_by`.
- **`no_of_verifications_required` / `no_of_verifications_done`** — counter fields on G2PChangeRequest and G2PIntakeForm tracking verification progress.

## Cross-references

- OpenG2P Registry Gen2 system (the system being modified)
- IAM service (OIDC/OAuth2.0 token issuer and validator)
- FastAPI framework (dependency injection and request state mechanism)
- G2PChangeRequest, G2PIntakeForm, G2PRegisterVerification database models
- Change Management design (related audit design document referenced implicitly by shared table structures)

## Notes for synthesis

- This document is a design specification, not confirmed implemented code; the implementation checklist items are marked unchecked, so synthesis passes should treat this as planned architecture until corroborated by repository source files.
- The document explicitly states an existing TODO (`verified_by="system"`) in the codebase, which is a concrete gap to verify against the actual repo.
- No migration is said to be needed for `G2PRegisterVerification`, but migrations may be required for `G2PChangeRequest` and `G2PIntakeForm`; the exact current schema is not confirmed in this document.
- The document does not specify which repository or package path contains `AuthMiddleware` or the service classes — cross-reference with repo source pages to locate canonical paths.
