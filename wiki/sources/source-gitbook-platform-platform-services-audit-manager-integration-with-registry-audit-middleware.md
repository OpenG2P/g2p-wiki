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
  - staff-portal-api
  - registry
  - cloudevents
  - keycloak
  - fastapi
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: 8e0a0350682168b671741dbb34af41a8348646a218d999de4ac230eea9982188
source_urls:
  - >-
    https://docs.openg2p.org/platform/platform-services/audit-manager/integration-with-registry/audit-middleware
---
## Origin

GitBook page at `platform/platform-services/audit-manager/integration-with-registry/audit-middleware.md` — design reference for the `AuditMiddleware` class added to the OpenG2P Registry Staff Portal API to integrate with the Audit Manager service.

## Summary

`AuditMiddleware` is a FastAPI middleware class registered in the Staff Portal API's `main.py` (after `AuthMiddleware`) that captures every qualifying API call and emits one CloudEvents 1.0 envelope per call to the Audit Manager service via a fire-and-forget async task. The middleware is disabled by default (requires both `audit_enabled=true` and a non-empty `audit_manager_url`), never blocks the response, and never propagates emission errors — a broken audit pipeline cannot affect the Staff Portal API. The page specifies the full audit policy (what is audited vs skipped), how the middleware recovers actor identity on 403 responses by decoding the already-validated JWT, the CloudEvent field mapping, six new configuration env vars, Helm chart wiring via `global.auditEnabled/auditManagerUrl/auditAnonymousFailures`, and an end-to-end verification procedure querying the Audit Manager Postgres store.

## Key claims

