---
title: Integration with Registry — Audit Manager (GitBook)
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
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 505c18b5c42cb4554b2dfa499b238f0978467d17c19bbefc1f49ca1f1504261e
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/integration-with-registry
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/integration-with-registry/README.md`, part of the Audit Manager section under Platform Services.

## Summary

This document describes how OpenG2P registry BFFs (Backends For Frontend) emit audit events to Audit Manager. Each BFF installs its own copy of `AuditMiddleware` — there is no shared library — which wraps every incoming request, calls the inner stack, and ships a CloudEvents 1.0 payload to Audit Manager via fire-and-forget async task. Two BFFs are currently integrated (Staff Portal API and Partner API); the Beneficiary Portal API is listed but not yet integrated. The two implementations follow identical interface principles but diverge on actor identity extraction and outcome derivation due to their different auth models (Keycloak JWT vs. signed envelope in request body). The middleware is disabled by default and requires both `audit_enabled=true` and a non-empty `audit_manager_url` to activate.

## Key claims

- Each registry BFF carries its own copy of `AuditMiddleware`; there is no shared library for it. This is deliberate: decoupling audit changes from the `openg2p-fastapi-common` release cycle, accepting drift risk.
- The audit middleware is registered as the outermost wrapper in `main.py`, placed after any upstream auth middleware so it sees populated `request.state.auth` post-handler.
- Audit emission logic: requests with an actor identity are always audited; unauthenticated requests returning 2xx are skipped; unauthenticated non-2xx requests are audited as anonymous only when `audit_anonymous_failures=true`; health probes, OpenAPI surfaces, and OPTIONS preflights are always skipped.
- The CloudEvents envelope is POSTed to Audit Manager via `asyncio.create_task` (fire-and-forget); errors are logged and never raised to the caller.
- The middleware is a no-op unless both `audit_enabled=true` and a non-empty `audit_manager_url` are configured.
- Staff Portal API sources actor identity from `request.state.auth` (Keycloak JWT, populated by upstream `AuthMiddleware`). On 403s it re-decodes the bearer JWT to identify the user that lacked permission.
- Partner API sources actor identity from `request.state.audit_actor`, set by the controller after parsing the signed envelope (opt-in). Controllers may also set `request.state.audit_outcome` to override HTTP status code, because partner-api wraps errors in 200 responses.
- The CloudEvents `source` field is set per registry deployment via the Helm chart (e.g., `/openg2p/fr-staff-portal-api` for Farmer Registry), so multiple registries sharing one Audit Manager can be distinguished. Registries on older Platform versions sent a fixed source string and can only be told apart via request logs.

## Terminology introduced

- **BFF (Backend For Frontend)** — a backend service layer tailored to a specific frontend client (e.g., staff portal, partner system, beneficiary portal), each with its own auth model and middleware configuration.
- **AuditMiddleware** — per-BFF middleware class that intercepts API calls, decides whether to emit an audit event, and ships a CloudEvents payload to Audit Manager.
- **CloudEvents 1.0** — the event envelope format used for audit payloads.
- **`audit_anonymous_failures`** — config flag controlling whether unauthenticated requests that return non-2xx are audited with an anonymous actor.
- **`audit_skip_paths`** — Staff Portal API config list of paths excluded from auditing (per-page UI configuration, theme and language loads).
- **`request.state.audit_actor`** — partner-api convention for controllers to inject actor identity into the request state for the audit middleware to pick up.
- **`request.state.audit_outcome`** — partner-api convention for controllers to override the outcome classification when HTTP 200 wraps a logical error.

## Cross-references

- Audit Manager (platform service)
- Staff Portal API (`openg2p-registry-staff-portal-api`, repo `openg2p-registry-gen2-apis`)
- Partner API (`openg2p-registry-partner-api`, repo `openg2p-registry-gen2-apis`)
- Beneficiary Portal API (`openg2p-registry-bene-portal-api`, repo `openg2p-registry-gen2-apis`)
- `openg2p-fastapi-common` (shared library deliberately excluded from carrying the middleware)
- Audit Manager Functional Specifications (referenced for event schema and HTTP contract)
- Audit Manager API Reference (referenced for HTTP contract details)
- Keycloak (JWT auth provider for Staff Portal API)
- `keymanager_helper` (signature verification utility used by Partner API)

## Notes for synthesis

- The "no shared library" design decision is explicitly justified in the source; entity pages for the BFFs and for Audit Manager should capture this rationale.
- The backward-compatibility note (older Platform versions used a fixed source string) is a known operational limitation worth flagging in any entity page covering Audit Manager multi-registry deployments.
- Beneficiary Portal API is listed as "not yet integrated" — this is a known gap worth tracking in the research queue if audit coverage is a topic of interest.
- The source references two downstream documents (Functional Specifications and API Reference) within the Audit Manager section that may carry the event schema; those should be ingested to complete the audit event data model.
