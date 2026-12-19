---
title: Partner Management — API Reference
type: source
slug: source-gitbook-platform-platform-services-partner-management-api-reference
sources:
  - gitbook/platform/platform-services/partner-management/api-reference.md
related: []
tags:
  - partner-management
  - api-reference
  - consent
  - keys
  - policies
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: bd5cae6a97e026a7c7d22d993f6c04ca771400fe97d68e772402c096c5900682
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/partner-management/api-reference
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/partner-management/api-reference.md`, part of the Partner Management section under Platform Services.

## Summary

This page documents the full HTTP API surface of the Partner Management service, split across two backend components: `staff-portal-api` (admin endpoints requiring a Keycloak staff-realm JWT with the `partner_manager` role) and `partner-api` (key- and policy-fetch endpoints, unauthenticated, exposed only on the internal gateway). The admin side covers three request types — onboarding, key-update, and policy-change — each following a propose-then-approve workflow. The internal/public side provides fail-closed key and policy lookups that return `404` for unknown, disabled, or empty partners. A catalogue endpoint aggregates scope and use-case choices from configured external sources and Master Data lists. Error codes use a namespaced convention (`G2P-REQ-*`, `PM-KEY-*`, `PM-PRT-*`, `PM-POLICY-*`).

## Key claims

- Interactive OpenAPI docs are served at `/docs` on each running service.
- Admin endpoints (`/partners...`) require a Keycloak **staff-realm** JWT bearing the `partner_manager` role; key/policy fetch endpoints (`/keys...`, `/policies...`) require no authentication and are internal-gateway-only.
- The three admin request types are `onboarding`, `key_update`, and `policy`; each creates a request record in `created` status that must be approved or rejected.
- Partner lifecycle states are `created`, `active`, `disabled`; a partner transitions from `created` to `active` only when its onboarding request is approved.
- Key lifecycle states are `pending`, `active`, `revoked`.
- Policy version lifecycle states are `pending`, `active`, `superseded`, `rejected`, `revoked`; approval of a new version moves the previous one to `superseded`.
- Key fetch and policy fetch both fail-closed: unknown, disabled, or empty partners all return `PM-KEY-404` or `PM-POLICY-404` rather than empty lists.
- Responses from key-fetch and policy-fetch endpoints carry `Cache-Control: public, max-age=<n>` to bound rotation windows; policy-fetch default cache max-age is 60 seconds (env `PARTNER_MANAGER_POLICY_FETCH_CACHE_MAX_AGE`).
- Supported key algorithms are `RS256`, `ES256`, `EdDSA`; the deployment can further restrict via `crypto_allowed_algorithms`.
- Keys may be supplied as PEM (`public_key`), JWK (`jwk`), or imported from a JWKS URL (`jwks_url` + `keys_from_jwks_url: true`).
- Each policy is keyed by exactly one of `data_controller` (scope policy) or `use_case` (use-case policy, format `name@major`); a partner may hold at most one active version per key.
- Policy requests that cannot validate a scope or use-case against its catalogue source (e.g. unreachable service) are still accepted but carry a `warnings` field, not rejected.
- `GET /catalogue` returns a live-cached view of configured catalogue sources and Master Data lists; a source that cannot be reached has `error` set and no items, but the endpoint itself still returns `200`.
- `GET /metadata` exposes allowed enum values for every field, shared between UI selects and validators.
- `GET /partners/{partner_id}/audit` returns an append-only local audit ledger for the partner.
- `GET /policies?use_case=&data_controller=` lists active policies of active partners across all partners; at least one filter is required.
- `PM-POLICY-409` (returned with HTTP 400, not 409) is raised when a change is already pending for that policy key — allowing other policy keys on the same partner to proceed unblocked.

## Terminology introduced

- **staff-portal-api** — the backend component serving admin (`/partners...`) endpoints.
- **partner-api** — the backend component serving internal key/policy fetch endpoints.
- **onboarding request** — a request record to register a new partner with initial keys and optional policies.
- **key-update request** — a request to rotate or add keys and optionally revoke existing ones.
- **policy request** — a request to propose new policy versions and/or revoke active policies for an existing partner.
- **fail-closed** — the design principle applied to key and policy fetch: any absence of data (unknown partner, disabled partner, no matching policy) returns a `404` error rather than an empty success response.
- **catalogue source** — an external service or Master Data list from which valid scope IDs or use-case identifiers are drawn.
- **data_controller** — the identifier for a registry whose data scopes a partner policy covers (e.g. `farmer-registry`).
- **use_case** — a named, versioned use-case policy key in `name@major` format (e.g. `loan-profile@1`).
- **fetch_type** — policy field controlling how often a partner may fetch data; values are `oneshot` or `periodic`.
- **allowed_signing_algs** — the set of algorithms a partner may use when signing requests under a policy.
- **crypto_allowed_algorithms** — deployment-level config restricting which algorithms are accepted globally.
- **PARTNER_MANAGER_POLICY_FETCH_CACHE_MAX_AGE** — environment variable controlling the `Cache-Control` max-age on policy-fetch responses (default 60 s).

## Cross-references

- Consent Manager — consumes the internal policy-fetch API to enforce what a partner may request.
- Composite service — also consumes the internal policy-fetch API; referenced as a catalogue source for use cases.
- Keycloak (IAM) — provides the staff-realm JWT used to authenticate admin API calls.
- Farmer Registry — appears as a sample `data_controller` in policy examples.
- Master Data Service — supplies `purposes` and `subject_id_types` catalogue entries; absence of a list is treated as free-text rather than an error.
- Functional Specifications (Partner Management) — cross-linked for access policy rules, JWKS URL behaviour, catalogue source configuration, and Master Data dataset configuration.
- Integration guide (Partner Management) — cross-linked for caching behaviour and partner ID conventions used by consuming modules.

## Notes for synthesis

- The page documents the API contract without covering the internal implementation details (database schema, service startup, auth configuration). Entity synthesis should cross-reference the deployment and design pages.
- `PM-POLICY-409` is documented as returning HTTP 400 (not HTTP 409) — this is explicit in the source but could cause confusion for consumers expecting standard HTTP semantics. Worth flagging in an entity page on Partner Management.
- The `GET /policies?use_case=&data_controller=` endpoint requiring at least one filter is a non-REST design choice that may need a note on the entity page.
- Policy-fetch responses include a per-version `id` explicitly to allow consumers to record which version they applied — this audit capability is worth capturing in the entity page's data model section.
- The source describes fail-closed semantics with notable precision; this is a security-critical design decision that should be preserved in any entity or concept page covering Partner Management.
