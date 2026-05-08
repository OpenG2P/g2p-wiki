---
title: 'Source: Approval Workflow Engine (AWE) — README'
type: source
slug: source-gitbook-platform-platform-services-approval-workflow-engine-readme
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/README.md
related:
  - concept-approval-workflow
  - concept-openg2p-deployment
  - concept-openg2p-stack
tags:
  - approval-workflow
  - awe
  - platform-services
  - keycloak
  - fastapi
  - postgresql
  - webhook
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: a30061049ef73693634cbaed12f8e88c9241fb27a215089176dfea8733fc3e1f
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/README.md`, the top-level README for the Approval Workflow Engine (AWE) platform service.

## Summary

The Approval Workflow Engine (AWE) is a platform-level OpenG2P service that handles configurable multi-stage approval workflows for caller modules such as the Registry (change requests) and PBMS (disbursements). It is deliberately narrow in scope: it resolves an approver chain, gates a caller-owned artifact on sequential decisions, and signals the caller via signed webhooks when the outcome is known — it is not a general-purpose BPMN or process orchestration engine. AWE is built with FastAPI, async SQLAlchemy, and PostgreSQL, and is designed to be deployed once per caller module (e.g., `registry-awe`, `pbms-awe`) on Kubernetes for clean isolation. Approvers never interact with AWE directly; the caller service proxies all AWE task and decision calls on behalf of its UI users. Policy versions are immutable once active, so in-flight requests remain pinned to the policy version under which they were created.

## Key claims

- AWE is caller-agnostic: callers pass `(artifact_type, artifact_id, context)` plus a callback URL; AWE stores only the identifier and a context snapshot used for approver resolution.
- Five approver rule types per stage: literal `user`, Keycloak `role`, Keycloak `group`, `expression` (JSONLogic over request context), and `http` (escape hatch calling the caller's own resolver endpoint); rules union within a stage.
- Four decision modes: `all`, `any-N`, `quorum:N`, `percentage:P`; skip rules (`skip_if` JSONLogic, `on_empty`) handle conditional bypass and zero-approver stages.
- Every edit to an active policy creates a new draft version; in-flight requests remain pinned to the version they started with.
- State changes are pushed to callers via HMAC-signed webhooks with exponential backoff retries (1m → 5m → 15m → 1h → 6h) over ~24 hours before giving up.
- Idempotent request creation is supported via an `Idempotency-Key` header on `POST /v1/awe/requests`.
- Every state transition writes an immutable `approval_event` row; the API exposes a full per-request timeline.
- Auth is Keycloak-native: inbound bearer tokens are verified against JWKS; approver/group lookups use the Keycloak admin API.
- Designed for one AWE deployment per caller module (`registry-awe`, `pbms-awe`, …) for isolation.
- The caller UI never talks to AWE directly — the caller service proxies `/v1/awe/tasks` and decision calls.
- Technology stack: Python 3.11+, FastAPI, Uvicorn, asyncpg, SQLAlchemy 2.x (async), Pydantic Settings, Keycloak OIDC, JSONLogic, React + Vite + TypeScript admin UI, PostgreSQL, Kubernetes + Helm. All licenses are permissive (no GPL).
- Active development version: Helm chart `0.0.0-develop`, Docker image `openg2p/openg2p-awe:develop`.
- Source code at `https://github.com/OpenG2P/awe`.

## Terminology introduced

- **AWE** — Approval Workflow Engine; the platform service described here.
- **policy** — a versioned configuration defining stages, approver rules, and decision modes for a given artifact type.
- **stage** — one step in an approval chain; each stage has one or more approver rules and a decision mode.
- **decision mode** — how many approvers must act to advance a stage (`all`, `any-N`, `quorum:N`, `percentage:P`).
- **skip rule** — a `skip_if` JSONLogic expression or `on_empty` flag that bypasses a stage conditionally.
- **artifact** — the caller-owned object being approved (e.g., a Registry change request or a PBMS disbursement); AWE stores only its identifier and context, not its content.
- **task** — an AWE record representing one approver's pending decision on one stage of one request.
- **approval_event** — an immutable audit log row emitted on every state transition.
- **Idempotency-Key** — HTTP header used to deduplicate retried `POST /v1/awe/requests` calls.
- **`http` rule type** — an escape-hatch approver rule that calls the caller's own resolver endpoint to determine approvers dynamically.

## Cross-references

- Registry (change requests are a primary caller artifact type)
- PBMS — Programme and Beneficiary Management System (disbursements are a primary caller artifact type)
- Keycloak (identity provider for JWT verification, role and group lookups)
- JSONLogic (rule engine used for `expression` approver rules and `skip_if` conditions)
- Scenarios catalog (`scenarios.md`, linked from the source) — one-page index of every approval pattern AWE handles
- Functional Specifications (`functional-specifications.md`) — policy model, lifecycle state machine, webhook contract
- API Reference (`api-reference.md`) — REST endpoints from OpenAPI 3.1
- Technical Architecture (`technical-architecture.md`) — design rationale, scalability, delivery guarantees
- Deployment (`deployment.md`) — Docker Compose local dev, Helm chart, Keycloak prerequisites
- Testing (`testing.md`) — Pytest smoke tests with in-memory SQLite

## Notes for synthesis

- The one-AWE-per-module deployment model (rather than a shared multi-tenant AWE) is a deliberate isolation choice; the technical architecture page is cited as where the rationale is documented.
- The source explicitly states AWE is not a BPMN engine or general-purpose workflow orchestrator — entity pages should preserve this scoping boundary clearly.
- The webhook retry schedule (1m → 5m → 15m → 1h → 6h, ~24 hours total) is specific and load-bearing for callers designing their recovery logic.
- The proxy pattern (caller service proxies AWE on behalf of its UI) is architecturally significant and should be surfaced in any entity or flow page covering AWE.
- The versioned-policy pinning behaviour (in-flight requests stay on the version they started with) is a non-obvious invariant with operational implications during policy rollouts.
