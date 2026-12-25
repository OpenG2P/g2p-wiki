---
title: AWE API Reference
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-api-reference
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/api-reference.md
related: []
tags:
  - approval-workflow
  - api
  - awe
  - platform-services
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 09780c4ec8aff76d603e4b5eff17502d02b08a5f70cf776b776d925fa8e0dbe0
source_urls:
  - https://docs.openg2p.org/platform/platform-services/approval-workflow-engine/api-reference
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/api-reference.md`, rendered from the live OpenAPI 3.1 spec at `https://github.com/OpenG2P/awe/blob/develop/docs/openapi.json`.

## Summary

This page is the REST API reference for the Approval Workflow Engine (AWE), base path `/v1/awe/`. The spec is CI-generated from the FastAPI app on every `src/`-touching push, so the page defers entirely to the live [`docs/openapi.json`](https://github.com/OpenG2P/awe/blob/develop/docs/openapi.json) rather than duplicating endpoint details in prose. The document draws a sharp distinction between the **Caller API surface** — the five outbound endpoints plus one inbound webhook that integrating services actually implement — and the full admin/operator surface (policy CRUD, simulate, delegations, audit log, delivery retry) that powers AWE's own portal. Caller integrations forward the approver's JWT to AWE on task-related endpoints; AWE resolves `?assignee=me` to the token's `sub` claim. All non-2xx responses return a standard error envelope with an `AWE-NNN` code; the full catalog is on a companion `error-codes.md` page. Webhook events are declared under the OpenAPI 3.1 `webhooks:` field, keeping the outbound contract discoverable from the same artifact as the inbound API.

## Key claims

- Base path is `/v1/awe/`; a running instance also exposes the live spec at `/v1/awe/openapi.json`, Swagger UI at `/v1/awe/docs`, and ReDoc at `/v1/awe/redoc`.
- The OpenAPI spec ([`docs/openapi.json`](https://github.com/OpenG2P/awe/blob/develop/docs/openapi.json)) is the authoritative source; CI regenerates it from the FastAPI app on every `src/`-touching push.
- Caller integration requires exactly five outbound calls to AWE: `POST /v1/awe/requests` (submit for approval), `POST /v1/awe/requests/{id}/cancel` (withdraw), `GET /v1/awe/tasks?assignee=me` (fetch open tasks for an approver), `POST /v1/awe/tasks/{task_id}/decision` (record approve/reject/abstain), and optionally `GET /v1/awe/requests/{id}` (render an inline approval-state panel).
- The Caller also implements one inbound endpoint (`POST {callback_url}`) to receive signed AWE webhooks; this endpoint is not served by AWE but is called by it.
- `?assignee=me` on the tasks list endpoint expands to the JWT `sub` claim; Callers filter to their own policies by passing `?policy_key=` once per policy.
- Webhook payloads include `X-Approval-Signature` (HMAC) and `X-Approval-Event-Id` (dedup) headers; Callers must validate the signature and dedup on the event id.
- Webhook event types are `request_approved`, `request_rejected`, and `request_cancelled`.
- All non-2xx responses carry an `AWE-NNN` code at `errors[0].errorCode`; the full catalog is on a separate error-codes page.
- The admin surface (policy CRUD, simulate, delegations, audit log, delivery retry) is served from AWE's bundled portal; Caller services do not call it.
- One AWE instance serves multiple Callers; one approver can hold tasks across all of them, so Callers must filter by `policy_key` to scope task lists to their own artifacts.
- Webhook outbound contract is declared under the OpenAPI 3.1 `webhooks:` top-level field, co-located with the rest of the API spec.

## Terminology introduced

- **Caller** — a service that integrates with AWE to request approval for its own artifacts; it owns the callback URL and the approver-facing UI.
- **policy_key** — a string identifier for an approval policy; Callers pass it when submitting requests and use it to filter task queries.
- **artifact_type / artifact_id** — Caller-supplied identifiers for the thing being approved; AWE is agnostic to their meaning.
- **callback_url** — the Caller-implemented HTTPS endpoint that AWE POSTs webhook events to.
- **AWE-NNN error code** — structured error code returned in `errors[0].errorCode` on all non-2xx responses.
- **X-Approval-Signature** — HMAC header AWE adds to every outbound webhook so the Caller can verify authenticity.
- **X-Approval-Event-Id** — idempotency header on outbound webhooks; Callers should dedup on this value.
- **request_approved / request_rejected / request_cancelled** — the three webhook event types AWE emits on status-changing transitions.
- **abstain** — a valid decision value alongside `approve` and `reject`; semantics are policy-defined.

## Cross-references

- Approval Workflow Engine (AWE) service
- AWE error codes catalog (`error-codes.md` sibling page)
- AWE OpenAPI spec ([`docs/openapi.json`](https://github.com/OpenG2P/awe/blob/develop/docs/openapi.json) in the `OpenG2P/awe` GitHub repo)
- AWE bundled admin portal (policy CRUD, simulate, delegations, audit log, delivery retry)

## Notes for synthesis

- The page deliberately contains no prose duplication of the OpenAPI spec; entity synthesis for AWE should point at [`docs/openapi.json`](https://github.com/OpenG2P/awe/blob/develop/docs/openapi.json) rather than re-enumerating endpoints from this page.
- The Caller/admin surface split is architecturally significant: entity synthesis should distinguish the narrow caller-facing surface (~5 endpoints + 1 webhook) from the broader admin surface when characterising AWE's public API.
- JWT forwarding pattern is notable: AWE does not hold its own user sessions; the Caller forwards the approver's JWT and AWE resolves identity from the token. This has security and multi-tenancy implications worth capturing in the entity page.
- The `abstain` decision value is mentioned without detailed semantics — the entity or concept page should flag this as potentially policy-dependent and check the OpenAPI spec for the full enum.
- Delivery retry is listed as an admin surface capability but not elaborated; the entity page should note this gap and check the OpenAPI spec.
