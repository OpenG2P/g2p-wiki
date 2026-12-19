---
title: Verification — End to End (Audit Manager / Registry Integration)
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
  - integration
  - smoke-test
  - keycloak
  - verification
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 51788ab577692dea241ba33a726800fb3829fb995515466621a842a50ba8553b
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/integration-with-registry/verification
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/integration-with-registry/verification.md` — the end-to-end smoke test guide for confirming the Staff Portal API → Audit Manager integration.

## Summary

This page describes a three-test smoke test sequence that validates the full chain from an authenticated or anonymous HTTP call against the Staff Portal API through to a row in the cluster's `audit_events` PostgreSQL table. It pre-supposes that AuditMiddleware is already wired into the Staff Portal API and that the reader has completed the local install described in an adjacent page. The tests cover three paths: authenticated call (outcome `failure` from a 400), rejected anonymous call (outcome `denied` from a 401), and a successful anonymous `/ping` call that must produce no audit row. Each test specifies exact expected column values in `audit_events`. The page closes with a troubleshooting matrix mapping symptoms to causes and fixes.

## Key claims

- The chain being validated is: `curl → Staff Portal API → AuditMiddleware → fire-and-forget asyncio HTTP POST → Audit Manager → Kafka → consumer → PostgreSQL audit_events`.
- AuditMiddleware signals its active state with the startup log line: `AuditMiddleware enabled — emitting to <url>`.
- The `REGISTRY_STAFF_PORTAL_API_AUDIT_ENABLED=true` and `REGISTRY_STAFF_PORTAL_API_AUDIT_MANAGER_URL` env vars must be set before starting uvicorn for the middleware to activate.
- A `400 Bad Request` on an authenticated call is a successful audit test — auth passed, the handler ran, and middleware fired with `outcome=failure`.
- For authenticated calls, `audit_events` captures: Keycloak `sub` as `actor_id`, `actor_type=user`, `action` derived from the first word of the handler function name, actor name, username, roles, and IP from JWT claims.
- Anonymous rejected calls produce `actor_id=anonymous`, `actor_type=anonymous`, `outcome=denied`.
- The `/ping` endpoint is in the middleware's hard-coded skip-list and must never produce an audit row.
- Setting `AUDIT_ANONYMOUS_FAILURES=false` suppresses audit rows for anonymous failures; changing this requires a uvicorn restart.
- The `source` column in `audit_events` matches the pattern `/openg2p/<release>-staff-portal-api`.
- Audit rows should appear within ~3 seconds of the triggering HTTP call.
- A symptom of `actor_id=anonymous` for a 403 with a valid token indicates a missing JWT-decode-on-403 path in the audit-manager image.

## Terminology introduced

- **AuditMiddleware** — the ASGI middleware component in the Staff Portal API that intercepts requests/responses and emits CloudEvents-shaped audit records fire-and-forget to the Audit Manager.
- **fire-and-forget** — the emission pattern used: `asyncio.create_task` so the audit HTTP POST does not block the API response.
- **audit_events** — the PostgreSQL table in the Audit Manager's database where ingested audit records land after passing through Kafka.
- **outcome** — a field in `audit_events` taking values `failure`, `denied`, or (implied) `success`, characterising the result of the audited action.
- **actor_type** — a field distinguishing `user` (authenticated) from `anonymous` callers in audit records.
- **skip-list** — a hard-coded set of endpoints (including `/ping`) that the AuditMiddleware never audits.

## Cross-references

- Audit Manager (the OpenG2P platform service receiving CloudEvents from the middleware)
- Staff Portal API (the service emitting audit events via AuditMiddleware)
- Keycloak (the identity provider supplying JWTs whose claims populate `actor_id`, `actor_type`, `name`, `username`, and `roles` in audit records)
- Kafka (the message broker buffering events between Audit Manager ingest and the consumer that writes to PostgreSQL)
- Registry (the broader module this integration is part of)
- AuditMiddleware (the middleware component described in an adjacent `audit-middleware.md` page)

## Notes for synthesis

- The exact mapping of JWT claims to `audit_events` columns (`name` from `name`, `username` from `preferred_username`, `actor_id` from `sub`) is precisely specified here and is a good candidate for the entity page on Audit Manager's data model.
- The troubleshooting matrix flags a known bug class: old audit-manager images missing the JWT-decode-on-403 path and the `_compute_details` fix — synthesis should note these as known defects if the entity page covers deployment/versioning.
- The `source` column pattern `/openg2p/<release>-staff-portal-api` implies the Staff Portal API encodes its own release name in the CloudEvents source field; this is a non-obvious convention worth carrying into the Audit Manager entity page.
- The page references `audit-middleware.md` and `local-install.md` as prerequisites; those pages are not in this source file but are siblings in the same gitbook section.
