---
title: Audit Middleware — Staff Portal API
type: source
slug: >-
  source-gitbook-platform-platform-services-audit-manager-integration-with-registry-audit-middleware
sources:
  - >-
    gitbook/platform/platform-services/audit-manager/integration-with-registry/audit-middleware.md
related:
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-deployment
tags:
  - audit
  - middleware
  - registry
  - staff-portal
  - cloudevents
  - fastapi
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 02fcd0fecbd6759f5dd9007b3702b0f82d974da8d4cd0e3f987fa1c43a3e8e75
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/integration-with-registry/audit-middleware
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/integration-with-registry/audit-middleware.md`, documenting the `AuditMiddleware` class added to the Registry Staff Portal API.

## Summary

`AuditMiddleware` is a FastAPI middleware registered in `openg2p-registry-staff-portal-api/main.py` (after `AuthMiddleware`) that emits one CloudEvents 1.0 envelope per API call to the Audit Manager service. Emission is fire-and-forget (`asyncio.create_task`) and never blocks or raises — a broken Audit Manager cannot affect Staff Portal API responses. The middleware is disabled by default; both `AUDIT_ENABLED=true` and a non-empty `AUDIT_MANAGER_URL` are required for emission. It audits all authenticated calls and (by default) rejected anonymous calls (401/403), while skipping legitimate anonymous traffic, health probes, OpenAPI surfaces, and OPTIONS preflights. For 403 responses with a valid bearer token, the middleware decodes the JWT payload without re-verifying the signature to recover actor identity that `AuthMiddleware` never stored in `request.state.auth`.

## Key claims

- `AuditMiddleware` wraps `AuthMiddleware` in the stack so it can read `request.state.auth` on the response path after auth has run.
- Emission is `asyncio.create_task` fire-and-forget; the user response is returned before the audit POST completes.
- Audit Manager being unreachable or erroring is logged at WARN and never propagated to callers.
- Default state is a no-op: both `audit_enabled=true` and a non-empty `audit_manager_url` must be set to emit events.
- Anonymous calls that succeed (2xx) are not audited; anonymous calls that fail (4xx/5xx) are audited as `actor.type=anonymous` unless `AUDIT_ANONYMOUS_FAILURES=false`.
- On a 403 with a bearer token, the middleware decodes the JWT payload (signature already validated by `AuthMiddleware`) to recover `sub`, `name`, `preferred_username`, and client roles.
- The `data.action` field is the first word of the endpoint function name (low-cardinality verb), not the full name; the full name is in `type` and `context.api`.
- `data.resource` is intentionally not populated in this iteration because most Staff Portal endpoints are RPC-shaped POSTs without a clean URL-path entity.
- Six new env vars under the `REGISTRY_STAFF_PORTAL_API_AUDIT_*` prefix control the feature; the registry Helm chart plumbs three of them from `global.audit*` values.
- The `httpx.AsyncClient` is lazy-created on first emission, not at import time.
- In-flight async emit tasks are cancelled on shutdown; tail emissions during rolling restarts can be lost (by design — durability is provided by Audit Manager once the event reaches Kafka).
- The `Actor` schema in `openg2p-audit-manager` gained `extra="allow"` so custom actor fields like `username` flow through to `details.actor.*` JSONB without a schema change.

## Terminology introduced

- **AuditMiddleware** — the FastAPI middleware class that captures API calls and emits CloudEvents to Audit Manager; lives in `openg2p-registry-staff-portal-api`.
- **fire-and-forget emission** — the pattern of using `asyncio.create_task` so audit emission never blocks or raises in the request/response cycle.
- **anonymous-failure auditing** — the behaviour of capturing rejected (4xx/5xx) unauthenticated calls as audit events with `actor.type=anonymous`; toggled by `AUDIT_ANONYMOUS_FAILURES`.
- **403 JWT recovery path** — the logic that decodes (but does not re-verify) the bearer token on 403 responses to recover actor identity not stored by `AuthMiddleware`.
- **`data.action`** — low-cardinality verb extracted from the first word of the endpoint function name (e.g. `get`, `create`, `delete`), distinct from `type` (full op) and `context.api` (HTTP form).
- **`global.audit*` Helm values** — `global.auditEnabled`, `global.auditManagerUrl`, `global.auditAnonymousFailures` in the registry base Helm chart that flow into the staff-portal-api env vars.

## Cross-references

- Audit Manager service (Postgres-backed event store)
- Registry Staff Portal API (`openg2p-registry-staff-portal-api`)
- AuthMiddleware (JWT validation middleware that runs inside AuditMiddleware in the stack)
- CloudEvents 1.0 (envelope format used for emission)
- Keycloak (source of `sub`, `name`, `preferred_username`, `session_state` JWT claims)
- Audit Manager functional specifications (CloudEvents schema and DB column mapping)
- Audit Manager API reference (HTTP contract the middleware POSTs to)
- Registry Helm chart (`openg2p-registry-gen2-deployment`) — `global.audit*` values and `questions.yaml` Rancher UI exposure
- `openg2p-fastapi-common` — candidate future home if the middleware is promoted to a shared library

## Notes for synthesis

- The document is explicitly a design note for a specific code change; the `## Files changed` section names exact files in `openg2p-registry-gen2-apis` and `openg2p-audit-manager` repos — entity pages for those repos should note this integration.
- The 403 JWT-decode approach (trust without re-verify) is a deliberate security trade-off worth surfacing in any entity page covering auth or audit.
- `data.resource` is a known gap flagged for future addition — worth tracking in research-queue if registry audit coverage is a concern.
- The document references a "4.1.0 release entry" in the registry Helm chart 4.x doc; version coupling between the staff-portal-api image and the Helm chart should be noted in the registry entity page.
- Tail-emission loss on rolling restarts is acknowledged as acceptable but is a non-obvious durability gap.
