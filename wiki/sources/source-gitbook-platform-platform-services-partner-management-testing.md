---
title: 'Partner Management: Testing'
type: source
slug: source-gitbook-platform-platform-services-partner-management-testing
sources:
  - gitbook/platform/platform-services/partner-management/testing.md
related:
  - entity-partner-management
tags:
  - partner-management
  - testing
  - pytest
  - api
  - keys
  - jwks
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 579d49c3579d0933bf3419a9296e0b27ecbbbefcaa47402d8145553d9d03b72a
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/partner-management/testing
---
## Origin

GitBook page at `gitbook/platform/platform-services/partner-management/testing.md`, documenting the test suite and manual smoke-test procedure for the OpenG2P Partner Management API.

## Summary

The Partner Management API ships a pytest suite under `core/api/tests` that runs against SQLite (no Postgres dependency) and is triggered by a GitHub Actions `test` workflow. Tests cover key algorithm inference, partner lifecycle transitions (onboarding → approved → active), key rotation, disable/enable toggling, and rejection rules. A manual smoke-test procedure is documented for running the API locally with auth disabled, exercising the full onboarding-to-key-fetch flow via raw HTTP calls. The UI can also be built and run locally given IAM and API URL environment variables.

## Key claims

- The pytest suite requires `aiosqlite` and `greenlet` in addition to the API package and `openg2p-fastapi-common` packages; SQLite is used as the test database (no Postgres needed).
- Key service tests cover algorithm inference for RS256, ES256, and EdDSA; `kid` defaulting to key fingerprint; and rejection of private keys, weak RSA, algorithm mismatches, and malformed input, plus JWKS rendering.
- Lifecycle tests assert that a newly onboarded partner enters `created` state with keys not yet served, and transitions to `active` (keys served) only after approval.
- Rotation tests verify that a revoked key is retained in the store but no longer included in JWKS responses.
- Disable/enable tests assert that a disabled partner fails closed on both direct key fetch and JWKS endpoints (returns `404`).
- Rejection tests assert that a rejected onboarding request is never served, and a decided request cannot subsequently be approved.
- The manual smoke test runs the API with `COMMON_AUTH_ENABLED=false` and a SQLite datasource, exercising onboarding → `404` key fetch → approval → `200` key fetch + JWKS → disable → `404` key fetch again.
- The UI build (`npm run build`) type-checks and compiles all routes; `npm run dev` requires `IAM_URL` and `PARTNER_MANAGEMENT_API_URL` environment variables.

## Terminology introduced

- **kid** — key identifier, defaults to the key fingerprint in the Partner Management API.
- **JWKS** — JSON Web Key Set endpoint served per partner at `/keys/<partner_id>/jwks.json`.
- `created` state — partner onboarded but not yet approved; keys are not served.
- `active` state — partner approved; keys are served via fetch and JWKS endpoints.
- **fail-closed** — disabled partners return `404` on all key endpoints rather than returning stale data.

## Cross-references

- Partner Management API (`openg2p-partner-management`)
- `openg2p-fastapi-common` packages (shared FastAPI base for OpenG2P services)
- GitHub Actions `test` workflow for the partner management repository
- Keycloak (referenced as the IAM dependency required for `npm run dev`)

## Notes for synthesis

- The `created` → `active` lifecycle state transition is confirmed here with test-level precision; entity synthesis for partner management should capture this state machine.
- The fail-closed behaviour on disable (returning `404` rather than an error code like `403`) is a non-obvious design choice worth capturing in the entity page.
- The fact that revoked keys are retained (not deleted) is a notable data model decision — the store is append-only for audit purposes even for revoked entries.
