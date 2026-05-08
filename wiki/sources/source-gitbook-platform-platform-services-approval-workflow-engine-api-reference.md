---
title: Approval Workflow Engine — API Reference
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-api-reference
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/api-reference.md
related:
  - concept-approval-workflow
tags:
  - approval-workflow
  - api
  - openapi
  - awe
  - platform-services
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 83aea3d33115bc43db06c17a0089bac464aee839631998cdfd9e9c2b9df5a461
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/api-reference
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/api-reference.md`, rendered from the live OpenAPI 3.1 spec at `https://raw.githubusercontent.com/OpenG2P/awe/develop/docs/openapi.json`.

## Summary

This page is a thin GitBook wrapper around the AWE OpenAPI spec — it renders the live spec directly rather than duplicating endpoint details in prose. The API base path is `/v1/awe/`. The spec is CI-regenerated from the FastAPI application on every `src/`-touching push, keeping endpoint signatures, response shapes, status codes, and error codes in lockstep with the code. A running AWE instance also exposes the spec at `/v1/awe/openapi.json` and interactive UIs at `/v1/awe/docs` (Swagger) and `/v1/awe/redoc`. The page also documents the outbound webhook contract (AWE → caller) via the OpenAPI 3.1 `webhooks:` field.

## Key claims

- AWE base path is `/v1/awe/`.
- The canonical machine-readable spec lives at `https://github.com/OpenG2P/awe/blob/develop/docs/openapi.json`; a live instance exposes it at `/v1/awe/openapi.json`.
- CI regenerates the spec from the FastAPI app on every push touching `src/`, so the spec is always in sync with the code.
- Interactive API UIs are available at `/v1/awe/docs` (Swagger) and `/v1/awe/redoc` on a running instance.
- The API surface covers four resource groups: policies (CRUD, versioning, activation, simulation), requests (create, get, cancel, events), tasks (list, claim, decision), and infra (health, version, config).
- Policy versioning is explicit — endpoints address `{policy_key}/versions/{version}` directly; a separate activate endpoint promotes a version.
- AWE supports request simulation (`POST /v1/awe/policies/{policy_key}/versions/{version}/simulate`) before activating a policy.
- Outbound webhooks fire on every status-changing event; the webhook body schema and three signed headers are declared in the OpenAPI `webhooks:` field under the name `approval-event`.
- The callback URL for webhooks is set on the request at creation time (`callback_url` field in `CreateRequestIn`).
- Schema types exposed in the spec include: `ApproverRuleIn/Out`, `PolicyCreate/Out`, `PolicyVersionOut`, `CreateRequestIn/Out`, `RequestOut`, `TaskOut`, `EventOut`, `DecisionIn/Out`, `SimulateRequest/Response/StageOut`, `StageIn/Out`, `WebhookEvent`, `HealthPayload/Response`, `VersionPayload/Response`, `CancelRequest`, `ErrorDetail`, `HTTPValidationError`, `ValidationError`.

## Terminology introduced

- **AWE** — Approval Workflow Engine; the service name abbreviated in path prefixes and repo name.
- **policy** — a named approval configuration, versioned; governs how requests are routed through stages and approvers.
- **policy version** — an immutable snapshot of a policy; must be explicitly activated before it governs new requests.
- **request** — a unit of work submitted to AWE for approval processing under a specific policy version.
- **task** — a unit of work assigned to an individual approver as part of processing a request; can be claimed and then decided upon.
- **callback_url** — the URL AWE POSTs webhook events to, set on the request at creation time.
- **approval-event** — the webhook event name in the OpenAPI `webhooks:` field; fired on every request status change.

## Cross-references

- Approval Workflow Engine (AWE) — the service this API belongs to.
- OpenG2P platform services layer.
- FastAPI — the Python framework used to implement AWE (implied by CI spec generation from FastAPI app).

## Notes for synthesis

- This GitBook page contains no prose endpoint documentation — it defers entirely to the OpenAPI spec. The spec at `docs/openapi.json` in the `openg2p/awe` repo is the authoritative source for all endpoint and schema detail.
- The resource groups (policies, requests, tasks, infra) and the webhook contract are the meaningful structural signals; the entity synthesis pass should characterise AWE's surface using these groupings rather than enumerating paths.
- The simulation endpoint is a notable affordance worth calling out in the entity page — it allows callers to dry-run a policy version before activation.
- Policy versioning semantics (draft → activated) are implied by the activate endpoint but not fully described here; the entity page should note this lifecycle is documented more fully in other AWE GitBook pages.
