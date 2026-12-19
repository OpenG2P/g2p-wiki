---
title: 'Partner Management: Testing'
type: source
slug: source-gitbook-platform-platform-services-partner-management-testing
sources:
  - gitbook/platform/platform-services/partner-management/testing.md
related: []
tags:
  - partner-management
  - testing
  - pytest
  - smoke-test
  - ui
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 2f554e6bd747634bfdd476a59cf1581850c6447442e2db785b194cd869d7aa50
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/partner-management/testing
---
## Origin

GitBook page at `gitbook/platform/platform-services/partner-management/testing.md`, part of the Partner Management service documentation.

## Summary

This source describes the three testing surfaces for the Partner Management service: an automated pytest suite, a manual smoke test, and a UI build check. The pytest suite runs against SQLite (no Postgres required), is executed by the `test` GitHub workflow, and covers key-service cryptography, the full partner lifecycle, key rotation, disable/enable, rejection, policy management, and input validation. A manual smoke test procedure walks the core onboarding-to-approval flow with auth disabled via `COMMON_AUTH_ENABLED=false`. The UI can be verified with `npm run build` for a type-check and compile pass, or `npm run dev` for a full runtime check requiring live IAM and Partner Management API URLs.

## Key claims

- The pytest suite lives at `core/api/tests` and uses SQLite via `aiosqlite` — no Postgres dependency for test runs.
- The `test` GitHub Actions workflow executes the suite.
- Key service tests cover algorithm inference (RS256, ES256, EdDSA), kid defaulting to fingerprint, and rejection of private keys, weak RSA, algorithm mismatch, and malformed input, plus JWKS rendering.
- Lifecycle tests assert the state machine: onboarding → `created` (keys not served) → approve → `active` (keys served); duplicate onboarding is rejected.
- Rotation tests verify that a revoked key is retained in storage but no longer served via fetch or JWKS.
- Disable/enable tests assert fail-closed behaviour: disabled partners return `404` on both key fetch and JWKS.
- Rejection tests assert that a decided (rejected) onboarding request cannot be subsequently approved.
- Policy tests cover version sequencing (approval activates version 1; rejection marks policies `rejected`), one-pending-change-per-policy-key enforcement (error code `PM-POLICY-409`), audit events, and field validation (scopes vs use cases, `name@major` format, algorithm allow-list, fetch type, ISO-8601 durations).
- Validation tests assert that `GET /metadata` lists allowed values, and that unsupported/wrong-case algorithms, malformed `partner_id`/`kid`, non-http(s) `jwks_url`, unknown/already-revoked `revoke_kids`, and unknown status/request-type filters are all rejected.
- The manual smoke test requires setting `COMMON_AUTH_ENABLED=false` and `PARTNER_MANAGER_DB_DATASOURCE=sqlite+aiosqlite:///./pm.db` in `.env`.
- The UI build (`npm run build`) type-checks and compiles all routes without needing a live backend; `npm run dev` requires `IAM_URL` and `PARTNER_MANAGEMENT_API_URL`.

## Terminology introduced

- **kid** — key identifier; defaults to the key's fingerprint when not supplied explicitly.
- **JWKS** — JSON Web Key Set endpoint serving active public keys for a partner.
- **PM-POLICY-409** — error code for a duplicate pending policy change request (one pending change per policy key enforced).
- **`name@major`** — policy naming convention enforced by field validation.
- **`created` / `active` / `rejected`** — partner lifecycle states visible in test assertions.

## Cross-references

- Partner Management API (`core/api`)
- Partner Management UI (`ui/`)
- GitHub Actions `test` workflow
- `openg2p-fastapi-common` packages (three packages required as test dependencies)
- OpenG2P IAM service (required at runtime for `npm run dev`, bypassed via `COMMON_AUTH_ENABLED=false` for smoke testing)

## Notes for synthesis

- The test suite doubles as a behavioural specification: the coverage list is the most precise description of Partner Management's intended state machine and validation rules available in the sources. Entity synthesis should treat it as authoritative for lifecycle states and error codes.
- The `PM-POLICY-409` error code is defined behaviourally here but may also appear in API error-response schemas; synthesis should cross-check against any OpenAPI spec source for Partner Management.
- The smoke test omits the Keycloak/IAM layer entirely — synthesis should note that auth enforcement is a runtime concern separate from the core business logic tested here.
