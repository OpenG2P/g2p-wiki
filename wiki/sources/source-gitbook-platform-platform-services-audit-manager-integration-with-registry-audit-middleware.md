---
title: Audit Middleware — Staff Portal API
type: source
slug: >-
  source-gitbook-platform-platform-services-audit-manager-integration-with-registry-audit-middleware
sources:
  - >-
    gitbook/platform/platform-services/audit-manager/integration-with-registry/audit-middleware.md
related:
  - entity-audit-manager
  - entity-registry-platform
tags:
  - audit
  - middleware
  - staff-portal-api
  - cloudevents
  - fastapi
  - keycloak
  - helm
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 6b762da8d823628b80eb494d1e50cc8ad0b88ac50ed4e5602360dd195d1dc1d7
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/integration-with-registry/audit-middleware
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/integration-with-registry/audit-middleware.md`, documenting the design, configuration, and verification of `AuditMiddleware` added to the Registry Staff Portal API.

## Summary

`AuditMiddleware` is a FastAPI ASGI middleware class registered in the Staff Portal API's `main.py` immediately after `AuthMiddleware`. On every qualifying request it emits one CloudEvents 1.0 envelope to the Audit Manager service using an `asyncio.create_task` fire-and-forget pattern, so the user's response is never delayed and a broken audit pipeline can never surface as an API error. The middleware audits all authenticated calls and, by default, rejected anonymous calls (401/403); it skips legitimate anonymous 2xx traffic, health probes, OpenAPI surfaces, and OPTIONS preflight. Both `audit_enabled=true` and a non-empty `audit_manager_url` must be set for any emission to occur; either condition missing makes it a no-op, safe to ship without configuring Audit Manager. Six `REGISTRY_STAFF_PORTAL_API_AUDIT_*` environment variables control all behaviour and are wired through the registry Helm chart via three `global.audit*` values, making per-environment enablement a single `helm upgrade` with a values override.

## Key claims

- `AuditMiddleware` is registered **outermost** (after `AuthMiddleware` in `main.py`) so that `request.state.auth`, populated by `AuthMiddleware` on the inward path, is available when the audit reads it on the return path.
- Emission is `asyncio.create_task` fire-and-forget; the user's response is returned before the async POST to Audit Manager completes.
- Audit Manager failures (unreachable, slow, returning errors) are logged at WARN and never propagated — the Staff Portal API response is unaffected.
- Either `AUDIT_ENABLED=false` or an empty `AUDIT_MANAGER_URL` alone is sufficient to make the middleware a no-op; no code removal is needed to disable auditing.
- Authenticated calls are always audited; rejected anonymous calls (401/403) are audited by default and suppressed via `AUDIT_ANONYMOUS_FAILURES=false`; legitimate anonymous 2xx calls are never audited.
- On a 403 where `AuthMiddleware` has raised `ForbiddenError` before setting `request.state.auth`, the middleware decodes the bearer JWT payload (without re-verifying the signature, which `AuthMiddleware` already validated) to recover `sub`, `name`, `preferred_username`, and client roles for the audit record.
- On a 401, the JWT cannot be trusted; the actor is recorded as `anonymous` with only the client IP preserved.
- Each CloudEvent carries: `type = org.openg2p.staff_portal.<endpoint_function_name>`, `data.action` = the first underscore-delimited word of the function name (a low-cardinality verb: get/list/create/update/delete/search), `data.actor.*` (id, name, roles, ip, session_id), `data.context.api = "<METHOD> <path>"`, `data.context.http_status`, and `data.outcome` = success / denied / failure.
- `data.resource` is intentionally not populated in this iteration; most Staff Portal endpoints are RPC-shaped POSTs without a clean URL-path entity to extract.
- Actor fields `id` and `type` land in flat indexed columns on the Audit Manager Postgres side; all other actor fields (name, username, roles, ip) go into the `details.actor.*` JSONB column.
- `data.actor.username` (JWT `preferred_username`) is not an explicit field on the `Actor` schema; it flows through because the Audit Manager's `Actor` model was given `extra="allow"`, landing it under `details.actor.username`.
- The `httpx.AsyncClient` is lazy-created on first emission; in-flight `asyncio.create_task` calls can be lost during rolling restarts (best-effort by design; durability is the Audit Manager's responsibility once the event reaches Kafka).
- Configuration is wired through the registry Helm chart via `global.auditEnabled`, `global.auditManagerUrl`, and `global.auditAnonymousFailures`, which flow into the staff-portal-api's `envVars` block; the Rancher UI also exposes these three under an **Audit Manager** group via `questions.yaml`.
- The `AUDIT_ENABLED` env var can be set while the staff-portal-api image still lacks `AuditMiddleware` — unknown vars are silently ignored by pydantic-settings' `extra="allow"` — allowing the Helm chart change to be shipped before the code change.
- Files changed: `audit_middleware.py` (new, ~280 lines), `config.py` (+6 settings), `main.py` (+11 lines) in `openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api`; `cloud_event.py` in `openg2p-audit-manager` gains `extra="allow"` on `Actor`.
- Feature was introduced in registry Helm chart 4.1.0.

## Terminology introduced

- **AuditMiddleware** — the FastAPI ASGI middleware class that captures Staff Portal API calls and emits CloudEvents to Audit Manager; registered outermost in the middleware stack.
- **fire-and-forget emission** — `asyncio.create_task` pattern that schedules the audit POST after the response is returned, decoupling audit latency from API latency.
- **`data.action`** — a low-cardinality audit event field carrying only the first word of the endpoint function name (the verb), designed for cross-service dashboard aggregation.
- **`audit_anonymous_failures`** — configuration flag (`REGISTRY_STAFF_PORTAL_API_AUDIT_ANONYMOUS_FAILURES`) controlling whether rejected unauthenticated calls (401/403) are audited; defaults to `true`.
- **403 JWT recovery** — the middleware's technique of decoding a valid bearer token's JWT payload (without re-verifying the signature) to recover actor context when `AuthMiddleware` raises `ForbiddenError` before populating `request.state.auth`.

## Cross-references

- Audit Manager service (openg2p-audit-manager) — receives the CloudEvents POSTs; its Postgres schema maps actor fields to flat indexed columns and JSONB detail columns
- Registry Staff Portal API (openg2p-registry-gen2-apis / openg2p-registry-staff-portal-api) — the service this middleware is added to
- AuthMiddleware — the inner middleware whose execution order with AuditMiddleware is load-bearing
- Keycloak — source of JWT claims (`sub`, `name`, `preferred_username`, `session_state`, `resource_access.<client>.roles`) used to populate audit actor fields
- CloudEvents 1.0 — the envelope format used for audit event emission
- Registry Helm chart (openg2p-registry-gen2-deployment) — wires the six audit env vars through `global.audit*` values and exposes them in Rancher UI via `questions.yaml`
- postgres-init chart — provisions the audit Postgres DB and user referenced in verification steps
- Audit Manager functional specifications — defines the CloudEvents schema and DB column mapping that this middleware targets
- Audit Manager API reference — defines the HTTP POST contract the middleware calls

## Notes for synthesis

- The field mapping table (CloudEvent field → Postgres column) is described here but the authoritative schema lives in the Audit Manager functional-specifications.md source; entity synthesis for Audit Manager should cross-check both.
- The Helm chart wiring section references `values.yaml` and `questions.yaml` in `openg2p-registry-gen2-deployment`; those files should be confirmed as ingested before asserting the exact values structure in the registry or Helm entity pages.
- The source cross-links to `products/registry/registry/_archive/deployment/helm-chart-4.x.md` for the 4.1.0 release entry — this path falls under `_Archive` and should not be ingested per MANIFEST.yaml rules; the claim about 4.1.0 is therefore single-sourced here.
- `data.resource` being explicitly unimplemented is a meaningful gap for audit-trail completeness analysis and worth flagging in the Audit Manager entity page.
- The `Actor` model's `extra="allow"` change in openg2p-audit-manager is a schema-evolution decision that affects any future emitter adding custom actor fields; worth noting in the Audit Manager entity page under Data model or Rationale.
