---
title: Audit Middleware — Staff Portal API
type: source
slug: >-
  source-gitbook-platform-platform-services-audit-manager-integration-with-registry-audit-middleware
sources:
  - >-
    gitbook/platform/platform-services/audit-manager/integration-with-registry/audit-middleware.md
related:
  - entity-openg2p-deployment
tags:
  - audit
  - middleware
  - registry
  - staff-portal
  - cloudevents
  - fastapi
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 02fcd0fecbd6759f5dd9007b3702b0f82d974da8d4cd0e3f987fa1c43a3e8e75
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/integration-with-registry/audit-middleware
---
## Origin

GitBook page at `platform/platform-services/audit-manager/integration-with-registry/audit-middleware.md` — design and operational documentation for the `AuditMiddleware` class added to the Registry Staff Portal API.

## Summary

`AuditMiddleware` is a FastAPI middleware registered in the Staff Portal API's `main.py` after `AuthMiddleware`. It emits one CloudEvents 1.0 envelope per API call to the Audit Manager service using fire-and-forget async tasks, meaning audit emission never blocks or breaks API responses. The middleware is disabled by default — both `audit_enabled=true` and a non-empty `audit_manager_url` must be set for any emission to occur. It selectively audits: authenticated calls always, rejected anonymous calls optionally (toggle via `AUDIT_ANONYMOUS_FAILURES`), and skips health probes, OpenAPI surfaces, and OPTIONS preflights entirely. A 403 edge case is handled specially: when `AuthMiddleware` raises `ForbiddenError` before setting `request.state.auth`, the middleware decodes the JWT payload (without re-verifying the signature) to recover actor identity. Six env vars control behaviour, all wired through the registry Helm chart via three `global.audit*` values.

## Key claims

- `AuditMiddleware` is registered outermost in the middleware stack (added last in `main.py`) so it wraps `AuthMiddleware` and can read `request.state.auth` after the response completes.
- Emission is `asyncio.create_task` fire-and-forget; Audit Manager errors are logged at WARN but never propagated to callers.
- The middleware is a no-op by default; both `AUDIT_ENABLED=true` and a non-empty `AUDIT_MANAGER_URL` are required for emission.
- Rejected anonymous calls (401/403 with no valid token) are audited as `actor.type=anonymous`; this can be disabled via `AUDIT_ANONYMOUS_FAILURES=false`.
- On a 403, the middleware decodes the bearer JWT itself (signature already validated by `AuthMiddleware`) to recover `sub`, `name`, `preferred_username`, and client roles.
- `data.action` is the first word of the endpoint function name (e.g. `approve_change_request` → `approve`), keeping it a low-cardinality (~6 verbs) dimension for dashboards. Full op name is in `type`; wire form is in `context.api`.
- `data.resource` is intentionally not populated in this iteration because most endpoints are RPC-shaped POSTs without a clean URL-path entity.
- `Actor` model in `openg2p-audit-manager` gained `extra="allow"` so emitter-supplied fields like `username` flow through to `details.actor.*` without a schema change.
- The `httpx.AsyncClient` is lazy-created on first emission; in-flight async tasks are cancelled on shutdown, meaning tail emissions during rolling restarts can be lost.
- The registry Helm chart exposes three `global.audit*` values (`auditEnabled`, `auditManagerUrl`, `auditAnonymousFailures`) that flow into the staff-portal-api `envVars` block; operators can also flip them via the Rancher UI's `questions.yaml` group.

## Terminology introduced

- **AuditMiddleware** — the FastAPI middleware class in the Staff Portal API that captures and emits audit events.
- **fire-and-forget** — emission pattern where the audit POST is dispatched as an async task after the response returns; never blocks or raises.
- **audit_anonymous_failures** — configuration toggle controlling whether rejected anonymous calls (401/403) are included in audit output.
- **403 JWT decode path** — the special handling where the middleware decodes a bearer JWT without re-verifying the signature to recover actor identity when `AuthMiddleware` has raised `ForbiddenError`.
- **low-cardinality action field** — design choice to store only the first word of the endpoint function name in `data.action` (~6 verbs) to make it useful for cross-service aggregation.
- **global.audit\* Helm values** — three top-level chart values (`auditEnabled`, `auditManagerUrl`, `auditAnonymousFailures`) that centralise audit configuration for the registry release.

## Cross-references

- Audit Manager service (receives emitted CloudEvents via HTTP POST)
- Registry Staff Portal API (`openg2p-registry-gen2-apis` / `openg2p-registry-staff-portal-api`)
- AuthMiddleware (validates JWT, sets `request.state.auth`; audit middleware wraps it)
- Keycloak (source of JWT claims: `sub`, `name`, `preferred_username`, `session_state`, `resource_access`)
- CloudEvents 1.0 specification (envelope format used for emission)
- openg2p-registry-gen2-deployment Helm chart (wires audit env vars via `global.audit*` values and `questions.yaml`)
- Audit Manager functional specifications (CloudEvents schema and DB column mapping)
- Audit Manager API reference (HTTP contract the middleware POSTs to)

## Notes for synthesis

- The source explicitly lists several features deferred for future iteration: `data.resource` extraction, capturing response-body error reasons, local disk spooling on failure, sampling, and promotion to `openg2p-fastapi-common` shared library. Entity synthesis should flag these as known gaps.
- Audit events at this layer are described as best-effort; durability guarantee is provided by the Audit Manager once the event reaches Kafka, not by the staff portal side.
- The `data.actor.username` field is not in the `Actor` schema explicitly but is preserved via `extra="allow"` and lands under `details.actor.username` on the Postgres side — a subtle schema coupling worth noting for the Audit Manager entity page.
- The cross-namespace Helm deployment note (setting FQDN for `auditManagerUrl`) is operationally important but source-specific; entity synthesis for the deployment entity should surface it.
