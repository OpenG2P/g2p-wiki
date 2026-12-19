---
title: Audit Middleware — Staff Portal API
type: source
slug: >-
  source-gitbook-platform-platform-services-audit-manager-integration-with-registry-audit-middleware
sources:
  - >-
    gitbook/platform/platform-services/audit-manager/integration-with-registry/audit-middleware.md
related: []
tags:
  - audit
  - middleware
  - staff-portal
  - cloudevents
  - registry
  - keycloak
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 929c9593ba268f1608e3e2c2020d5d1b75cea1b3791e1cb1a6c0d14137c6a66b
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/integration-with-registry/audit-middleware
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/integration-with-registry/audit-middleware.md`, documenting the `AuditMiddleware` class added to the Registry Staff Portal API and its integration with the Audit Manager service.

## Summary

`AuditMiddleware` is a FastAPI middleware registered in the Staff Portal API's `main.py` after `AuthMiddleware`. It emits one CloudEvents 1.0 envelope per API call to the Audit Manager service using an `asyncio.create_task` fire-and-forget pattern, so it never blocks responses and never propagates errors from a failing audit pipeline. Auditing is disabled by default and requires both `audit_enabled=true` and a non-empty `audit_manager_url`; unauthenticated successful calls, health probes, OpenAPI surfaces, OPTIONS preflights, and a configurable skip-paths list are never audited. The middleware handles the 403 edge case — where a valid-but-wrong-role user has no `request.state.auth` set — by decoding the bearer JWT directly (without re-verifying) to recover actor identity. Six environment variables configure the feature, all plumbed through the registry Helm chart's `global.audit*` values so operators can toggle auditing without touching the service image.

## Key claims

- `AuditMiddleware` must be registered **after** `AuthMiddleware` in `main.py` (i.e., it wraps it) so that `request.state.auth` is populated on the return path before the middleware reads it.
- Audit emission is fire-and-forget (`asyncio.create_task`); the user's response is returned before the POST to Audit Manager completes.
- A broken or unreachable Audit Manager never affects Staff Portal API responses — errors are logged at WARN level only.
- Auditing is disabled by default; both `AUDIT_ENABLED=true` and a non-empty `AUDIT_MANAGER_URL` are required to emit events.
- Rejected anonymous calls (401/403 with no or invalid token) are audited by default as `actor.type=anonymous`; this can be disabled via `AUDIT_ANONYMOUS_FAILURES=false`.
- On a 403 with a valid bearer token, the JWT payload is decoded (signature already verified upstream) to recover `sub`, `name`, `preferred_username`, and client roles for the actor record.
- For 401 responses, the JWT cannot be trusted, so the actor is recorded as `anonymous` with only the client IP preserved.
- `data.action` is set to the **first word** of the endpoint function name (e.g., `approve_change_request` → `approve`) to keep it a low-cardinality dimension for dashboards; the full function name is preserved in `data.type` and `data.context.api`.
- `data.resource` is intentionally not populated in this iteration because most Staff Portal endpoints are RPC-shaped POSTs without a clean URL-path entity.
- The three per-page-load paths (`/registry-config/get_registry_configuration`, `/registry-theme/get_theme_values`, `/registry-language/get_language`) are in the default skip list because they read no record and previously represented over 80% of audit events.
- The `httpx.AsyncClient` is lazy-created on first emission (not at import time), so the first audited call has a small extra latency for client setup.
- In-flight `asyncio.create_task` calls are cancelled on shutdown; up to a few hundred milliseconds of tail emissions can be lost during a rolling restart — this is acceptable per design.
- The registry Helm chart exposes `global.auditEnabled`, `global.auditManagerUrl`, and `global.auditAnonymousFailures`, wired into `staffPortalApi.envVars`; operators can also set these via the Rancher UI `questions.yaml` group without editing YAML directly.
- Because all audit env vars default to no-op, the chart change can be shipped before rolling the new staff-portal-api image; the middleware activates at the next image restart.
- The `Actor` model in `openg2p-audit-manager` gains `extra="allow"` so emitter-supplied custom fields (e.g., `username`) flow through to `details.actor.*` without a schema change on the Audit Manager side.

## Terminology introduced

- **AuditMiddleware** — the FastAPI `BaseHTTPMiddleware` subclass in the Staff Portal API that captures API calls and emits CloudEvents to the Audit Manager.
- **fire-and-forget** — the emission pattern used: `asyncio.create_task` submits the POST to Audit Manager after the response is already returned to the caller.
- **audit_skip_paths** — a configurable JSON list of URL paths that are never audited, beyond the hardcoded health probe and OpenAPI exclusions.
- **audit_anonymous_failures** — a boolean config flag controlling whether rejected anonymous calls (401/403) are captured in the audit store.
- **403 JWT recovery** — the technique of decoding the bearer JWT payload (without re-verifying the signature) on a 403 response to recover actor identity when `AuthMiddleware` raised before setting `request.state.auth`.
- **data.action** — the first-word verb extracted from the endpoint function name, used as a low-cardinality dimension in the emitted CloudEvent.
- **global.audit*** — the Helm chart values (`auditEnabled`, `auditManagerUrl`, `auditAnonymousFailures`) that centralise audit configuration for the whole registry release.

## Cross-references

- Audit Manager service (the HTTP endpoint that receives CloudEvents emitted by this middleware)
- Registry Staff Portal API (the FastAPI service this middleware is embedded in)
- AuthMiddleware (the middleware that runs inside AuditMiddleware and sets `request.state.auth`)
- Keycloak (the IdP whose JWT claims — `sub`, `name`, `preferred_username`, `session_state`, `resource_access` — the middleware reads)
- Registry Staff Portal API Helm chart (`openg2p-registry-gen2-deployment`) — the chart that plumbs audit env vars via `global.audit*` values
- Audit Manager functional specifications (documents the CloudEvents schema and Postgres column mapping this middleware emits to)
- Audit Manager API reference (the HTTP contract the middleware POSTs to)
- Istio / load balancer (mentioned as the proxy layer whose IP the middleware bypasses via `X-Forwarded-For` / `X-Real-IP` headers)

## Notes for synthesis

- The document is specific to the Registry Staff Portal API; other services wanting the same middleware are explicitly deferred to a future promotion to `openg2p-fastapi-common` — synthesis should not assume this middleware exists elsewhere yet.
- The document describes a deliberately incomplete first iteration: `data.resource` is not populated, response body error reasons are not captured, there is no local spool, and no sampling. Entity pages for the Staff Portal API and Audit Manager should note these gaps.
- The Helm chart wiring is in `openg2p-registry-gen2-deployment`, not in the staff-portal-api repo itself; synthesis of a deployment entity for the registry should reference this chart's `global.audit*` values.
- The verification SQL query assumes the Audit Manager Postgres DB is named `audit_manager` and the events table is `audit_events` — consistent with the functional-specifications doc, but worth confirming if an Audit Manager entity page is written.
- The source references a Helm chart 4.x doc in `_archive` for the full registry-side release notes (`helm-chart-4.x.md#audit-manager-integration`); that path suggests it may be archived/legacy content — synthesis should flag this if building an Audit Manager integration entity page.
