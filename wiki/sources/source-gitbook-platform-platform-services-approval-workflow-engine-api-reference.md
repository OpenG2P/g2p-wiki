---
title: AWE API Reference
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-api-reference
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/api-reference.md
related:
  - entity-awe
tags:
  - awe
  - approval-workflow
  - api
  - openapi
  - webhook
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 7bf772b371f1ec12c7a1fbcf537c9448dff9f76772ab3b4ca747196dfc7f2228
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/api-reference
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/api-reference.md`, rendered from the live OpenAPI 3.1 spec at `https://github.com/OpenG2P/awe/blob/develop/docs/openapi.json`.

## Summary

The AWE API Reference describes the REST surface of the Approval Workflow Engine, base path `/v1/awe/`. The spec is machine-generated from the FastAPI app on every `src/`-touching CI push, so endpoint signatures, response shapes, and error codes stay in lockstep with the code. The document distinguishes two audiences: Caller services (application modules that submit artifacts for approval) and operators (who manage policies, delegations, and audit logs via AWE's bundled portal). A Caller integration requires only five outbound endpoints plus one inbound webhook handler; everything else in the spec is admin surface. AWE delivers status events to Callers via signed webhooks posted to a `callback_url` registered at request creation time.

## Key claims

- Base path for all AWE endpoints is `/v1/awe/`.
- The live OpenAPI spec is served at `/v1/awe/openapi.json`; interactive UIs at `/v1/awe/docs` (Swagger) and `/v1/awe/redoc`.
- CI regenerates `docs/openapi.json` from the FastAPI app on every push touching `src/`, keeping the spec in lockstep with the code.
- Caller-facing surface is exactly five outbound endpoints: `POST /v1/awe/requests`, `POST /v1/awe/requests/{id}/cancel`, `GET /v1/awe/tasks?assignee=me`, `POST /v1/awe/tasks/{task_id}/decision`, and optionally `GET /v1/awe/requests/{id}`.
- `GET /v1/awe/tasks?assignee=me` expands `me` to the token's `sub` claim; the Caller forwards the approver's JWT, and AWE returns all open tasks assigned to that user across all requests and policies.
- The Caller implements one inbound webhook handler at its own `callback_url`; AWE POSTs to it on every status-changing event (`request_approved`, `request_rejected`, `request_cancelled`).
- Webhook payloads are signed with HMAC; the header is `X-Approval-Signature`. Callers must validate the signature and deduplicate on `X-Approval-Event-Id`.
- All non-2xx responses use AWE's standard error envelope with an `AWE-NNN` error code in `errors[0].errorCode`.
- The full webhook contract (body schema and signed headers) is declared in the OpenAPI spec under the top-level `webhooks:` field, using the OpenAPI 3.1 feature.
- The admin surface (policy CRUD, simulate, delegations, audit log, delivery retry) is served from AWE's bundled portal and is not used by Caller services.

## Terminology introduced

- **Caller** — an OpenG2P service or module that submits artifacts to AWE for approval and implements the inbound webhook handler.
- **policy_key** — identifier for an AWE approval policy; passed by the Caller when creating a request to determine which workflow applies.
- **artifact_type / artifact_id** — the Caller's own identifiers for the object being put through approval.
- **callback_url** — the Caller-owned endpoint URL registered at request creation; AWE POSTs signed webhook events to it.
- **awe_request_id** — AWE's identifier for an approval request; the Caller joins this against its own artifact rows to build an inbox.
- **`assignee=me`** — a symbolic token in the task-list query that AWE expands to the `sub` claim of the forwarded JWT.
- **X-Approval-Signature** — HMAC signature header on outbound webhooks; Callers must validate it.
- **X-Approval-Event-Id** — idempotency/deduplication header on outbound webhooks.
- **AWE-NNN** — error code format in AWE's standard error envelope (`errors[0].errorCode`).
- **simulate** — admin endpoint that dry-runs a policy version to preview stage resolution without creating a real request.

## Cross-references

- Approval Workflow Engine (AWE) — the service this API belongs to
- OpenG2P platform services — the broader grouping AWE lives within
- Error codes page (`error-codes.md`) — companion reference listing full AWE-NNN catalog with HTTP statuses and retry guidance
- OpenG2P IAM / OIDC — implied by JWT forwarding pattern (`sub` claim expansion)

## Notes for synthesis

- The source page explicitly notes that `GET /v1/awe/requests/{id}` is optional for Callers — synthesis should flag this as an integration choice, not a requirement.
- The webhook is declared under OpenAPI 3.1's top-level `webhooks:` field; tooling that only handles 3.0 will miss the webhook contract. Worth noting in the entity page.
- The source does not describe the admin surface in detail — it only mentions that policy CRUD, simulate, delegations, audit log, and delivery retry exist. Synthesis of the entity page will need the full OpenAPI spec (or a dedicated admin-surface source) to characterise those endpoints.
- The `me` shorthand in `GET /v1/awe/tasks?assignee=me` is a non-obvious API design decision worth surfacing in the entity page's public surface characterisation.
- The source references a companion `error-codes.md` page; that page is not present in this source batch — synthesis should flag that the full error catalog is in a sibling document not yet ingested.
