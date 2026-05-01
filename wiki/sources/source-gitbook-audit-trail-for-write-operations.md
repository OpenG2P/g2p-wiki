---
title: Audit Trail for Write Operations — JWT User ID Capture
type: source
slug: source-gitbook-audit-trail-for-write-operations
sources: [gitbook/products/registry/registry/design/audit-trail-for-write-operations.md]
related: []
tags: [registry, audit-trail, jwt, fastapi, iam, gen2, write-operations, security]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook design document at `gitbook/products/registry/registry/design/audit-trail-for-write-operations.md`, dated April 2026, covering the Registry Gen2 system.

## Summary

This document specifies a middleware-based design for automatically capturing the authenticated user's identity from JWT access tokens and injecting it into all write operations in the OpenG2P Registry Gen2 system. The approach extends the existing AuthMiddleware to extract the `subject` claim from validated OIDC tokens, stores it in FastAPI request state, and exposes it via a reusable dependency (`get_current_user_id`) that all write-operation endpoints consume. The design eliminates the need for UI clients to transmit user IDs explicitly, prevents client-side user ID spoofing, and populates `created_by`, `verified_by`, and `approved_by` audit fields on database records. A critical motivator is fixing an existing hardcoded `verified_by="system"` TODO in `G2PRegisterVerificationService.add_verification()`.

## Key claims

- The Registry Gen2 already has an `AuthMiddleware` that validates JWT tokens and populates `request.state.auth_principal`; this design extends it to also set `request.state.user_id` from `auth_principal.subject`.
- The OIDC `subject` claim is guaranteed present in all validated tokens and is the canonical user identifier; no additional validation of the extracted value is required.
- The `get_current_user_id()` FastAPI dependency reads `request.state.user_id` and raises HTTP 401 if missing, failing fast rather than silently corrupting audit records.
- Six write endpoints require modification: create/verify/approve on both `/change-request` and `/intake-form`, plus the critical `POST /verifications/add_verification`.
- The existing `G2PRegisterVerification` table already contains all required audit fields (`verified_by`, `verified_at`, `change_request_id`, `submission_id`, etc.) and needs no new migration.
- `G2PChangeRequest` and `G2PIntakeForm` may need new `created_by`, `created_at`, `approved_by`, `approved_at` columns added via migration if not already present.
- FastAPI's per-request `request.state` provides natural isolation guarantees — no cross-request leakage under concurrency.
- The design is explicitly backwards-compatible: non-authenticated endpoints and read operations are unaffected.
- The current codebase contains a TODO at `G2PRegisterVerificationService.add_verification()` where `verified_by` is hardcoded to `"system"`; this middleware resolves it.

## Terminology introduced

- **AuthMiddleware** — existing middleware in Registry Gen2 that validates JWT tokens and populates `request.state.auth_principal`.
- **auth_principal.subject** — the OIDC subject claim on the validated token object; used as the canonical user identifier for audit fields.
- **get_current_user_id()** — the new FastAPI dependency function that extracts user ID from request state for injection into write-operation handlers.
- **G2PRegisterVerification** — existing database table storing the audit log of all verifications performed on change requests and intake forms.
- **G2PChangeRequest** — database model representing a change request in the registry workflow.
- **G2PIntakeForm** — database model representing an intake form submission in the registry workflow.
- **verified_by / created_by / approved_by** — audit trail string fields on registry database models, populated from the JWT subject claim by this design.

## Cross-references

- OpenG2P Registry Gen2 (the system this design applies to)
- IAM Service (OIDC/OAuth2.0 token generation and validation)
- FastAPI framework (dependency injection, request state)
- MOSIP or equivalent IAM provider (implied by OIDC/OAuth2.0 references)
- Change Request workflow (create, verify, approve lifecycle)
- Intake Form workflow (create, verify, approve lifecycle)
- Verification Log (`G2PRegisterVerification` table, `add_verification` service method)

## Notes for synthesis

- The document is a design specification, not a description of already-shipped code; the implementation checklist is presented as pending (all checkboxes unchecked). Entity pages for Registry Gen2 should reflect this as a planned/in-progress design as of April 2026, not a completed feature.
- The document explicitly identifies an existing TODO (`verified_by="system"`) in the live codebase, indicating the audit trail for verifications is currently incomplete in production.
- No mention is made of soft-delete or immutability guarantees at the database level for audit records; the document notes the audit trail is "tamper-evident if properly protected at the database level" without specifying how that protection is implemented.
- The document does not address what happens to audit fields when operations are performed by automated/system processes that do not carry a JWT token (e.g., batch jobs, scheduled tasks); this is a gap worth flagging in entity synthesis.
- The checklist conflates "approve_at" (typo present in source: `approved_at` field listed as `approved_by` and `approved_at` correctly elsewhere) — minor inconsistency in the source, not a substantive contradiction.
