---
title: Approval Workflow Engine (AWE) — README
type: source
slug: source-gitbook-platform-platform-services-approval-workflow-engine-readme
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/README.md
related:
  - concept-openg2p-stack
  - entity-awe
  - entity-openg2p-deployment
  - entity-pbms
tags:
  - awe
  - approval-workflow
  - platform-services
  - fastapi
  - keycloak
  - webhook
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 96f19427bcda4d91f84e51afd8ee4fee4f18cd77ee2f2745aa6410674f6a8555
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/README.md` — the top-level README for the Approval Workflow Engine (AWE) platform service.

## Summary

AWE is a platform-level, caller-agnostic multi-stage approval service for OpenG2P. Caller modules (Registry, PBMS, others) post an artifact identifier plus a context snapshot; AWE resolves the approver chain from a versioned policy, tracks decisions stage by stage, and signals outcomes back via signed HMAC webhooks. It is explicitly not a BPMN engine — its single responsibility is approver-chain resolution, decision gating, and caller notification. It is built with FastAPI, async SQLAlchemy, and PostgreSQL, and is designed to run as one shared instance per environment with optional per-module isolated deployments. Approvers never interact with AWE directly; they interact through their module's own UI, which proxies AWE task and decision endpoints on their behalf.

## Key claims

- AWE is deployed as a **shared instance per environment** by default, serving all caller modules; per-module isolated deployments are supported as an alternative.
- Callers pass `(artifact_type, artifact_id, context)` plus a callback URL; AWE stores only the identifier and a context snapshot — it has no knowledge of the artifact's shape.
- Every edit to an active policy creates a new draft version; in-flight requests remain pinned to the version they started with, ensuring policy changes never affect mid-flight approvals.
- Five approver rule types per stage: literal `user`, Keycloak `role`, Keycloak `group`, `expression` (JSONLogic over request context), and `http` (escape hatch to a caller-side resolver endpoint). Rules union within a stage.
- Four decision modes: `all`, `any-N`, `quorum:N`, `percentage:P`; skip rules (`skip_if` JSONLogic, `on_empty`) handle conditional bypass and zero-approver stages.
- Webhook delivery uses HMAC signatures with exponential backoff (1 m → 5 m → 15 m → 1 h → 6 h) over approximately 24 hours before giving up.
- `Idempotency-Key` header on `POST /v1/awe/requests` prevents duplicate approval flows from caller retries.
- Every state transition emits an immutable `approval_event` row; the API exposes a full timeline per request.
- Auth is Keycloak-native: inbound bearer tokens verified against JWKS; approver and group lookups use the Keycloak admin API.
- The caller UI **proxies** `/v1/awe/tasks` and decision calls — approvers never call AWE directly — keeping auth and CORS simple and allowing callers to enrich the approver inbox with artifact detail.
- Technology stack is entirely permissive open-source (Python 3.11+, FastAPI, asyncpg, SQLAlchemy 2.x async, PostgreSQL, React + Vite + TS, Helm/Kubernetes). No GPL dependencies.
- Current release is `0.0.0-develop` (active development); Docker image `openg2p/openg2p-awe:develop`.

## Terminology introduced

- **AWE** — Approval Workflow Engine; the shared platform service for multi-stage approvals.
- **policy** — a versioned configuration that defines stages, approver rules, and decision modes for a given artifact type (e.g., `registry.cr.v1`).
- **stage** — one step in an approval chain, with its own approver rule set and decision mode.
- **decision mode** — how many approvals are required to satisfy a stage: `all`, `any-N`, `quorum:N`, `percentage:P`.
- **artifact** — the caller-owned object requiring approval (e.g., a Registry change request, a PBMS disbursement); AWE stores only its identifier.
- **context** — a snapshot of caller-supplied key-value pairs used by AWE for approver resolution (e.g., `{district: "D1"}`).
- **task** — an approver's pending decision item for a specific stage of a specific request.
- **approval_event** — an immutable audit log row emitted on every state transition.
- **skip_if / on_empty** — JSONLogic-based skip rules that allow conditional bypass of a stage or handling of stages that resolve to zero approvers.
- **Idempotency-Key** — HTTP header used to deduplicate retried `POST /v1/awe/requests` calls.
- **http rule** — an approver rule type that calls a caller-side HTTP resolver endpoint to dynamically return approver identities.

## Cross-references

- OpenG2P Registry (change requests are a primary caller artifact type)
- PBMS / Payments Building Block (disbursements are a second caller artifact type)
- Keycloak (OIDC/JWT auth, JWKS verification, role/group lookups via admin API)
- AWE Functional Specifications page (`functional-specifications.md`)
- AWE API Reference page (`api-reference.md`)
- AWE Technical Architecture page (`technical-architecture.md`)
- AWE Deployment page (`deployment.md`)
- AWE Testing page (`testing.md`)
- AWE Scenarios catalog (`scenarios.md`)

## Notes for synthesis

- The README is the top-level overview; four linked sub-pages (functional-specifications, api-reference, technical-architecture, deployment) carry detail that should each produce their own source pages before an entity page is written.
- The "shared per environment" vs "per-module isolated" deployment distinction is an important architectural choice documented further in `technical-architecture.md#deployment-topology-shared-per-environment-default` — synthesis of an entity page should surface this tradeoff.
- AWE is explicitly positioned as a narrowly-scoped approval gating service, not a general BPMN engine — this is a key design rationale worth carrying into the entity page.
- The proxy pattern (caller UI → caller service → AWE) is architecturally significant and should be reflected in any cross-layer flow pages for Registry or PBMS approval flows.
- The `0.0.0-develop` version signals this is under active development; confidence in stable API surface should be tempered accordingly until a stable release tag is available.
