---
title: Consent Lifecycle API (GitBook)
type: source
slug: source-gitbook-consent-management-api-consent-lifecycle-api
sources:
  - gitbook/consent-management/api/consent-lifecycle-api.md
related:
  - concept-consent-management
tags:
  - consent-management
  - api
  - consent-lifecycle
  - oidc
  - origination
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 8e54f7a4d8cdfdb0bcddf88062318df4ccf0052a5cf8ed8baba9c77ca01c2364
source_urls:
  - 'https://docs.openg2p.org/latest/consent-management/api/consent-lifecycle-api'
---
## Origin

GitBook page at `gitbook/consent-management/api/consent-lifecycle-api.md`, part of the Consent Management API reference section.

## Summary

This source documents the Consent Lifecycle API — the origination flow through which OpenG2P collects consent directly from subjects. It covers five lifecycle endpoints under base path `/consent/v1`: creating a pending consent request, binding an OIDC authentication context, approving (granting scopes), denying, and revoking consent. Authentication uses origination client credentials for most steps, with the subject's OIDC ID token required for the authenticate and approve steps. Expiry is handled automatically by a scheduled job, not via an API endpoint.

## Key claims

- The API follows a secondary **origination** flow, distinct from a delegation or federation flow.
- A consent request is created as `pending` and validated against partner policy at creation time; requests that can never be satisfied (scope or validity violations) are rejected immediately with `422`.
- The `authenticate` step binds an OIDC ID token to the request; the CM validates the token signature against the IdP JWKS and stores only the token hash, not the raw token.
- The `approve` step requires an existing auth context; the subject may grant a subset of `requested_scopes`, and the CM further intersects with partner policy to produce `effective_data_scopes`.
- Approval produces both a signed consent artefact and a receipt; denial produces neither.
- Revocation is append-only — a revocation record is written and notifications are enqueued; it returns `409` if the consent is already revoked or expired.
- Consent status values are: `pending`, `approved`, `denied`, `expired`, `active`, `revoked`.
- Expiry is automatic (scheduled job) and also lazily enforced at validation time; there is no explicit expiry endpoint.

## Terminology introduced

- **Origination flow** — the flow where OpenG2P collects consent directly from a subject (as opposed to federation or delegation).
- **Auth context / `auth_context_id`** — a stored record binding a validated OIDC ID token to a consent request; only the token hash is persisted.
- **Consent artefact** — the signed artefact issued upon approval, identified by `consent_id`.
- **Receipt / `receipt_id`** — a receipt issued alongside the consent artefact at approval.
- **`effective_data_scopes`** — the scopes actually granted, computed as the intersection of the subject's `granted_scopes` and the partner's policy.
- **`scope_exceeds_policy` / `validity_exceeds_policy`** — error codes returned when a consent request cannot be satisfied under the partner's policy.

## Cross-references

- Consent Management module (the service implementing this API)
- Subject API (separate API surface for subjects to revoke their own consents)
- Consent lifecycle design page (`consent-management/design/consent-lifecycle.md`)
- Partner policy (referenced as the upstream constraint applied at request creation and scope intersection)
- OIDC Identity Provider / JWKS (external dependency for token validation)

## Notes for synthesis

- The revocation endpoint path uses the full prefix `POST /consent/v1/consents/{consent_id}/revoke`, which differs structurally from the other endpoints under `/consent-requests/`; this asymmetry is worth flagging when building an entity page for the Consent Management service.
- The source does not describe who the "origination client" is or how those credentials are provisioned — a gap for the entity synthesis pass.
- The distinction between `status: active` (returned at approval) and `status: approved` (listed in the GET response statuses) may represent a naming inconsistency in the source; synthesis should verify against other CM sources.
