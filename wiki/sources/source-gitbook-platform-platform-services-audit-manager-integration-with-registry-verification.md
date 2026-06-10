---
title: Verification — End to End (Audit Manager × Staff Portal API)
type: source
slug: >-
  source-gitbook-platform-platform-services-audit-manager-integration-with-registry-verification
sources:
  - >-
    gitbook/platform/platform-services/audit-manager/integration-with-registry/verification.md
related: []
tags:
  - audit-manager
  - staff-portal-api
  - smoke-test
  - integration
  - keycloak
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: b02d488c8ced5646814422a2a06b71a73993c216f07368a695f43f1eb1109fb6
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/integration-with-registry/verification
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/integration-with-registry/verification.md`, part of the Audit Manager × Registry integration documentation series.

## Summary

This page is an end-to-end smoke-test guide confirming that the Staff Portal API's AuditMiddleware is correctly wired to the Audit Manager service. It walks through three test scenarios — an authenticated call, a rejected anonymous call, and a whitelisted anonymous call — and provides exact SQL queries to verify that each produces (or does not produce) a row in the cluster's `audit_events` PostgreSQL table. The test validates the full chain: Keycloak authentication propagation, middleware ordering, fire-and-forget asyncio emission, CloudEvents schema correctness, Kafka buffering, consumer write, and PostgreSQL column promotion. A troubleshooting matrix covers the six most common failure modes.

## Key claims

- The audit emission path is fire-and-forget (`asyncio.create_task`): the Staff Portal API does not block on the Audit Manager HTTP POST.
- A `400 Bad Request` response from a handler is treated as `outcome=failure` in the audit record; a `401 Unauthorized` from an unauthenticated caller is treated as `outcome=denied` with `actor_type=anonymous`.
- The `/ping` endpoint is in the middleware's hard-coded skip-list and must never produce an audit row.
- `actor_id` is populated from the Keycloak JWT `sub` claim; `actor_type` is `user` for authenticated calls and `anonymous` for unauthenticated ones.
- The `action` field is derived from the first word of the Python handler function name (e.g., `get_registry_configuration` → `action=get`).
- Audit rows appear within approximately 3 seconds of the API call, reflecting Kafka buffering latency.
- Suppressing anonymous-failure audits is controlled by `AUDIT_ANONYMOUS_FAILURES=false` (env var `REGISTRY_STAFF_PORTAL_API_AUDIT_ANONYMOUS_FAILURES`); it requires a uvicorn restart to take effect.
- The Audit Manager health endpoint is `GET /v1/auditmanager/health`, returning `{"status":"UP"}` on success.
- A missing `details.actor.name` field in the audit row indicates a stale Audit Manager image lacking the `_compute_details` fix.
- A `403` response with a valid token recording `actor_id=anonymous` indicates a missing JWT-decode-on-403 path in the `audit_middleware.py`.

## Terminology introduced

- **AuditMiddleware** — the middleware layer in the Staff Portal API that intercepts requests, records actor identity and outcome, and emits CloudEvents to the Audit Manager.
- **fire-and-forget** — emission pattern where the Staff Portal API dispatches the audit HTTP POST via `asyncio.create_task` without awaiting the result, so it does not block the response.
- **outcome** — audit record field taking values `success`, `failure` (handler ran but returned an error), or `denied` (auth rejected before handler ran).
- **actor_type** — audit record field: `user` for Keycloak-authenticated callers, `anonymous` for unauthenticated ones.
- **`audit_events` table** — the PostgreSQL table in the Audit Manager's database that stores the final, consumer-written audit records.
- **skip-list** — a hard-coded list of endpoint paths (including `/ping`) that the AuditMiddleware never audits.

## Cross-references

- Audit Manager (the receiving service with Kafka consumer and PostgreSQL write path)
- Staff Portal API (the emitting service; also called Registry Staff Portal API)
- AuditMiddleware (described in the sibling page "Audit Middleware")
- Keycloak (identity provider; JWT `sub`, `name`, `preferred_username`, `roles` claims are extracted by the middleware)
- Local Install — Staff Portal API (prerequisite setup page in the same series)
- CloudEvents (schema used for the audit event payload)
- Kafka (message broker between Audit Manager ingest endpoint and the consumer that writes to PostgreSQL)

## Notes for synthesis

- This page is purely procedural (a smoke-test runbook); it does not define the data model or the middleware implementation — those are in sibling pages ("Audit Middleware", "Local Install").
- The SQL queries and expected column values are highly specific and could become stale if the `audit_events` schema changes; entity pages should characterise the schema rather than reproduce these queries verbatim.
- The troubleshooting matrix surfaces two known historical defects: (1) old Audit Manager images missing `_compute_details`, and (2) old `audit_middleware.py` versions lacking JWT decode on 403 — worth noting in an entity page as historical caveats under rationale or state/lifecycle.
- The source treats `audit_anonymous_failures=True` as the default (emitting anonymous-failure rows unless explicitly disabled), which is a notable default-behaviour decision for the entity synthesis pass.