- `AuditMiddleware` is registered **after** `AuthMiddleware` in `main.py` so that `request.state.auth` is populated before the audit return path reads it; the order is load-bearing.
- Emission uses `asyncio.create_task` (fire-and-forget); the user's response has already been returned before the audit POST completes.
- Emission errors are logged at WARN but never raised; the Staff Portal API is not affected by Audit Manager being down or slow.
- Both `audit_enabled=true` and a non-empty `audit_manager_url` must be set for emission to occur; either missing makes the middleware a no-op with a startup log confirmation.
- Authenticated calls are always audited (any HTTP outcome). Rejected anonymous calls (401/403) are audited by default as `actor.type=anonymous`; this can be disabled via `audit_anonymous_failures=false`.
- Legitimate anonymous calls that succeed (2xx) are never audited. Health probes (`/ping`), OpenAPI surfaces, `OPTIONS` preflights, and paths in `audit_skip_paths` are also excluded.
- Three Staff Portal per-page-load paths (`/registry-config/get_registry_configuration`, `/registry-theme/get_theme_values`, `/registry-language/get_language`) are in the default `audit_skip_paths` because they represented over 80% of events with no record-read value.
- On a `403` with a bearer token, the middleware decodes the JWT payload (without re-verifying the signature, since `AuthMiddleware` already validated it) to recover `sub`, `name`, `preferred_username`, and client roles. On `401`, the JWT cannot be trusted and the actor is recorded as `anonymous` with only the client IP.
- The `data.action` field is set to the **first word** of the endpoint function name (verb only, e.g. `get`, `create`, `delete`) to keep it a low-cardinality dimension for dashboards. The full function name is preserved in `type` and `context.api`.
- `data.resource` is intentionally not populated in this iteration because most Staff Portal endpoints are RPC-shaped POSTs without a clean URL-path entity.
- `actor_id` and `actor_type` land in flat indexed Postgres columns; `actor.name`, `actor.username`, `actor.roles`, `actor.ip` live under `details.actor.*` JSONB in Audit Manager.
- `username` (JWT `preferred_username`) is not in the `Actor` schema explicitly — it flows through via `extra="allow"` on the `Actor` model in the Audit Manager schema ([`cloud_event.py`](https://github.com/OpenG2P/audit-manager/blob/develop/src/audit_manager/schema/cloud_event.py)).
- The `httpx.AsyncClient` is lazy-created on first emission (not at import time); in-flight tasks are cancelled on shutdown, so a small window of tail emissions can be lost during rolling restarts — accepted as best-effort at this layer.
- Six env vars control the middleware, all prefixed `REGISTRY_STAFF_PORTAL_API_AUDIT_*`: `AUDIT_ENABLED` (default `false`), `AUDIT_MANAGER_URL` (default empty), `AUDIT_TIMEOUT_SECONDS` (default `2.0`), `AUDIT_SOURCE`, `AUDIT_MODULE`, `AUDIT_ANONYMOUS_FAILURES` (default `true`).
- The registry Helm chart wires these env vars through three `global.audit*` values (`auditEnabled`, `auditManagerUrl`, `auditAnonymousFailures`); operators can also toggle them via the Rancher UI via [`questions.yaml`](https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/develop/charts/openg2p-registry/questions.yaml).
- Because all audit env vars are no-op-by-default, the chart change and the image rollout can be deployed independently — unknown env vars are ignored by pydantic-settings' `extra="allow"`.
- Files changed: new `audit_middleware.py` (~280 lines), +6 settings in `config.py`, +11 lines in `main.py`, +8 lines in `.env.example` (all in `openg2p-registry-staff-portal-api`), plus `extra="allow"` added to `Actor` model in `openg2p-audit-manager/src/audit_manager/schema/cloud_event.py`.

## Terminology introduced

- **AuditMiddleware** — the new FastAPI middleware class in Staff Portal API that emits CloudEvents to Audit Manager per qualifying request.
- **fire-and-forget emission** — the pattern where audit POST calls are dispatched as `asyncio.create_task` after the response is returned, ensuring zero latency impact.
- **audit policy** — the set of rules determining which requests are audited (authenticated calls, rejected anonymous calls) vs skipped (successful anonymous, health probes, OpenAPI routes, `audit_skip_paths`).
- **403 JWT recovery** — the middleware behaviour of decoding (not re-verifying) the bearer JWT on a 403 response to populate actor identity when `AuthMiddleware` raised before setting `request.state.auth`.
- **audit_skip_paths** — configurable list of paths excluded from auditing; defaults to the three Staff Portal per-page configuration load endpoints.
- **`data.action`** — the low-cardinality verb dimension in the CloudEvent (`get`, `create`, `delete`, etc.), extracted as the first word of the endpoint function name.
- **`global.auditEnabled` / `global.auditManagerUrl` / `global.auditAnonymousFailures`** — Helm chart values in the registry base chart that flow through to the staff-portal-api env vars.

## Cross-references

- Audit Manager service — the downstream service receiving CloudEvents over HTTP POST
- Audit Manager Postgres store — where audit events are persisted after Kafka ingestion
- Audit Manager [`cloud_event.py`](https://github.com/OpenG2P/audit-manager/blob/develop/src/audit_manager/schema/cloud_event.py) — schema file for the `Actor` model modified to add `extra="allow"`
- Registry Staff Portal API (`openg2p-registry-staff-portal-api`) — the service where `AuditMiddleware` is added
- Registry Helm chart (`openg2p-registry-gen2-deployment`) — chart that wires the `global.audit*` values into staff-portal-api env vars
- Keycloak — the IdP whose JWT claims (`sub`, `name`, `preferred_username`, `session_state`, `resource_access`) are read by the middleware
- `AuthMiddleware` — the existing middleware that validates JWTs and sets `request.state.auth`; `AuditMiddleware` wraps it
- Audit Manager Functional Specifications — referenced for the CloudEvents-to-Postgres column mapping
- Audit Manager API Reference — referenced for the HTTP contract the middleware POSTs to
- `openg2p-fastapi-common` — noted as future home if the middleware is promoted to a shared library

## Notes for synthesis

- This page is implementation-level documentation for one specific integration point (Staff Portal API → Audit Manager). An entity page for `openg2p-registry-staff-portal-api` or `openg2p-audit-manager` should reference this middleware design.
- The 403 JWT-decode-without-verify pattern is a security-sensitive design decision worth surfacing in any concept page about audit or identity — it is only safe because signature validation already happened upstream.
- The deliberate omission of `data.resource` and the rationale for `action` being first-word-only are non-obvious design decisions that should be captured in the Audit Manager entity or concept page, not just here.
- The dependency ordering between `AuditMiddleware` and `AuthMiddleware` in `main.py` is a deployment invariant — worth flagging in any entity page about the Staff Portal API middleware stack.
- The page references a `helm-chart-4.x.md` file in `_archive/` for the registry Helm chart 4.1.0 release entry; the archive path suggests this may be outdated documentation — worth verifying against current chart docs.

## Links in the source

- [base Helm chart](https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/develop/charts/openg2p-registry/values.yaml)
