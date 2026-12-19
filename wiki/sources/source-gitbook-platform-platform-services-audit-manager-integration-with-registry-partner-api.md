---
title: Audit Middleware — Partner API (Audit Manager integration)
type: source
slug: >-
  source-gitbook-platform-platform-services-audit-manager-integration-with-registry-partner-api
sources:
  - >-
    gitbook/platform/platform-services/audit-manager/integration-with-registry/partner-api.md
related: []
tags:
  - audit
  - partner-api
  - middleware
  - registry
  - cloudevents
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 615240a3a8ca5831086a6503cc82ff39f5669a69fdfaef43888b4314e1da8cc7
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/integration-with-registry/partner-api
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/integration-with-registry/partner-api.md`, documenting the `AuditMiddleware` class for the Registry Partner API service.

## Summary

The Partner API's `AuditMiddleware` is a single FastAPI middleware registered in `main.py` that captures every audit-worthy API call and emits one CloudEvents 1.0 event to the Audit Manager service per call, using a fire-and-forget `asyncio.create_task` pattern. Unlike the Staff Portal API middleware, which reads actor identity from Keycloak JWT tokens injected by `AuthMiddleware`, the Partner API uses signature-based authentication where each request envelope carries a `sender_id` in the request body — which is already consumed by the time middleware runs. This forces the middleware to expose two opt-in hooks on `request.state`: `audit_actor` (for controllers to populate after they parse the envelope) and `audit_outcome` (to override HTTP status as the outcome signal, since both partner-api controllers return `200 OK` even on failure). The middleware is disabled by default; both `audit_enabled=true` and a non-empty `audit_manager_url` must be set. Version 1 ships no changes to controllers, leaving actor enrichment as a recommended follow-on step.

## Key claims

- `AuditMiddleware` is the **only** middleware in the Partner API's `main.py`; there is no `AuthMiddleware` or Keycloak chain to follow.
- Authentication in partner-api is signature-based: the `sender_id` lives inside the request body, not in a JWT header, so the middleware cannot access actor identity without controller cooperation.
- The middleware exposes `request.state.audit_actor` (optional dict with `type`, `id`, `name`) for controllers to set after parsing the request envelope; if unset, the actor is recorded as `type=anonymous` with only the client IP.
- The middleware exposes `request.state.audit_outcome` for controllers to override outcome detection; without it, the middleware falls back to HTTP status — which is unreliable because both partner-api controllers (`ingest_data`, `search`) wrap errors in `200 OK` responses.
- Calls where a controller supplies actor enrichment are always audited; unenriched non-2xx calls are audited as anonymous failures (toggleable via `audit_anonymous_failures=false`); unenriched 2xx calls are not audited; health probes, OpenAPI surfaces, and OPTIONS preflights are never audited.
- The emitted CloudEvent carries `data.actor.id` and `data.actor.type` in flat indexed columns (`actor_id`, `actor_type`) on the Audit Manager side; `data.resource` is intentionally omitted because partner-api operations target collections, not single entities.
- `data.action` is derived from the first word of the endpoint function name (e.g., `ingest_data` → `ingest`).
- Six configuration env vars under the `REGISTRY_PARTNER_API_` prefix control the middleware; both `AUDIT_ENABLED` and `AUDIT_MANAGER_URL` must be set for the middleware to emit events.
- The middleware POSTs to `<audit_manager_url>/v1/auditmanager/events` with a 2-second default timeout; Audit Manager errors are logged but never propagated.
- The two middlewares (Staff Portal API and Partner API) share the same structural shape — `dispatch → _maybe_emit → _build_actor → _build_event → _emit` — but differ in JWT handling, actor source, default actor type, and outcome detection strategy.
- Files changed: new `audit_middleware.py` (~290 lines), +15 lines in `config.py`, +24 lines in `main.py`, +13 lines in `.env.example`; no controller changes in v1.

## Terminology introduced

- **`request.state.audit_actor`** — opt-in hook on FastAPI's `request.state` that a controller populates with a dict (`type`, `id`, `name`) after parsing the partner request envelope, supplying the actor identity the middleware cannot derive on its own.
- **`request.state.audit_outcome`** — opt-in hook that a controller sets to `"failure"`, `"denied"`, or `"success"` to override the HTTP-status-based outcome inference; necessary because partner-api wraps errors in 200 responses.
- **`audit_anonymous_failures`** — configuration flag that controls whether non-2xx requests without controller-supplied actor enrichment are audited as anonymous failures.
- **Signature-based authentication** — the partner-api authentication model: each request envelope contains a JWT-shaped signature over `header + message`, where `header.sender_id` identifies the calling partner; validation occurs inside the controller via `keymanager_helper.validate_signature`, not at middleware level.

## Cross-references

- Audit Middleware — Staff Portal API (the JWT-aware sibling middleware; shared structural pattern)
- Audit Manager functional specifications (defines the CloudEvent schema)
- Audit Manager API reference (defines the HTTP contract the middleware POSTs to)
- Registry Partner API (`openg2p-registry-gen2-apis/openg2p-registry-partner-api`)
- Registry Staff Portal API (shares the same Helm chart global audit values)
- Keymanager helper (`keymanager_helper.validate_signature`) — used for signature verification inside controllers
- OpenG2P Registry Helm chart — `partnerApi.envVars` block wires global audit values to the Partner API

## Notes for synthesis

- The opt-in controller enrichment pattern (`request.state.audit_actor`, `request.state.audit_outcome`) is a design decision driven by middleware-layer constraints specific to signature-based auth; synthesis of an entity page for the Partner API or Audit Manager should document this as a known v1 limitation requiring follow-on controller work.
- The "wrapped 200-on-error" behaviour of both partner-api controllers (`ingest_data`, `search`) is a cross-cutting fact that should surface in any entity page covering the partner API's response contract.
- The source explicitly notes `data.resource` is left empty by design; this diverges from what the Staff Portal API middleware may do and should be reconciled when synthesising the Audit Manager entity or comparison page.
- No CloudEvent schema is reproduced here; the canonical schema lives in the Audit Manager functional specifications page, which should be the primary source for that detail.
