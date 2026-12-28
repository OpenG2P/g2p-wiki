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
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: aa8ce2a893ce3b315b4ddf54e869b7f82bc5cb7d6ca7b649e65eb5b2ec57eed8
source_urls:
  - >-
    https://docs.openg2p.org/platform/platform-services/id-generator/api-reference
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/id-generator/api-reference.md`, part of the OpenG2P platform services documentation.

## Summary

This source is the API reference for the OpenG2P ID Generator service. It documents an OpenAPI 3.1 compliant REST API with six endpoints covering ID issuance (single and batch), structural validation, health checking, version introspection, and configuration discovery. All endpoints share a common JSON response envelope with `id`, `version`, `responsetime`, `response`, and `errors` fields. The service uses a pool-based model where IDs transition from AVAILABLE to TAKEN states, and batch issuance is all-or-nothing. Eight error codes (IDG-001 through IDG-008) map to specific HTTP status codes covering transient pool exhaustion, permanent space exhaustion, unknown ID types, and validation failures.

## Key claims

- The ID Generator exposes interactive API documentation at `/docs` (Swagger UI), `/redoc` (ReDoc), and `/openapi.json` at runtime.
- All responses use a consistent envelope: `{ "id": "openg2p.idgenerator", "version": "1.0", "responsetime": "...", "response": {...}|null, "errors": [...] }`.
- `POST /v1/idgenerator/{id_type}/id` issues a single ID and transitions it from AVAILABLE to TAKEN; POST is used deliberately because the operation is state-changing.
- `POST /v1/idgenerator/{id_type}/ids?count=N` (available from v1.1.3) issues a batch of IDs atomically — if fewer than `count` IDs are available, none are issued and IDG-007 is returned.
- Batch size is bounded by the `max_issue_batch_size` configuration parameter (default 1000); out-of-range `count` returns IDG-008 (HTTP 400).
- `GET /v1/idgenerator/{id_type}/id/validate/{id}` performs structural validation (Verhoeff checksum + 10 filter rules) without a database lookup; both valid and invalid IDs return HTTP 200, with the result in the `valid` field.
- IDG-004 (invalid ID) is surfaced in the validate response body, not as an HTTP error code.
- `GET /v1/idgenerator/health` serves as a Kubernetes readiness/liveness probe, returning `status: "UP"` or IDG-005/IDG-006 on failure.
- `GET /v1/idgenerator/config` exposes active configuration including configured ID types, their lengths, and all filter rule parameters; intended for test frameworks to discover ID type names without hardcoding.
- `{id_type}` path parameter must match `^[a-z][a-z0-9_]{1,63}$`; `{id}` must match `^\d{1,32}$`; violations return HTTP 422.
- Pool temporary exhaustion returns HTTP 503 (IDG-001); permanent ID space exhaustion returns HTTP 410 Gone (IDG-002).

## Terminology introduced

- **AVAILABLE / TAKEN** — ID lifecycle states in the pool; `POST` issue endpoints transition IDs from AVAILABLE to TAKEN.
- **Pool** — the pre-generated set of IDs for a given ID type held in the database; the service replenishes it when it runs low.
- **ID type** (`id_type`) — a named category of ID with its own length and filter configuration (e.g., `farmer`, `household`).
- **Verhoeff checksum** — the error-detection algorithm used for structural ID validation.
- **Filter rules** — a set of 10 configurable rules (sequence limit, repeating limit, repeating block limit, conjugative even digits limit, digits group limits, not-start-with list, restricted numbers list) applied during ID generation to exclude undesirable numeric patterns.
- **max_issue_batch_size** — configuration parameter capping the maximum `count` for batch ID issuance (default 1000).
- **IDG-001 through IDG-008** — service-specific error codes with distinct semantics for pool states, type lookup failures, and validation errors.

## Cross-references

- ID Generator service (platform services)
- OpenG2P platform
- Kubernetes (health probe integration)
- Verhoeff algorithm (checksum for structural validation)
- OpenAPI 3.1 specification standard

## Notes for synthesis

- The distinction between IDG-001 (transient pool empty, HTTP 503) and IDG-002 (permanent exhaustion, HTTP 410) is semantically significant and worth surfacing in entity pages for the ID Generator.
- IDG-004 behaving as a response body field rather than an HTTP error code is a notable API design choice that breaks the otherwise consistent pattern — worth flagging in an entity page rationale section.
- The `GET /v1/idgenerator/config` endpoint returning filter rule details is useful for understanding the pool generation logic without reading the source code.
- Batch issuance atomicity ("all-or-nothing") is an important operational characteristic for systems that need contiguous or bulk ID allocation.
- No authentication scheme is documented in this reference — the entity synthesis pass should check if auth is documented elsewhere or flag as a gap.
