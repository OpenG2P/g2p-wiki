---
title: 'API Reference: ID Generator Service'
type: source
slug: source-gitbook-platform-platform-services-id-generator-api-reference
sources:
  - gitbook/platform/platform-services/id-generator/api-reference.md
related: []
tags:
  - id-generator
  - api
  - rest
  - openapi
  - platform-services
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: eabeaaa294dfd1fe3987331b426d276e12d3ec5dc886365afb0dae90fb1623a3
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/id-generator/api-reference
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/id-generator/api-reference.md`, describing the REST API surface of the OpenG2P ID Generator service.

## Summary

The ID Generator exposes an OpenAPI 3.1 compliant REST API with five endpoints covering ID issuance, structural validation, health checking, version reporting, and active configuration discovery. All responses use a consistent JSON envelope with `id`, `version`, `responsetime`, `response`, and `errors` fields. The core state-changing operation is `POST /v1/idgenerator/{id_type}/id`, which transitions a pooled ID from AVAILABLE to TAKEN; the service deliberately uses POST (not GET) to signal this state mutation. Validation (`GET …/validate/{id}`) checks Verhoeff checksum and filter rules without a database lookup, making it suitable for typo-detection in downstream systems. Error codes IDG-001 through IDG-006 cover the full failure surface, distinguishing temporary pool exhaustion (IDG-001, 503) from permanent ID-space exhaustion (IDG-002, 410).

## Key claims

- Interactive API docs are served at `/docs` (Swagger UI), `/redoc` (ReDoc), and `/openapi.json` (raw spec) on any running instance.
- All endpoints return a uniform envelope: `{ id, version, responsetime, response, errors }` — on error, `response` is `null` and `errors` is populated.
- `{id_type}` path parameter must match `^[a-z][a-z0-9_]{1,63}$`; `{id}` must match `^\d{1,32}$`; violations return HTTP 422.
- `POST /v1/idgenerator/{id_type}/id` issues one AVAILABLE ID and marks it TAKEN; requires no request body.
- Pool-empty (IDG-001) returns 503 and is temporary (replenishment in progress); ID-space-exhausted (IDG-002) returns 410 and is permanent.
- `GET /v1/idgenerator/{id_type}/id/validate/{id}` always returns HTTP 200; the validity result is in the `valid` boolean field, not the HTTP status.
- The validate endpoint checks Verhoeff checksum and all 10 filter rules without touching the database.
- `GET /v1/idgenerator/health` performs a DB connectivity ping and is intended as a Kubernetes readiness/liveness probe.
- `GET /v1/idgenerator/config` returns the active set of configured ID types (with lengths) and all filter rule thresholds — useful for test framework discovery without hardcoding type names.
- `GET /v1/idgenerator/version` returns `service_version` (from `pyproject.toml`), `build_time`, and `git_commit` short hash.
- Error code IDG-004 is returned inside the validate response body (not as an HTTP error code).

## Terminology introduced

- **ID type pool** — a named set of pre-generated IDs (e.g., `farmer`, `household`) from which the service issues one at a time.
- **AVAILABLE / TAKEN** — the two lifecycle states an ID in the pool can hold.
- **Verhoeff checksum** — the integrity algorithm used to structurally validate issued IDs.
- **Filter rules** — 10 configurable constraints (sequence limits, repeating digit limits, digit-group limits, restricted prefixes, restricted numbers) applied during ID generation.
- **IDG-001 through IDG-006** — the service's named error codes.

## Cross-references

- OpenG2P ID Generator service (platform service)
- Kubernetes readiness/liveness probe integration (health endpoint)
- `pyproject.toml` (source of `service_version` in the version endpoint)

## Notes for synthesis

- The source explicitly explains the HTTP method choice for the issue endpoint (POST not GET) as a REST semantics decision — this rationale is worth carrying into the entity page's Rationale section.
- The validate endpoint's "200 regardless of validity" design is non-obvious and should be flagged in any entity page covering the public surface.
- The distinction between IDG-001 (temporary/503) and IDG-002 (permanent/410) is a meaningful operational distinction that entity synthesis should preserve.
- No authentication or authorisation scheme is mentioned in this document — unclear whether the API is open or gated; synthesis should flag this gap.
