---
title: Verification — Staff Portal API to Audit Manager End-to-End Smoke Test
type: source
slug: >-
  source-gitbook-platform-platform-services-audit-manager-integration-with-registry-verification
sources:
  - >-
    gitbook/platform/platform-services/audit-manager/integration-with-registry/verification.md
related: []
tags:
  - audit-manager
  - staff-portal
  - verification
  - smoke-test
  - keycloak
  - kafka
  - cloudevents
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: b02d488c8ced5646814422a2a06b71a73993c216f07368a695f43f1eb1109fb6
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/integration-with-registry/verification
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/integration-with-registry/verification.md`, documenting the end-to-end smoke test for the Staff Portal API → Audit Manager integration.

## Summary

This page is a step-by-step verification guide confirming that the full audit emission chain is working: a Keycloak-authenticated API call to the Staff Portal API travels through AuditMiddleware via a fire-and-forget `asyncio.create_task`, reaches the Audit Manager over HTTP, is buffered through Kafka, consumed, and written as a row in the cluster's `audit_events` PostgreSQL table. The guide covers three test scenarios — an authenticated call, a rejected anonymous call, and a successful anonymous call that must not produce an audit row. It specifies the exact expected column values in `audit_events` for each scenario and documents the env vars that control middleware activation (`REGISTRY_STAFF_PORTAL_API_AUDIT_ENABLED`, `REGISTRY_STAFF_PORTAL_API_AUDIT_MANAGER_URL`, `REGISTRY_STAFF_PORTAL_API_AUDIT_ANONYMOUS_FAILURES`). A troubleshooting matrix maps six specific failure symptoms to their causes and fixes.

## Key claims

- The audit chain is: Staff Portal API → AuditMiddleware → HTTP POST to Audit Manager → Kafka → audit consumer → PostgreSQL `audit_events` row.
- AuditMiddleware emits asynchronously using `asyncio.create_task` (fire-and-forget); the API response is not blocked by audit emission.
- The middleware logs `AuditMiddleware enabled — emitting to <url>` on startup when active; if disabled, it logs `AuditMiddleware disabled (...). No-op.`
- A `400 Bad Request` response from an authenticated call still produces an audit row with `outcome=failure`, proving auth propagation and middleware ordering.
- A `401 Unauthorized` from an anonymous call produces an audit row with `actor_id=anonymous`, `actor_type=anonymous`, `outcome=denied`.
- The `/ping` endpoint is in the middleware's hard-coded skip-list and must never produce an audit row regardless of authentication state.
- The `action` field in `audit_events` is derived from the first word of the handler function name (e.g., `get_registry_configuration` → `action=get`).
- JWT claims surfaced in `audit_events.details.actor`: `name` from `name` claim, `username` from `preferred_username`, roles list, IP address.
- Setting `AUDIT_ANONYMOUS_FAILURES=false` suppresses audit rows for rejected anonymous calls; a uvicorn restart is required for the change to take effect.
- An image-level bug existed in older audit-manager deployments where `details.actor.name` was missing; the fix is in `_compute_details`. A separate bug existed where `actor_id=anonymous` appeared on 403s with valid tokens; the fix is in the JWT-decode-on-403 path in `audit_middleware.py`.
- A successful smoke test validates: authentication propagation, middleware ordering, fire-and-forget emission, CloudEvents schema correctness, audit-manager ingest, Kafka buffering, consumer write, and PostgreSQL column promotion.

## Terminology introduced

- **AuditMiddleware** — ASGI middleware in the Staff Portal API that intercepts every request/response pair, extracts actor identity from JWT claims, and emits a CloudEvents-enveloped audit event to the Audit Manager.
- **fire-and-forget** — the emission pattern used by AuditMiddleware: the audit HTTP POST is dispatched via `asyncio.create_task` so it does not block the API response.
- **`audit_events`** — the PostgreSQL table in the Audit Manager's database that stores promoted audit records, including `actor_id`, `actor_type`, `action`, `outcome`, `source`, `occurred_at`, `ingested_at`, and a `details` JSONB column.
- **`outcome`** — a field in `audit_events` carrying one of at least three values visible in this source: `failure` (auth passed but handler returned error), `denied` (anonymous call rejected), implicitly `success` for completed calls.
- **skip-list** — a hard-coded set of endpoint paths in AuditMiddleware that are never audited (e.g., `/ping`).
- **`_compute_details`** — a function in the Audit Manager responsible for promoting JWT-derived fields (name, username, roles, IP) into the `details.actor` JSONB structure.

## Cross-references

- Audit Manager service (cluster-deployed, port-forwarded at 8002 in the smoke test)
- Staff Portal API (Registry Staff Portal API, `openg2p_registry_staff_portal_api`)
- Keycloak (identity provider, token issuer for the smoke test)
- Kafka (message broker buffering audit events between Audit Manager ingest and consumer write)
- PostgreSQL (`audit_manager` database, `audit_events` table)
- AuditMiddleware (`audit_middleware.py` in the Staff Portal API)
- Local Install — Staff Portal API (prerequisite page referenced as `local-install.md`)
- Audit Middleware integration page (referenced as `audit-middleware.md`)

## Notes for synthesis

- The troubleshooting matrix references two specific image-level bugs (missing `_compute_details` fix and JWT-decode-on-403 path) without naming the affected versions; entity pages for Audit Manager and Staff Portal API should note these as known historical defects requiring version confirmation.
- The source confirms that `AUDIT_ANONYMOUS_FAILURES` defaults to `true` (the startup log says `audit_anonymous_failures=True`), contradicting any assumption that anonymous-failure auditing is opt-in.
- The CloudEvents schema is mentioned as a correctness criterion but never described; the entity page for Audit Manager should note this as a gap to resolve against the Audit Manager source or spec.
- The `source` field in `audit_events` is `/openg2p/registry-staff-portal-api` — this is the CloudEvents `source` attribute and serves as the emitter identifier; useful for multi-tenant filtering logic.
