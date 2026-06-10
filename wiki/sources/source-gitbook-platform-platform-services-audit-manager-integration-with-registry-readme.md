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
  - registry
  - middleware
  - cloudevents
  - bff
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: ddd4e914d0f0b354ec15bb3dca0892d7e10bcc5550e87862a8c1da13f693df4e
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/integration-with-registry
---
## Origin

GitBook page at `platform/platform-services/audit-manager/integration-with-registry/README.md` — the overview page for how OpenG2P registry BFF services emit audit events to Audit Manager.

## Summary

Each OpenG2P registry Backend-For-Frontend (BFF) service installs its own `AuditMiddleware` that intercepts every API call and ships a CloudEvents 1.0 payload to Audit Manager via a fire-and-forget `asyncio.create_task`. There is deliberately no shared middleware library: keeping `openg2p-fastapi-common` decoupled from audit-only changes is an explicit design trade-off that accepts per-BFF drift risk. Two BFFs are currently integrated — Staff Portal API (Keycloak JWT auth) and Partner API (signature-based auth) — while Beneficiary Portal API is not yet integrated. The middleware is disabled by default and requires both `audit_enabled=true` and a non-empty `audit_manager_url`. Audit policy is uniform: requests with a resolved actor identity are always audited; anonymous calls that succeed (2xx) are not; anonymous failures may be audited if `audit_anonymous_failures=true`.

## Key claims

- Each BFF carries its own copy of `AuditMiddleware`; there is no shared middleware library, by deliberate design choice to protect the `openg2p-fastapi-common` release cycle.
- The middleware is registered as the **outermost** wrapper in `main.py` — placed after any upstream auth middleware — so it sees `request.state.auth` already populated when it runs.
- Audit events are POSTed to Audit Manager as CloudEvents 1.0 envelopes via `asyncio.create_task`; the call never blocks the response and errors are logged but never raised.
- The middleware is a no-op by default; both `audit_enabled=true` and a non-empty `audit_manager_url` must be configured.
- Audit policy table: actor present → always audit; no actor + 2xx → skip; no actor + non-2xx + `audit_anonymous_failures=true` → audit as anonymous; health probes, OpenAPI surfaces, and OPTIONS preflights → always skip.
- Staff Portal API sources actor identity from `request.state.auth` (populated by `iam_core`'s `AuthMiddleware` from a Keycloak JWT); on 403, it decodes the bearer token to identify the user who lacked permission.
- Partner API sources actor identity from `request.state.audit_actor`, which controllers must set explicitly (opt-in); in v1, most calls default to anonymous because controllers do not yet enrich this field.
- Partner API supports a `request.state.audit_outcome` override because its controllers wrap errors inside HTTP 200 responses, making the raw status code insufficient for outcome derivation.
- Beneficiary Portal API (`openg2p-registry-bene-portal-api`) is listed in the table but marked as not yet integrated.
- CloudEvents `source`/`type` prefixes differ per BFF: `/openg2p/registry-staff-portal-api` / `org.openg2p.staff_portal.<func>` for Staff Portal API, and `/openg2p/registry-partner-api` / `org.openg2p.partner_api.<func>` for Partner API.

## Terminology introduced

- **AuditMiddleware** — per-BFF ASGI middleware class that intercepts requests, applies the audit policy, and emits CloudEvents payloads to Audit Manager.
- **BFF (Backend For Frontend)** — the API layer sitting between the registry front-end/partner client and the core registry service, e.g. Staff Portal API, Partner API, Beneficiary Portal API.
- **fire-and-forget** — the audit emission pattern: `asyncio.create_task` is used so the response is never held waiting for Audit Manager.
- **`audit_enabled`** — environment variable that must be `true` to activate the middleware (alongside `audit_manager_url`).
- **`audit_manager_url`** — environment variable pointing to the Audit Manager endpoint the middleware POSTs CloudEvents to.
- **`audit_anonymous_failures`** — optional flag that, when true, causes non-2xx anonymous requests to be audited.
- **`request.state.audit_actor`** — Partner API controller hook: the controller sets this field to supply actor identity to the middleware.
- **`request.state.audit_outcome`** — Partner API controller hook: the controller sets this to override outcome derivation when the HTTP status code is not a reliable signal (errors wrapped in 200).

## Cross-references

- Audit Manager (the platform service receiving CloudEvents payloads)
- Staff Portal API (`openg2p-registry-staff-portal-api`, repo `openg2p-registry-gen2-apis`)
- Partner API (`openg2p-registry-partner-api`, repo `openg2p-registry-gen2-apis`)
- Beneficiary Portal API (`openg2p-registry-bene-portal-api`, repo `openg2p-registry-gen2-apis`)
- `openg2p-fastapi-common` (shared platform library deliberately excluded from carrying the middleware)
- Keycloak (JWT issuer underpinning Staff Portal API auth)
- `iam_core` / `AuthMiddleware` (upstream auth middleware for Staff Portal API)
- `keymanager_helper` (signature verification used in Partner API controllers)
- Functional Specifications and API Reference pages for Audit Manager (event schema and HTTP contract)

## Notes for synthesis

- The Beneficiary Portal API gap is explicitly called out in the source table — entity pages for the registry BFF cluster should flag this as a known missing integration.
- The no-shared-library decision is a deliberate architectural choice worth surfacing on both the Audit Manager entity page and any concept page covering the audit pattern; it explains why three near-identical middleware files will exist in the same repo.
- The Partner API v1 limitation (actor enrichment is opt-in, controllers don't yet set `request.state.audit_actor`) means most Partner API audit events currently land as anonymous — this is a meaningful caveat for anyone relying on audit trails for partner calls.
- The 403 JWT-decode recovery in Staff Portal API (reading the bearer token when `AuthMiddleware` already validated it) is a non-obvious implementation detail that belongs on the entity page for Staff Portal API or its audit middleware sub-page.
