---
title: Audit Middleware — Partner API
type: source
slug: >-
  source-gitbook-platform-platform-services-audit-manager-integration-with-registry-partner-api
sources:
  - >-
    gitbook/platform/platform-services/audit-manager/integration-with-registry/partner-api.md
related:
  - entity-openg2p-deployment
tags:
  - audit
  - partner-api
  - middleware
  - cloudevents
  - registry
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 454cfb72bf9cde53d2eaa4fd28b05acf3b9e8dc35ad33e9f9791bf9779df7b1d
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/integration-with-registry/partner-api
---
## Origin

GitBook page at `platform/platform-services/audit-manager/integration-with-registry/partner-api.md`, documenting the `AuditMiddleware` class for the Registry Partner API service.

## Summary

The Partner API's `AuditMiddleware` is a single FastAPI middleware class that captures audit-worthy API calls and emits one CloudEvent per call to the Audit Manager service. It mirrors the Staff Portal API middleware structurally — fire-and-forget, never raises, disabled by default — but is adapted for partner-api's signature-based auth model rather than Keycloak/JWT. Because partner-api validates request signatures inside controllers (not at a middleware layer), actor identity is unavailable to middleware by default; the design exposes two opt-in hooks (`request.state.audit_actor` and `request.state.audit_outcome`) for controllers to enrich audit rows post-envelope-parse. A further complication is that both partner-api controllers return 200 OK even on error paths, making HTTP status an unreliable outcome signal; the `audit_outcome` hook resolves this. The middleware is disabled until both `AUDIT_ENABLED=true` and a non-empty `AUDIT_MANAGER_URL` are configured.

## Key claims

- `AuditMiddleware` is registered as the **only** middleware in partner-api's `main.py`; there is no upstream auth middleware to chain after.
- Partner-api uses signature-based auth (JWT-shaped signature over header + message envelope), not Keycloak. The `sender_id` lives in the request body, which is already consumed by the time middleware runs `call_next`.
- Actor identity is opt-in: controllers set `request.state.audit_actor` after parsing the envelope; if unset, the middleware records `actor.type=anonymous` with only client IP.
- Outcome is opt-in: controllers set `request.state.audit_outcome` to `"failure"` / `"denied"` / `"success"` because both `ingest_data` and `search` controllers wrap errors in 200 OK responses.
- The middleware emits a CloudEvents 1.0 envelope; `data.actor.id` and `data.actor.type` land in flat indexed columns (`actor_id`, `actor_type`) on the audit-manager side; other actor attributes go under `details.actor.*` JSONB.
- `data.resource` is intentionally not populated — partner-api operations target collections, not single entities with stable URLs.
- `data.action` is derived as the first word of the endpoint function name (e.g., `ingest_data` → `ingest`).
- Health probes (`/ping`), OpenAPI surfaces, and OPTIONS preflights are excluded from auditing.
- Anonymous failures (non-2xx calls without controller actor enrichment) are audited by default but can be suppressed via `REGISTRY_PARTNER_API_AUDIT_ANONYMOUS_FAILURES=false`.
- Four files changed in `openg2p-registry-gen2-apis/openg2p-registry-partner-api/`: new `audit_middleware.py` (~290 lines), +15 lines in `config.py` (6 audit settings), +24 lines in `main.py` (middleware registration), +13 lines in `.env.example`.
- All six audit config settings carry the `REGISTRY_PARTNER_API_` env prefix; the middleware is a no-op until both `AUDIT_ENABLED` and `AUDIT_MANAGER_URL` are set.
- The Helm chart wires audit settings via a `global.audit*` values pattern shared with the Staff Portal API (same global values feed both BFFs into their respective `envVars` blocks).

## Terminology introduced

- **`request.state.audit_actor`** — opt-in dict that controllers set after parsing the request envelope to supply `type`, `id`, and `name` fields for the audit row.
- **`request.state.audit_outcome`** — opt-in string (`"failure"` / `"denied"` / `"success"`) that controllers set to override HTTP-status-based outcome detection, necessary because partner-api wraps errors in 200 OK responses.
- **`audit_anonymous_failures`** — configuration toggle controlling whether non-2xx calls without controller-supplied actor enrichment are audited.
- **Signature-based auth** — partner-api's authentication model: a JWT-shaped signature over header + message envelope verified inside the controller via `keymanager_helper.validate_signature(...)`.

## Cross-references

- Audit Middleware — Staff Portal API (the JWT-aware sibling middleware; shares structural shape and design decisions)
- Audit Manager service (the CloudEvent consumer this middleware POSTs to)
- Audit Manager Functional Specifications (CloudEvent schema)
- Audit Manager API Reference (HTTP contract for event ingestion)
- Registry Partner API (`openg2p-registry-gen2-apis/openg2p-registry-partner-api`)
- Key Manager helper (`keymanager_helper.validate_signature`) — external service used for signature verification inside controllers

## Notes for synthesis

- The two middlewares (staff-portal and partner-api) share an identical structural shape (`dispatch` → `_maybe_emit` → `_build_actor` → `_build_event` → `_emit`) but diverge on auth model adaptations. Any entity page covering the audit middleware system should characterise this as a deliberate two-BFF design with intentional divergence rather than duplication.
- The opt-in enrichment model (v1 ships with anonymous-by-default audit rows) is a known limitation flagged in the source; the source signals that controller opt-in is the intended next step, not a permanent state.
- The source notes that `data.resource` was intentionally omitted; this is a deliberate design choice worth preserving in synthesis rather than treating as a gap.
- The global Helm values pattern (`global.auditEnabled`, `global.auditManagerUrl`, `global.auditAnonymousFailures`) is shared across both BFFs — synthesis of a deployment or Helm entity page should capture this shared pattern.
