---
title: Approval Workflow Engine (AWE) — README
type: source
slug: source-gitbook-platform-platform-services-approval-workflow-engine-readme
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/README.md
related: []
tags:
  - awe
  - approval-workflow
  - platform-services
  - registry
  - pbms
  - keycloak
  - webhook
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 57c96b9356025d41f498c5054dc4a2ac3e601c0de1754539fffbc0d601ed819e
source_urls:
  - 'https://docs.openg2p.org/platform/platform-services/approval-workflow-engine'
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/approval-workflow-engine/README.md`, which is the top-level overview for the Approval Workflow Engine platform service within the OpenG2P documentation.

## Summary

The Approval Workflow Engine (AWE) is an OpenG2P platform-level microservice that manages configurable, multi-stage approval flows for caller modules such as Registry (change requests) and PBMS (disbursements). It is explicitly scoped to one responsibility: resolve a chain of approvers, gate a caller-owned artifact on their sequential decisions, and notify the caller via signed webhook when the outcome is known. AWE is not a general BPMN or business-process orchestrator. It is built with FastAPI, async SQLAlchemy, and PostgreSQL; runs as a shared instance per environment on Kubernetes; and integrates with Keycloak for JWT verification and approver/group resolution. Callers interact with AWE via REST API and receive state-change notifications via HMAC-signed webhooks with exponential-backoff retry; approver end-users always interact through their caller module's UI, never directly with AWE.

## Key claims

- AWE is caller-agnostic: callers supply `(artifact_type, artifact_id, context)` and a callback URL; AWE only stores the identifier and a context snapshot.
- Policies are versioned; in-flight requests remain pinned to the policy version they started with, so policy edits never alter mid-flight approvals.
- Approver resolution supports five rule types per stage: `user` (literal), `role` (Keycloak), `group` (Keycloak), `expression` (JSONLogic over request context), and `http` (caller-side HTTP resolver). Rules within a stage are unioned.
- Decision modes supported: `all`, `any-N`, `quorum:N`, `percentage:P`. Skip rules (`skip_if` JSONLogic, `on_empty`) handle conditional bypass and zero-approver stages.
- Webhook delivery uses HMAC signing with exponential backoff: 1m → 5m → 15m → 1h → 6h over approximately 7 hours before giving up.
- Request creation is idempotent via an `Idempotency-Key` header to prevent duplicate approval flows on retried calls.
- Every state transition emits an immutable `approval_event` row; a full timeline API is exposed per request.
- AWE is deployed as one shared instance per environment (default) but isolated per-module deployments are supported where needed.
- Approver end-users never interact with AWE directly; the caller service proxies `/v1/awe/tasks` and decision endpoints on behalf of users.
- All dependency licenses are permissive open-source; no GPL/copyleft components.
- Source code is at `https://github.com/OpenG2P/awe`.

## Terminology introduced

- **AWE** — Approval Workflow Engine; the platform service described by this document.
- **Policy** — a versioned configuration object defining the stages, approver rules, and decision modes for a class of artifacts.
- **Stage** — a single step within a policy, with its own approver rule set and decision mode.
- **Artifact** — the caller-owned object under review (e.g., a change request in Registry or a disbursement batch in PBMS); AWE stores only its identifier, not its content.
- **Context** — a snapshot of key-value data passed at request creation time, used by JSONLogic expressions and HTTP resolver rules to determine approvers.
- **Task** — a unit of work assigned to a specific approver for a given stage of an approval request.
- **Decision** — an approver's response to a task (approve or reject).
- **Approval request** — the AWE-side record tracking one artifact through its full approval lifecycle.
- **`skip_if`** — a JSONLogic expression on a stage that causes the stage to be bypassed if it evaluates to true.
- **`on_empty`** — a stage-level setting governing behaviour when approver resolution yields zero approvers.
- **`any-N`** — a decision mode requiring at least N approvals from the resolved approver pool to advance a stage.
- **`quorum:N`** — a decision mode requiring N approvals.
- **`percentage:P`** — a decision mode requiring P% of resolved approvers to approve.
- **Idempotency-Key** — HTTP header used to deduplicate retried `POST /v1/awe/requests` calls.

## Cross-references

- Registry (change requests are cited as the primary caller module)
- PBMS (disbursements are cited as a second caller module)
- Keycloak (used for JWT/JWKS token verification and admin API for role/group-based approver resolution)
- JSONLogic (used as the rule engine for expression-based approver resolution and skip conditions)
- Kubernetes + Helm (deployment platform)
- PostgreSQL (data store for policies, requests, tasks, events, webhook records)
- Scenarios catalog (`scenarios.md`) — referenced for a full index of approval patterns
- Functional Specifications (`functional-specifications.md`) — policy model, state machine, webhook contract detail
- API Reference (`api-reference.md`) — rendered from OpenAPI 3.1
- Technical Architecture (`technical-architecture.md`) — design rationale, scalability, engine state machine
- Deployment (`deployment.md`) — Helm chart, configuration reference, Keycloak prerequisites
- Testing (`testing.md`) — pytest smoke tests, in-memory SQLite strategy
- Versions (`versions.md`) — chart and image version listing

## Notes for synthesis

- The document explicitly positions AWE as a focused, single-purpose service (not a BPMN engine), which is an important design rationale for an entity page.
- The shared-per-environment vs. isolated-per-module deployment topology decision is flagged as architecture-significant and documented further in `technical-architecture.md`.
- The sequence diagrams (two-stage happy path and cancellation) are valuable for a future flow page but are too detailed to replicate in a source summary; the entity page should reference them as the canonical description of the caller-proxy interaction pattern.
- The claim that callers must proxy AWE endpoints (approvers never talk to AWE directly) is a non-obvious architectural constraint worth surfacing prominently in entity and concept synthesis.
- Webhook retry schedule (specific timing: 1m, 5m, 15m, 1h, 6h, ~7h total) is a concrete operational detail that should be preserved in the entity page rather than left only in `functional-specifications.md`.
- No contradictions detected within this document. Full policy model, state machine details, and OpenAPI spec are deferred to sub-pages not yet ingested.

## Links in the source

- [https://github.com/OpenG2P/awe](https://github.com/OpenG2P/awe)
