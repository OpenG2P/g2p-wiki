---
title: Audit Trail for Write Operations (Registry Design)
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
  - middleware
  - fastapi
  - change-request
  - intake-form
  - verification
  - security
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: a86272a392d50b0815f64dd8d0c41bddc467fe8ea42b0d332356a9ee33785904
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/design/audit-trail-for-write-operations
---
## Origin

GitBook design document at `gitbook/products/registry/registry/design/audit-trail-for-write-operations.md`, dated April 2026, describing a middleware-based audit trail approach for the OpenG2P Registry Gen2 system.

## Summary

This design document specifies how the OpenG2P Registry Gen2 should capture authenticated user identity for all write operations without requiring UI clients to transmit user IDs explicitly. The approach extends the existing `AuthMiddleware` to extract the OIDC `subject` claim from already-validated JWT tokens and store it in FastAPI request state; a `get_current_user_id()` dependency then injects this value into write-operation handlers. The design covers change-request, intake-form, and verification-log operations, and directly resolves an existing codebase TODO where the `add_verification()` service hardcodes `verified_by="system"`. Affected database tables are `G2PChangeRequest`, `G2PIntakeForm`, and the existing `G2PRegisterVerification`, with audit fields (`created_by`, `verified_by`, `approved_by` and their `_at` counterparts) populated server-side from the token.

## Key claims

- The `subject` claim in an OIDC/JWT token is the unique user identifier and is always present in a validated token; no additional validation of this field is needed.
- Existing `AuthMiddleware` already validates tokens and populates `request.state.auth_principal`; the design extends it to also set `request.state.user_id = auth_principal.subject`.
- A FastAPI dependency `get_current_user_id()` raises `HTTP 401` if `user_id` is absent from request state, providing defensive fail-fast behaviour.
- Write endpoints requiring user_id injection: `POST /change-request`, `PATCH /change-request/{id}/verify`, `PATCH /change-request/{id}/approve`, `POST /intake-form`, `PATCH /intake-form/{id}/verify`, `PATCH /intake-form/{id}/approve`, and `POST /verifications/add_verification`.
- `G2PRegisterVerification` already exists with all required audit columns (`verified_by`, `verified_at`, `verification_id`, `change_request_id`, `submission_id`, `is_approved`, `verification_observations`); no migration is needed for it.
- `G2PChangeRequest` and `G2PIntakeForm` may require new migrations to add `created_by`, `created_at`, `approved_by`, `approved_at` fields if not already present.
- The current `add_verification()` service hardcodes `verified_by="system"` with a TODO comment; the middleware design replaces this with the authenticated user's JWT subject.
- FastAPI's per-request `request.state` provides natural isolation — no cross-request leakage of user IDs under concurrent load.
- UI clients send zero additional data; user identity is always server-authoritative from the signed token.
- `G2PChangeRequest` and `G2PIntakeForm` track verification progress via `no_of_verifications_required` and `no_of_verifications_done` counters; `add_verification()` increments `no_of_verifications_done` on each call.

## Terminology introduced

- **AuthMiddleware** — existing FastAPI middleware that validates JWT tokens and populates `request.state.auth_principal`.
- **`auth_principal.subject`** — the OIDC subject claim; used as the canonical `user_id` throughout the audit trail.
- **`get_current_user_id()`** — proposed FastAPI dependency function that reads `user_id` from request state and raises 401 if absent.
- **`G2PRegisterVerification`** — database table that stores per-verification audit records for change requests and intake forms; supports multiple verifications per parent record.
- **`G2PChangeRequest`** — table representing a change request with lifecycle fields `created_by`, `verified_by`, `approved_by`.
- **`G2PIntakeForm`** — table representing an intake form submission with equivalent audit fields.
- **`no_of_verifications_required` / `no_of_verifications_done`** — counters on parent entities tracking multi-step verification progress.

## Cross-references

- OpenG2P Registry Gen2 (the system this design applies to)
- IAM service (Keycloak-based OIDC/OAuth2.0 provider that issues and signs JWT tokens)
- Change-request workflow within the registry
- Intake-form workflow within the registry
- Verification log / `add_verification` operation
- FastAPI dependency injection framework

## Notes for synthesis

- This is a design/specification document dated April 2026; it is unclear whether this design has been fully implemented in code at time of writing or is still a forward-looking specification. The implementation checklist items are unchecked `[ ]`, suggesting it was a planning document rather than a record of completed work.
- The document identifies a concrete pre-existing bug/TODO (`verified_by="system"` hardcoded) which may still be present in the actual codebase; entity synthesis should flag this as a known gap to verify.
- The document only covers write-operation endpoints listed explicitly; it does not address bulk ingest or any async/batch write paths — these may also need audit trail treatment.
- No mention of soft-delete or purge operations; those may also be write paths that require audit trail coverage but are not addressed here.
- The schema section lists column nullable constraints and types which could inform entity-level data model documentation for the registry, but the document itself notes that some migrations may still be needed, indicating the schema was not yet finalized.
