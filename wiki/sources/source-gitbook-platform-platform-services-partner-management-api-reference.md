---
title: 'API Reference: Partner Management'
type: source
slug: source-gitbook-platform-platform-services-partner-management-api-reference
sources:
  - gitbook/platform/platform-services/partner-management/api-reference.md
related:
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-partner-management
tags:
  - partner-management
  - api
  - keycloak
  - jwt
  - jwks
  - public-keys
  - signing
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: d4b315cec1319781a5c186a8e1578341e45dbdb0aecbf67f1b63d3400452688d
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/partner-management/api-reference
---
## Origin

GitBook page at `gitbook/platform/platform-services/partner-management/api-reference.md`, part of the OpenG2P platform services documentation.

## Summary

The Partner Management API is split across two backend services: `staff-portal-api` (admin endpoints under `/partners...`, requiring a Keycloak staff-realm JWT with the `partner_manager` role) and `partner-api` (public key-fetch endpoints under `/keys...`, requiring no authentication). The admin surface covers the full partner and key-request lifecycle — onboarding, key rotation, approval/rejection, and enable/disable. The public surface exposes active public keys per partner in raw PEM, individual kid, or JWKS format, with HTTP caching headers to support bounded rotation windows. A fail-closed contract governs all key-fetch endpoints: unknown, disabled, or key-less partners always return `PM-KEY-404` rather than an empty success.

## Key claims

- Interactive OpenAPI docs are served at `/docs` on each running service.
- `POST /partners/requests/onboarding` creates a partner in `created` state and a request in `created` state; keys may be supplied as PEM (`public_key`) or JWK (`jwk`), with `kid` and `algorithm` derived when omitted.
- `POST /partners/requests/key-update` supports key rotation and explicit revocation of existing kids via `revoke_kids`.
- `POST /partners/requests/{request_id}/approve` applies proposed keys and revocations; for onboarding requests, it also flips the partner status to `active`.
- Admin partner endpoints support listing (with status filter), detail, full key listing, append-only audit history, and disable/enable actions.
- `GET /keys/{partner_id}` and related endpoints (`/{kid}`, `/jwks.json`) are unauthenticated and return `Cache-Control: public, max-age=<n>` for caller-side caching.
- Fail-closed: unknown, disabled, or empty partners on the public key endpoints return `{ "code": "PM-KEY-404", ... }` — never an empty success.
- Error codes are structured with a `PM-` prefix namespace: `PM-KEY-400` (invalid key material), `PM-PRT-409` (duplicate partner), `PM-PRT-404` (partner not found), `PM-REQ-404`/`PM-REQ-409` (request not found / not open), `PM-JWK-502` (JWKS import failure), `PM-KEY-404` (key fetch fail-closed).
- `GET /ping` serves as the liveness/readiness probe for both services.

## Terminology introduced

- **staff-portal-api** — the backend component serving admin (`/partners...`) endpoints, gated by Keycloak staff-realm JWT.
- **partner-api** — the backend component serving public key-fetch (`/keys...`) endpoints with no authentication requirement.
- **staff-realm JWT** — Keycloak token from the staff realm carrying the `partner_manager` role, required for all admin endpoints.
- **`partner_manager` role** — Keycloak role granting access to the Partner Management admin API.
- **`revoke_kids`** — field in a key-update request specifying which existing key IDs to revoke as part of a rotation.
- **fail-closed** — the design contract where unavailable or unknown partners return an explicit error rather than an empty or partial success on public key endpoints.
- **JWKS** — JSON Web Key Set format; supported both as an import source (`jwks_url`) and as a key-fetch output (`/jwks.json`).

## Cross-references

- Keycloak (staff-realm IAM, JWT issuance, `partner_manager` role)
- G2P Bridge (named as an example partner in onboarding and key-update payloads, used for disbursement signing)
- OpenG2P Partner Management module (the broader service this API belongs to)
- MOSIP or other relying parties that would consume `/keys/{partner_id}/jwks.json` for signature verification

## Notes for synthesis

- The source documents a two-component split (`staff-portal-api` vs `partner-api`) but does not explain why they are separate services — the rationale (auth boundary, deployment topology, scaling) is not captured here. Entity synthesis should flag this as a gap.
- The `not_before` / `not_after` fields appear in the key-fetch response schema but are `null` in the example; it is unclear whether time-bounded keys are a supported feature or a placeholder. Flag for review.
- The audit endpoint (`GET /partners/{partner_id}/audit`) is described only as an "append-only ledger" with no detail on what events are recorded or the response shape. The entity page should note this as sparse.
- The `import_from_jwks_url` flag on onboarding (false in the example) suggests the service can fetch and import keys from a partner's own JWKS URL, but the flow for this path is not documented here — only the error code `PM-JWK-502` hints at it.
