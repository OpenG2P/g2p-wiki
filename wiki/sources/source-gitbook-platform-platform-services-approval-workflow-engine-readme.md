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
  - keycloak
  - webhooks
  - registry
  - pbms
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 64ca6f6fb456b46597fdb67a7c385ca407f7305ff44baf2ccba59dec6bd9c502
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/approval-workflow-engine/README.md`, the top-level README for the Approval Workflow Engine (AWE) platform service.

## Summary

AWE is a shared, caller-agnostic, multi-stage approval workflow engine for OpenG2P, built with FastAPI, async SQLAlchemy, and PostgreSQL, deployed as a single instance per environment on Kubernetes. Callers (Registry, PBMS, others) post an artifact identifier plus a context snapshot and a callback URL; AWE resolves the chain of approvers from a versioned policy, gates the artifact on their decisions, and notifies callers via signed HMAC webhooks with exponential-backoff retries. It is not a BPMN engine — it does exactly one thing: resolve approvers, track decisions, and signal outcomes. Approvers never interact with AWE directly; caller services proxy AWE task and decision endpoints on their behalf. The source repository has moved from GitHub to GitLab; images now publish to GitLab Container Registry.

## Key claims

- AWE is a **platform-level shared service**, not embedded in any single module; one instance serves Registry, PBMS, and any future caller.
- **Caller-agnostic design**: AWE stores only `(artifact_type, artifact_id, context_snapshot)` — it has no knowledge of the artifact's internal shape.
- **Versioned policies**: editing an active policy creates a new draft version; in-flight requests stay pinned to the version they started with, so policy changes never affect mid-flight approvals.
- **Five approver rule types per stage**: `user` (literal), `role` (Keycloak role), `group` (Keycloak group), `expression` (JSONLogic over request context), `http` (escape hatch to caller-side resolver). Rules within a stage are unioned.
- **Four decision modes**: `all`, `any-N`, `quorum:N`, `percentage:P`.
- **Skip rules** (`skip_if` JSONLogic, `on_empty`) support conditional bypass and zero-approver stages.
- **Push notifications via signed webhooks** with HMAC signature + timestamp; retry schedule: 1m → 5m → 15m → 1h → 6h, abandons after ~24 hours.
- **Idempotent request creation** via `Idempotency-Key` header prevents duplicate approval flows on caller retries.
- **Immutable audit log**: every state transition emits an `approval_event` row; full timeline exposed via API.
- **Keycloak-native auth**: inbound bearer tokens verified against JWKS; approver/group resolution uses the Keycloak admin API.
- Caller UI never talks to AWE directly — the caller service proxies `/v1/awe/tasks` and decision calls, keeping auth and CORS simple.
- A **dedicated per-module deployment** is an option where isolated administration is needed, but shared-per-environment is the default topology.
- Technology stack: Python 3.11+, FastAPI, Uvicorn, asyncpg, SQLAlchemy 2.x (async), Pydantic Settings, JSONLogic, React + Vite + TS admin UI, PostgreSQL; all licenses permissive (no GPL).
- Current release: Helm chart `0.0.0-develop`, Docker image `openg2p/openg2p-awe-openg2p-awe:develop` — active development.
- Source has **moved to GitLab** (`https://github.com/OpenG2P/awe` redirects); artefacts before `v1.0.0` remain on Docker Hub and GitHub Helm repo.

## Terminology introduced

- **AWE** — Approval Workflow Engine; the shared platform service name.
- **Policy** — a versioned configuration object defining stages, approver rules, and decision modes for a class of artifacts.
- **Stage** — one step in a multi-stage approval chain; has its own approver rules and decision mode.
- **Decision mode** — how many approvers must act for a stage to complete: `all`, `any-N`, `quorum:N`, `percentage:P`.
- **Task** — an AWE record representing one approver's pending action for a specific request stage.
- **approval_event** — immutable audit row emitted on every state transition.
- **Skip rule** (`skip_if`, `on_empty`) — JSONLogic-based conditions that allow a stage to be bypassed.
- **`http` rule type** — escape hatch approver-resolution rule that calls a caller-supplied resolver endpoint.
- **Idempotency-Key** — HTTP header used to dedup retried `POST /v1/awe/requests` calls.
- **Scenarios catalog** — linked page (`scenarios.md`) indexing every approval pattern AWE handles mapped to the config knob that produces it.

## Cross-references

- Registry (Social Registry) — primary caller; change requests route through AWE for approval.
- PBMS (Payments and Benefits Management System) — second named caller; disbursements pass through AWE.
- Keycloak — identity provider used for JWT verification, role/group resolution, and admin API calls.
- OpenAPI 3.1 spec — API Reference page (`api-reference.md`) renders the live spec.
- Helm chart in `openg2p-helm` repository — shared chart repository for deployment.
- Linked sub-pages: Functional Specifications, API Reference, Technical Architecture, Deployment, Testing, Scenarios catalog.

## Notes for synthesis

- AWE is a **new platform service** not previously covered in the wiki; an entity page (`entity-awe`) should be created.
- The proxy pattern (caller service mediates all approver interactions with AWE) is architecturally significant and worth capturing in a flow page for Registry change-request approval.
- The `http` rule type (caller-side resolver endpoint) is an extensibility escape hatch — worth flagging in the entity page as it implies a runtime dependency back on the caller.
- The move to GitLab is noted but the source URL still points to `github.com/OpenG2P/awe` — synthesis should note this may be a documentation lag.
- Webhook retry schedule (`1m → 5m → 15m → 1h → 6h`, ~24h total) is a concrete operational fact worth surfacing in the entity page's deployment/operations section.
- No version beyond `0.0.0-develop` has shipped; confidence in production readiness claims should be flagged as `medium` in the entity page until a stable release exists.
