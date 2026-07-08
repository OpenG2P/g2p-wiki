---
title: Audit Trail for Write Operations — Capture user_id from JWT Access Token
type: source
slug: >-
  source-gitbook-products-registry-registry-design-audit-trail-for-write-operations
sources:
  - >-
    gitbook/products/registry/registry/design/audit-trail-for-write-operations.md
related:
  - entity-iam-service
  - entity-openg2p-iam-service
tags:
  - registry
  - audit-trail
  - security
  - iam
  - fastapi
  - jwt
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: e7138453aa1569be7333e80d27b20d67baa048194bff9b2d7637085998eee471
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/audit-trail-for-write-operations
---
## Origin

GitBook design document at `gitbook/products/registry/registry/design/audit-trail-for-write-operations.md`, dated April 2026, specifying the middleware approach for injecting authenticated user identity into all Registry Gen2 write operations.

## Summary

This document specifies a four-layer design for automatically capturing the authenticated user's identity (extracted from the JWT `subject` claim) and injecting it into every write operation in the OpenG2P Registry Gen2 system. The pattern extends the existing `AuthMiddleware` to store `user_id` in request state, exposes it via a FastAPI dependency (`get_current_user_id`), threads it through endpoint handlers, and persists it in `created_by`, `verified_by`, and `approved_by` audit fields on the affected tables. A key motivation is fixing an existing TODO in the codebase where `G2PRegisterVerificationService.add_verification()` hardcodes `verified_by="system"`. The design requires no UI changes — the token already sent is sufficient — and relies entirely on the IAM service's JWT signature as the trust boundary.

## Key claims

- The JWT `subject` claim is the authoritative source of `user_id`; it is guaranteed present in all validated OIDC tokens and cannot be forged without the IAM private key.
- The existing `AuthMiddleware` already validates tokens and populates `request.state.auth_principal`; the design extends it to also set `request.state.user_id = auth_principal.subject`.
- A single FastAPI dependency `get_current_user_id()` reads from request state and raises HTTP 401 if absent, providing a single point of control for all write endpoints.
- Seven write endpoints require modification: three on change-requests (create, verify, approve), three on intake-forms (create, verify, approve), and one on verifications (`POST /verifications/add_verification`).
- The `G2PRegisterVerification` table already exists with the correct schema (including `verified_by`, `verified_at`); no migration is needed for it.
- `G2PChangeRequest` and `G2PIntakeForm` may require new migration columns for `created_by`, `created_at`, `approved_by`, and `approved_at` if not already present.
- FastAPI's per-request state object provides natural request-scope isolation with no cross-request leakage.
- The design fixes a confirmed existing TODO: `verified_by="system"` hardcoded in `add_verification()` is replaced by the JWT-sourced `user_id`.

## Terminology introduced

- **AuthMiddleware** — existing middleware component that validates JWT tokens and populates `request.state.auth_principal`.
- **`auth_principal.subject`** — the OIDC subject claim on the validated token object, used as `user_id`.
- **`get_current_user_id()`** — the FastAPI dependency function that surfaces `user_id` from request state to endpoint handlers.
- **`G2PRegisterVerification`** — the verification log table; stores one record per verification event with `verified_by` as the audit actor field.
- **`no_of_verifications_required` / `no_of_verifications_done`** — counter fields on parent entities (`G2PChangeRequest`, `G2PIntakeForm`) tracking verification progress.

## Cross-references

- OpenG2P Registry Gen2 core (the FastAPI application hosting these endpoints)
- IAM service (Keycloak/OIDC) for JWT issuance and signature validation
- `G2PChangeRequest`, `G2PIntakeForm`, `G2PRegisterVerification` database models
- Change-request and intake-form service classes (`ChangeRequestService`, `IntakeFormService`, `AddVerificationService`)

## Notes for synthesis

- The document is a design spec, not a record of completed implementation; the checklist format implies the work was planned but may or may not be merged as of the document date (April 2026). Entity pages should treat this as intended design, not confirmed deployed state, unless cross-referenced against repo code.
- The spec assumes `G2PChangeRequest` audit fields (`created_by`, `approved_by`, etc.) may not yet exist in the schema — migrations are listed as conditional ("if not already present"). This ambiguity should be resolved by checking migration files in `raw/repos/`.
- No contradiction with other known sources, but the hardcoded `verified_by="system"` TODO confirms the audit trail was incomplete in earlier code — entity pages covering Registry Gen2 should note this gap was identified and addressed here.
