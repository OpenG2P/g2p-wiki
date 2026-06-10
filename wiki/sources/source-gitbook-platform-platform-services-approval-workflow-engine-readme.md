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
  - registry
  - pbms
  - keycloak
  - webhook
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: a30061049ef73693634cbaed12f8e88c9241fb27a215089176dfea8733fc3e1f
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/README.md`, the top-level README for the Approval Workflow Engine (AWE) platform service.

## Summary

AWE is a platform-level, caller-agnostic multi-stage approval service for OpenG2P modules. Callers (Registry, PBMS, and others) submit an artifact identifier plus a context snapshot; AWE resolves the approver chain from a versioned policy, tracks decisions stage by stage, and fires signed HMAC webhooks back to the caller when the outcome is known. It is explicitly not a BPMN engine — its single responsibility is gating a caller-owned artifact on configurable approver decisions. It is built on FastAPI, async SQLAlchemy, and PostgreSQL, designed for horizontal scaling on Kubernetes, with one deployment per caller module (`registry-awe`, `pbms-awe`, …) for isolation. Approvers never communicate with AWE directly; the caller service proxies all AWE task and decision endpoints on their behalf.

## Key claims

- AWE is **caller-agnostic**: it stores only `(artifact_type, artifact_id, context)` plus a callback URL; it does not inspect the artifact's shape.
- **One AWE deployment per caller module** (`registry-awe`, `pbms-awe`, …) is the intended topology for isolation.
- Every policy edit creates a new draft version; in-flight requests remain pinned to the version they started on, so policy changes never retroactively affect running approvals.
- Five approver rule types per stage: `user` (literal), `role` (Keycloak role), `group` (Keycloak group), `expression` (JSONLogic over request context), and `http` (escape-hatch to a caller-side resolver endpoint). Rules union within a stage.
- Four decision modes: `all`, `any-N`, `quorum:N`, `percentage:P`.
- Skip rules (`skip_if` JSONLogic, `on_empty`) handle conditional bypass and zero-approver stages.
- Webhooks use HMAC signatures and retry with exponential backoff (1 min → 5 min → 15 min → 1 h → 6 h) over approximately 24 hours before giving up.
- `POST /v1/awe/requests` is idempotent via an `Idempotency-Key` header; retries never create duplicate approval flows.
- Every state transition emits an `approval_event` row; the API exposes a full timeline per request (immutable audit log).
- Caller UI never talks to AWE directly — the caller service proxies `/v1/awe/tasks` and decision calls; this keeps auth and CORS simple.
- AWE exposes an admin UI at `/admin` (React + Vite + TypeScript).
- All components use permissive open-source licenses; no GPL dependencies.
- Technology stack: Python 3.11+, FastAPI, asyncpg, SQLAlchemy 2.x (async), Pydantic Settings, Keycloak OIDC (JWT/JWKS), JSONLogic, PostgreSQL, Kubernetes + Helm.
- Helm chart at version `0.0.0-develop`; Docker image `openg2p/openg2p-awe:develop` — active development as of the source date.
- Source code: GitHub at `https://github.com/OpenG2P/awe`.

## Terminology introduced

- **AWE (Approval Workflow Engine)** — platform-level multi-stage approval service; one deployment per caller module.
- **policy** — versioned configuration that defines stages, approver rules, and decision modes for a given artifact type.
- **stage** — one step in the approver chain; has a decision mode and one or more approver rules.
- **decision mode** — how many approvals a stage requires: `all`, `any-N`, `quorum:N`, `percentage:P`.
- **approver rule types** — `user`, `role`, `group`, `expression`, `http` — define who is eligible to approve a stage.
- **skip rules** — `skip_if` (JSONLogic condition) and `on_empty` — allow a stage to be bypassed conditionally.
- **approval_event** — immutable audit row emitted on every state transition.
- **task** — an approver's individual pending decision on a request, surfaced via `/v1/awe/tasks`.
- **context** — a snapshot of caller-supplied data attached to a request and used by `expression` and `http` resolver rules.
- **Idempotency-Key** — HTTP header used to deduplicate retried `POST /v1/awe/requests` calls.
- **`registry.cr.v1`** — example policy key used in the two-stage scenario; naming convention `<caller>.<artifact_type>.<version>`.

## Cross-references

- Registry (OpenG2P Registry module) — primary caller of AWE for change-request approvals.
- PBMS (Payments and Benefits Management System) — named as a second caller for disbursement approvals.
- Keycloak — identity provider used for bearer-token verification (JWKS), and for role/group-based approver resolution via the admin API.
- OpenG2P platform services — AWE is positioned as a shared platform-level service.
- Scenarios catalog (`scenarios.md`) — linked sub-page cataloguing every approval pattern AWE handles.
- Functional Specifications, API Reference, Technical Architecture, Deployment, and Testing pages — linked as the detailed documentation set for AWE.

## Notes for synthesis

- The source describes AWE as still in **active development** (`0.0.0-develop`); the entity page for AWE should set `confidence: medium` and note pre-release status.
- The one-deployment-per-caller-module topology is an explicit architectural choice with isolation as the stated rationale; worth capturing in the entity's `## Rationale` section.
- The proxy pattern (caller service intermediates all approver interactions with AWE) is a non-obvious design decision — it is not a standard arrangement; the entity page should surface it in `## Public surface` or `## Rationale`.
- The webhook retry schedule (five steps over ~24 h) and the HMAC signing contract are semantically significant for integrators; they belong in the entity page's `## State and lifecycle` or a dedicated flow page, not just in the source summary.
- The source does not describe the database schema in detail; the migration files (when available under `raw/repos/awe/`) should be consulted before writing the entity's `## Data model` section — the five table names (`policy`, `request`, `task`, `event`, `webhook`) are implied by the architecture diagram but not explicitly confirmed.
- No contradiction with other known sources detected, but AWE is not yet referenced from any other ingested source in the current wiki state.
