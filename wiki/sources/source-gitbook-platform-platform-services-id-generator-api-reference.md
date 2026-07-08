---
title: 'API Reference: ID Generator Service'
type: source
slug: source-gitbook-platform-platform-services-id-generator-api-reference
sources:
  - gitbook/platform/platform-services/id-generator/api-reference.md
related:
  - entity-id-generator
tags:
  - id-generator
  - api
  - rest
  - openapi
  - platform-services
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: eabeaaa294dfd1fe3987331b426d276e12d3ec5dc886365afb0dae90fb1623a3
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/id-generator/api-reference
---
## Origin

GitBook page at `gitbook/platform/platform-services/id-generator/api-reference.md` — the API reference for the OpenG2P ID Generator service.

## Summary

The ID Generator exposes an OpenAPI 3.1 compliant REST API with five endpoints: issue an ID (POST), validate an ID structurally (GET), check service health (GET), retrieve service version (GET), and retrieve active configuration (GET). All responses share a consistent JSON envelope with `id`, `version`, `responsetime`, `response`, and `errors` fields. The issue endpoint is deliberately POST (not GET) because issuing an ID is a state-changing operation (AVAILABLE → TAKEN). The validate endpoint checks Verhoeff checksum and filter rules without a database lookup, returning HTTP 200 for both valid and invalid IDs with the result in a `valid` field. Interactive documentation is served at `/docs` (Swagger UI), `/redoc`, and `/openapi.json`.

## Key claims

- All endpoints are under the `/v1/idgenerator/` path prefix.
- `POST /v1/idgenerator/{id_type}/id` issues a single ID, transitioning it from AVAILABLE to TAKEN; no request body required.
- `GET /v1/idgenerator/{id_type}/id/validate/{id}` validates structural correctness (Verhoeff checksum + 10 filter rules) without a DB lookup; always returns HTTP 200 with a `valid` boolean.
- Pool-empty returns HTTP 503 (IDG-001, temporary); ID-space-exhausted returns HTTP 410 (IDG-002, permanent) — these are semantically distinct error conditions.
- Unknown ID type returns HTTP 404 (IDG-003) on both the issue and validate endpoints.
- `{id_type}` path parameter must match `^[a-z][a-z0-9_]{1,63}$`; `{id}` must match `^\d{1,32}$`; violations return HTTP 422.
- `GET /v1/idgenerator/config` exposes configured ID types with their lengths and all filter rule parameters — intended for test frameworks and diagnostics.
- `GET /v1/idgenerator/health` is designed as a Kubernetes readiness/liveness probe; returns IDG-005 if startup incomplete, IDG-006 if DB ping fails.
- Error code IDG-004 (invalid ID) is returned in the validate response body, not as an HTTP error code.

## Terminology introduced

- **ID type** — a named pool of IDs (e.g., `farmer`, `household`), each with its own configured length and filter rules.
- **AVAILABLE / TAKEN** — the two states an ID transitions through when issued.
- **Verhoeff checksum** — the checksum algorithm used to validate ID structural integrity.
- **Filter rules** — configurable numeric constraints (sequence limit, repeating limit, repeating block limit, conjugative even digits limit, digits group limit, reverse digits group limit, not-start-with list, restricted numbers) applied during ID generation and validation.
- **Response envelope** — the standard JSON wrapper (`id`, `version`, `responsetime`, `response`, `errors`) used by all endpoints.
- **IDG-001 through IDG-006** — the service's defined error code set.

## Cross-references

- OpenG2P ID Generator service (platform service)
- Kubernetes (health endpoint used as readiness/liveness probe)
- Verhoeff checksum algorithm (external standard)

## Notes for synthesis

- The source explicitly documents the rationale for using POST on the issue endpoint (state-changing operation), which is worth capturing in any entity page's Rationale section.
- The semantic distinction between IDG-001 (503, temporary pool exhaustion) and IDG-002 (410, permanent space exhaustion) is non-obvious and worth surfacing in an entity page's State and lifecycle section.
- IDG-004 is anomalous — it is an error code that never maps to an HTTP error status, only to a response body field. This is worth flagging in the entity page.
- The config endpoint exposing filter rule parameters implies these rules are runtime-configurable, not hardcoded — worth clarifying in entity synthesis.
