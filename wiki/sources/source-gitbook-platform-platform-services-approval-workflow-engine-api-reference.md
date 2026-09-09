---
title: Approval Workflow Engine — API Reference
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-api-reference
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/api-reference.md
related: []
tags:
  - approval-workflow-engine
  - api-reference
  - platform-services
  - openapi
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 7bf772b371f1ec12c7a1fbcf537c9448dff9f76772ab3b4ca747196dfc7f2228
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/api-reference
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/api-reference.md`, rendered from the live OpenAPI 3.1 spec at `https://github.com/OpenG2P/awe/blob/develop/docs/openapi.json`.

## Summary

The Approval Workflow Engine (AWE) exposes a REST API under base path `/v1/awe/`. The OpenAPI spec is committed to the AWE repo and CI regenerates it from the FastAPI application on every push touching `src/`, keeping endpoint signatures, response shapes, status codes, and error codes in lockstep with the implementation. The page draws a hard distinction between the five endpoints a Caller service uses (plus one inbound webhook it must implement) and the admin/operator surface that powers AWE's own portal. A running instance exposes the live spec at `/v1/awe/openapi.json` with interactive UIs at `/v1/awe/docs` (Swagger) and `/v1/awe/redoc`. Error responses across all endpoints follow a standard envelope with `AWE-NNN` error codes in `errors[0].errorCode`.

## Key claims

- AWE's base path is `/v1/awe/`; the canonical machine-readable spec is `docs/openapi.json` in the `OpenG2P/awe` repo on the `develop` branch.
- CI regenerates the OpenAPI spec from the FastAPI app on every `src/`-touching push — the spec is always in sync with the running code.
- A Caller integration requires exactly five outbound calls to AWE: `POST /v1/awe/requests` (submit artifact for approval), `POST /v1/awe/requests/{id}/cancel` (abort), `GET /v1/awe/tasks?assignee=me` (fetch open tasks for an approver), `POST /v1/awe/tasks/{task_id}/decision` (record approve/reject/abstain), and optionally `GET /v1/awe/requests/{id}` (per-request state for UI rendering).
- Callers must implement one inbound webhook handler at the `callback_url` they supply on request creation; AWE POSTs signed events there on every status-changing transition.
- The webhook contract (body schema and three signed headers) is declared under the OpenAPI 3.1 top-level `webhooks:` field in the same spec file.
- Webhook security: Callers must validate the `X-Approval-Signature` HMAC and deduplicate on `X-Approval-Event-Id`, returning 2xx within a configured timeout.
- The `GET /v1/awe/tasks?assignee=me` endpoint expands `me` to the token's `sub` claim from the forwarded approver JWT, returning open tasks across all requests and policies for that user.
- The `GET /v1/awe/requests/{id}` endpoint is optional — callers can rely solely on webhooks to drive UI state rather than polling.
- All non-2xx responses carry a standard error envelope with `errors[0].errorCode` set to an `AWE-NNN` code; the full catalog is on a separate error-codes page.
- The full endpoint set beyond the Caller surface covers policy CRUD, version management, simulate, delegations, audit log, and delivery retry — these are admin/operator endpoints serving AWE's bundled portal.
- The spec includes 24 named schemas: `ApproverRuleIn`, `ApproverRuleOut`, `CancelRequest`, `CreateRequestIn`, `CreateRequestOut`, `DecisionIn`, `DecisionOut`, `ErrorDetail`, `EventOut`, `HTTPValidationError`, `HealthPayload`, `HealthResponse`, `PolicyCreate`, `PolicyOut`, `PolicyVersionOut`, `RequestOut`, `SimulateRequest`, `SimulateResponse`, `SimulateStageOut`, `StageIn`, `StageOut`, `TaskOut`, `ValidationError`, `VersionPayload`, `VersionResponse`, `WebhookEvent`.

## Terminology introduced

- **Caller** — a service that integrates with AWE to submit artifacts for approval and forward approver actions; distinct from the AWE admin/operator surface.
- **policy_key** — identifier for an AWE approval policy that a Caller references when submitting a request.
- **artifact_type / artifact_id** — Caller-side identifiers for the object being approved; AWE treats these as opaque references.
- **`assignee=me`** — a special value on `GET /v1/awe/tasks` that expands to the `sub` claim of the forwarded JWT, scoping the task list to the current approver.
- **`X-Approval-Signature`** — HMAC header on outbound AWE webhooks that Callers must validate.
- **`X-Approval-Event-Id`** — idempotency key on outbound webhooks; Callers must deduplicate on it.
- **`AWE-NNN`** — error code format for AWE's standard error envelope.
- **`callback_url`** — URL registered by the Caller at request creation time; AWE POSTs signed webhook events there.

## Cross-references

- Approval Workflow Engine (AWE) — the service this API belongs to
- AWE error codes catalog (separate `error-codes.md` page in the same GitBook section)
- AWE OpenAPI spec at `docs/openapi.json` in the `OpenG2P/awe` GitHub repo
- FastAPI — the framework AWE is built on (inferred from CI regeneration pattern)
- OpenG2P platform services

## Notes for synthesis

- The Caller vs. admin surface distinction is architecturally significant and should be carried into any entity page for AWE: integrators touch only 5 endpoints, not the full surface.
- The optional nature of `GET /v1/awe/requests/{id}` is a design choice worth capturing — AWE is designed so webhooks alone can drive Caller UI state.
- The OpenAPI 3.1 `webhooks:` field usage is notable — it means the outbound contract is machine-readable from the same spec artifact as the REST endpoints.
- This page deliberately contains no duplicated endpoint prose — it points at the live spec. An entity page for AWE should follow the same pattern and point at `docs/openapi.json` rather than enumerating paths.
- The schema list (24 types) gives a useful signal about data model complexity but should not be reproduced in an entity page; point at the spec instead.
