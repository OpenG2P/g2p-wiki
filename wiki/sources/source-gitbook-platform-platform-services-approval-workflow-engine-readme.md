---
title: Approval Workflow Engine (AWE) — README
type: source
slug: source-gitbook-platform-platform-services-approval-workflow-engine-readme
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/README.md
related: []
tags:
  - approval-workflow
  - platform-services
  - awe
  - registry
  - pbms
  - keycloak
  - webhooks
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: 9dd4e3d287e9d731ae9521404b31dd378913ea95155a4dae8abe2a2f653d1203
source_urls:
  - https://docs.openg2p.org/platform/platform-services/approval-workflow-engine
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/README.md`, the top-level README for the Approval Workflow Engine (AWE) platform service.

## Summary

AWE is a shared, caller-agnostic, multi-stage approval workflow engine built on FastAPI + async SQLAlchemy + PostgreSQL and deployed as one shared instance per environment serving all OpenG2P caller modules (Registry, PBMS, and others). It does exactly one thing: resolve a chain of approvers for a caller-submitted artifact, gate the artifact on their decisions, and signal the caller via signed HMAC webhooks when the outcome is known. It is explicitly not a BPMN engine or general-purpose orchestrator. Policies are versioned so in-flight requests are never affected by policy edits. Approvers interact only with the caller's own UI; the caller proxies AWE's task and decision endpoints on their behalf — AWE never surfaces directly to end users. The source code lives at `github.com/OpenG2P/awe`.

## Key claims

- AWE is a **platform-level shared service** — one deployment per environment serves all caller modules; per-module isolated deployments are a supported but non-default option.
- Callers pass `(artifact_type, artifact_id, context)` plus a callback URL; AWE stores only an identifier and a context snapshot — it never inspects or owns the artifact itself.
- **Five approver rule types** per stage: `user` (literal), `role` (Keycloak), `group` (Keycloak), `expression` (JSONLogic over request context), `http` (escape hatch to caller's resolver endpoint). Rules union within a stage.
- **Four decision modes**: `all`, `any-N`, `quorum:N`, `percentage:P`. Conditional bypass via `skip_if` (JSONLogic) and `on_empty` rules.
- **Versioned policies**: every edit to an active policy creates a new draft version; in-flight requests remain pinned to the version they started on.
- **Push notifications via signed HMAC webhooks**: retries with exponential backoff (1m → 5m → 15m → 1h → 6h) over ~24 hours before giving up.
- **Idempotent request creation** via `Idempotency-Key` header — retried `POST /v1/awe/requests` calls never create duplicate approval flows.
- **Immutable audit log**: every state transition emits an `approval_event` row; a full timeline is exposed per request via API.
- **Keycloak-native auth**: inbound bearer tokens verified against JWKS; approver and group lookups use the Keycloak admin API.
- Approvers **never talk to AWE directly** — the caller service proxies `/v1/awe/tasks` and decision endpoints; approvers interact with the caller's own UI only.
- Technology stack: Python 3.11+, FastAPI, Uvicorn, asyncpg, SQLAlchemy 2.x (async), Pydantic Settings, Keycloak OIDC, JSONLogic, React+Vite admin UI, PostgreSQL, Kubernetes+Helm. All licenses permissive (no GPL).
- Detailed sub-pages exist for: Functional Specifications, API Reference, Technical Architecture, Deployment, Testing, and Versions.

## Terminology introduced

- **AWE** — Approval Workflow Engine; the name used throughout OpenG2P for this service.
- **artifact** — the caller-owned object being gated on approval (e.g., a Registry change request or a PBMS disbursement); AWE only holds its identifier.
- **policy** — a versioned configuration object that defines the stages, approver rules, and decision modes for a given approval flow type (identified by `policy_key`).
- **stage** — one step in a multi-stage approval chain, with its own approver rule set and decision mode.
- **task** — an AWE record representing a pending approval action assigned to a specific approver for a specific stage.
- **decision mode** — how many approver actions are required to satisfy a stage (`all`, `any-N`, `quorum:N`, `percentage:P`).
- **skip rule** (`skip_if`, `on_empty`) — JSONLogic-based conditions that allow a stage to be bypassed conditionally.
- **`http` resolver** — an escape-hatch approver rule type that delegates approver resolution to a caller-side HTTP endpoint.
- **`approval_event`** — the immutable audit-log row written for every AWE state transition.
- **`Idempotency-Key`** — HTTP header used on `POST /v1/awe/requests` to prevent duplicate approval flows on caller retry.

## Cross-references

- Registry (change requests are a primary use case for AWE)
- PBMS (disbursements are a second named use case)
- Keycloak (used for JWT/JWKS auth and for role/group-based approver resolution via the Keycloak admin API)
- OpenG2P FastAPI Common (AWE is built on the shared FastAPI platform pattern used across OpenG2P services)
- AWE Functional Specifications sub-page (policy model, state machine, webhook contract, PII/security posture)
- AWE API Reference sub-page (OpenAPI 3.1 REST surface)
- AWE Technical Architecture sub-page (design rationale, alternatives considered, scalability model)
- AWE Deployment sub-page (Helm chart, Docker Compose, Keycloak prerequisites, operational runbook)
- AWE Testing sub-page (pytest smoke tests, in-memory SQLite strategy)
- AWE Versions sub-page (chart and image versions)
- AWE Scenarios catalog sub-page (index of every approval pattern AWE can model)

## Notes for synthesis

- The README is explicitly opinionated: AWE is **not** a BPMN engine or general-purpose orchestrator. This scoping decision should be captured in any entity page's Rationale section.
- The "caller proxies AWE" architecture pattern (approvers never hit AWE directly) is a non-obvious design choice with auth and UX implications — worth calling out in an entity page.
- The shared-per-environment default vs. per-module isolated deployment option is documented in the Technical Architecture sub-page; the entity page should reference that rather than resolve it here.
- The five rule types and four decision modes together define AWE's configuration space; the Scenarios catalog page maps these to concrete patterns — both should be referenced from any entity page.
- No contradiction with other known sources detected; AWE appears to be a new service not previously documented in the wiki.

## Links in the source

- [https://github.com/OpenG2P/awe](https://github.com/OpenG2P/awe)
