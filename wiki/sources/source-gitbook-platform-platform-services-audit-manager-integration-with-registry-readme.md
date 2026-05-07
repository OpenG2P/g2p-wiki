---
title: Integration with Registry — Audit Manager
type: source
slug: >-
  source-gitbook-platform-platform-services-audit-manager-integration-with-registry-readme
sources:
  - >-
    gitbook/platform/platform-services/audit-manager/integration-with-registry/README.md
related: []
tags:
  - audit
  - middleware
  - registry
  - cloudevents
  - integration
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 5d7dd881acde4c9b422f3dc417a7bfc551fdfab82b5fa6de6b3f7ec26dab5ae0
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/integration-with-registry
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/integration-with-registry/README.md`, documenting how OpenG2P services integrate with the Audit Manager using the Registry Staff Portal API as the reference implementation.

## Summary

This source describes the pattern by which OpenG2P services emit audit events to the Audit Manager. The reference integration is the Registry Staff Portal API, which uses a single `AuditMiddleware` class inserted after the existing `AuthMiddleware` in the service's `main.py`. The middleware intercepts every request, lets the full stack execute, and then emits a CloudEvents-format audit event for any authenticated call — anonymous calls, health probes, OpenAPI surfaces, and OPTIONS preflight requests are excluded. Emission is fire-and-forget via `asyncio.create_task` so it never blocks the response path. The middleware is disabled by default (`audit_manager_url=None`) making auditing opt-in per environment.

## Key claims

- The `AuditMiddleware` is registered as the outermost middleware, after `AuthMiddleware`, in `main.py`.
- Audit events are emitted only for authenticated requests; anonymous requests are not audited (they are rejected by the auth layer, and the middleware skips them).
- The middleware skips `/ping`, `/docs`, `/redoc`, `/openapi.json`, and OPTIONS preflight requests.
- Emission uses `asyncio.create_task` (fire-and-forget); errors are logged but never raised to the caller.
- Setting `audit_manager_url=None` (the default) makes the middleware a complete no-op — auditing is opt-in.
- The audit payload is a CloudEvents envelope; the event schema is specified in the Audit Manager Functional Specifications page.
- The HTTP contract the middleware POSTs to is defined in the Audit Manager API Reference page.
- This README is a section index; detail is split across three child pages: local install, middleware design, and end-to-end verification.

## Terminology introduced

- **AuditMiddleware** — the single middleware class added to the Registry Staff Portal API to capture and ship audit events.
- **AuthPrincipal** — the authentication object populated by `AuthMiddleware` and stored in `request.state.auth`; used by `AuditMiddleware` to determine whether a call was authenticated.
- **fire-and-forget** — the async emission pattern (`asyncio.create_task`) used to avoid blocking the HTTP response while shipping audit events.
- **audit_manager_url** — the environment variable / config value that enables or disables audit emission; `None` means no-op.

## Cross-references

- Audit Manager (platform service)
- Registry Staff Portal API (openg2p-registry-staff-portal-api)
- Audit Manager Functional Specifications (event schema)
- Audit Manager API Reference (HTTP contract for audit event POST)
- AuthMiddleware (existing middleware in the Registry Staff Portal API stack)

## Notes for synthesis

- The integration pattern (single outermost middleware, fire-and-forget, opt-in via env var) is presented as a reusable reference — synthesis should capture it as a cross-cutting pattern applicable to other OpenG2P services, not just the Registry Staff Portal API.
- The detail on what exactly is in the CloudEvents payload lives in sibling pages (`audit-middleware.md`, `../functional-specifications.md`), not in this README; confidence in the full event schema should wait for those sources.
- The JWT-on-403 recovery mechanism referenced in the section table description is not elaborated in this README — it appears only in `audit-middleware.md`.
