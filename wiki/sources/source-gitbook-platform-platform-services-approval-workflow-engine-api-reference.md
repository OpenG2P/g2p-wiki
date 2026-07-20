---
title: AWE API Reference (GitBook)
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-api-reference
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/api-reference.md
related: []
tags:
  - awe
  - approval-workflow
  - api-reference
  - openapi
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: df0c8d5628f30d8d57ec49e907fd887add1e62ad64054200d5d9af1ead3be98b
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/api-reference
---
## Origin

GitBook page at `platform/platform-services/approval-workflow-engine/api-reference.md`, rendered from the live OpenAPI 3.1 spec at `docs/openapi.json` in the AWE repository (`gitlab.com/openg2p/awe`).

## Summary

This page is the API reference for the Approval Workflow Engine (AWE), whose base path is `/v1/awe/`. The spec is machine-generated from the FastAPI app on every `src/`-touching push to the AWE repo, keeping endpoint signatures and error codes in lockstep with the code. The page draws a sharp boundary between the **Caller integration surface** (five outbound endpoints plus one inbound webhook the Caller must implement) and the broader **admin/operator surface** (policy CRUD, simulate, delegations, audit log, delivery retry) that powers AWE's own portal. Non-2xx responses always return a standard AWE error envelope using `AWE-NNN` error codes. The webhook contract (body schema and signed headers) is declared in the OpenAPI spec under the top-level `webhooks:` field (an OpenAPI 3.1 feature), making it discoverable from the same artifact as the REST endpoints.

## Key claims

- AWE's full API lives under the `/v1/awe/` base path; the live OpenAPI spec is served at `/v1/awe/openapi.json`, Swagger UI at `/v1/awe/docs`, and ReDoc at `/v1/awe/redoc`.
- CI regenerates `docs/openapi.json` from the FastAPI source on every push that touches `src/`, ensuring the spec is always in lockstep with the running code.
- A Caller service (i.e., any OpenG2P service that needs approval gating) touches exactly five outbound AWE endpoints: `POST /v1/awe/requests` (submit), `POST /v1/awe/requests/{id}/cancel` (abort), `GET /v1/awe/tasks?assignee=me` (inbox for an approver), `POST /v1/awe/tasks/{task_id}/decision` (record a decision), and optionally `GET /v1/awe/requests/{id}` (per-request state for inline UI panels).
- The `GET /v1/awe/tasks?assignee=me` endpoint expands `me` to the JWT `sub` claim and returns open tasks assigned to that approver across all requests and policies; the Caller joins this with its own artifact rows by `awe_request_id` to build its per-Caller inbox.
- AWE calls back to the Caller via a signed `POST {callback_url}` webhook on every status-changing event; the Caller must validate the `X-Approval-Signature` HMAC, dedup on `X-Approval-Event-Id`, and return 2xx within the configured timeout.
- Webhook event types that drive Caller-side side effects are `request_approved`, `request_rejected`, and `request_cancelled`.
- Everything beyond the five Caller endpoints (policy CRUD, simulate, delegations, audit log, delivery retry) is admin/operator surface and is not part of a standard Caller integration.
- Every non-2xx response returns a standard error envelope with an `AWE-NNN` code in `errors[0].errorCode`; the full catalog is on a separate Error codes page.
- The `POST /v1/awe/requests` payload includes `policy_key`, `artifact_type`, `artifact_id`, `context`, `callback_url`, and `requester`.

## Terminology introduced

- **Caller** — an OpenG2P service that integrates with AWE to gate artifact actions behind an approval flow; distinct from AWE itself and from approvers.
- **Caller integration surface** — the subset of AWE endpoints a Caller service needs (five outbound + one inbound webhook); contrasted with the admin/operator surface.
- **policy_key** — the identifier passed by a Caller when submitting an approval request, selecting which approval policy governs the flow.
- **artifact_type / artifact_id** — opaque identifiers the Caller supplies to AWE so AWE can reference back to the Caller-owned object under approval.
- **awe_request_id** — AWE's identifier for an approval request; returned from `POST /v1/awe/requests` and used by the Caller to join its artifact rows with the AWE task list.
- **X-Approval-Signature** — HMAC header AWE adds to outbound webhooks; Caller must validate.
- **X-Approval-Event-Id** — idempotency header on outbound webhooks; Caller must dedup on this.
- **AWE-NNN** — structured error code format in AWE's standard error envelope.
- **`assignee=me`** — special value on `GET /v1/awe/tasks` that expands to the JWT `sub` claim of the forwarded approver token.

## Cross-references

- Approval Workflow Engine (AWE) — the service this API belongs to
- AWE Error codes page (`error-codes.md`) — full catalog of `AWE-NNN` codes referenced from the error envelope description
- OpenAPI 3.1 spec at `docs/openapi.json` in the AWE GitLab repo — canonical source for all endpoint and webhook schemas
- FastAPI — the web framework generating the spec
- OpenG2P Keycloak / IAM — implied by JWT-forwarding pattern for approver identity on `GET /v1/awe/tasks` and `POST /v1/awe/tasks/{task_id}/decision`

## Notes for synthesis

- The page explicitly does not duplicate endpoint details in prose — synthesis should point at the OpenAPI spec rather than enumerate AWE's full endpoint list. Only the five Caller-facing endpoints are worth calling out by name in an entity page.
- The JWT-forwarding pattern (`GET /v1/awe/tasks?assignee=me` with the approver's JWT) is architecturally notable: AWE does not maintain its own user session; it delegates identity to the Caller, which forwards the approver's token. This is worth capturing in the AWE entity page under Public surface or Rationale.
- The `GET /v1/awe/requests/{id}` endpoint is marked optional and the page notes AWE itself does not restrict reads — access control for the inline approval-state panel is the Caller's responsibility. This is a non-obvious security boundary worth flagging in synthesis.
- The page references a separate Error codes page (`error-codes.md`) that should be ingested as its own source to capture the full `AWE-NNN` catalog.
- The webhook uses OpenAPI 3.1's `webhooks:` field, which is noteworthy for tooling compatibility — not all OpenAPI clients support 3.1 webhooks.
