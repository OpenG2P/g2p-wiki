---
title: Approval Workflow Engine (AWE) — README
type: source
slug: source-gitbook-platform-platform-services-approval-workflow-engine-readme
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/README.md
related:
  - entity-awe
tags:
  - approval
  - workflow
  - platform-service
  - fastapi
  - keycloak
  - webhook
  - registry
  - pbms
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: ae29c2d92744794a942360a825f386932a0d8af3df9f563795b0dac8b3f2582b
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/README.md` — the top-level README for the Approval Workflow Engine platform service.

## Summary

The Approval Workflow Engine (AWE) is a shared platform service that governs configurable multi-stage approvals for OpenG2P modules such as Registry (change requests) and PBMS (disbursements). It is explicitly scoped to one task: resolving a chain of approvers, gating a caller-owned artifact on their decisions, and signalling the caller via signed webhook when the outcome is known. AWE is caller-agnostic — callers pass an artifact identifier and context; AWE never knows the artifact's shape. Policies are versioned so in-flight requests remain pinned to the version they started with. Built on FastAPI + async SQLAlchemy + PostgreSQL, it is designed for horizontal scaling on Kubernetes and deployed as one shared instance per environment, though per-module isolated deployments are supported. Source code has moved to GitLab at `https://gitlab.com/openg2p/awe`.

## Key claims

- AWE is **not** a BPMN engine or general-purpose workflow orchestrator; its scope is limited to resolving approvers, gating artifacts, and signalling callers.
- Callers pass `(artifact_type, artifact_id, context)` plus a callback URL; AWE stores only the identifier and a context snapshot used for approver resolution.
- Every edit to an active policy creates a new draft version; in-flight requests stay pinned to the version they started with, so policy changes never rewrite mid-flight approvals.
- Five approver rule types per stage: literal `user`, Keycloak `role`, Keycloak `group`, `expression` (JSONLogic over request context), and `http` (escape hatch calling the caller's own resolver endpoint). Rules union within a stage.
- Four decision modes per stage: `all`, `any-N`, `quorum:N`, `percentage:P`.
- Skip rules (`skip_if` JSONLogic, `on_empty`) handle conditional bypass and zero-approver stages.
- Outbound notifications are push-only (signed HMAC webhooks), with exponential backoff retries at 1 m → 5 m → 15 m → 1 h → 6 h over approximately 24 hours before giving up.
- Request creation is idempotent via an `Idempotency-Key` header — retried POSTs never create duplicate approval flows.
- Every state transition emits an immutable `approval_event` row; the API exposes a full timeline per request.
- Approvers never talk to AWE directly — the caller service proxies `/v1/awe/tasks` and decision calls on behalf of its end users, keeping auth and CORS handling in the caller.
- Inbound bearer tokens are verified against Keycloak JWKS; approver and group lookups use the Keycloak admin API.
- AWE exposes an admin UI at `/admin` (React + Vite + TypeScript) for policy management.
- Default deployment is one shared AWE instance per environment; per-module isolated deployment is an explicitly supported alternative.
- Artefacts released before the GitLab migration (`v1.0.0`) remain on Docker Hub and the GitHub Helm repo; post-migration images publish to the GitLab Container Registry and the shared `openg2p/charts` catalogue.
- All technology stack components use permissive open-source licenses (MIT, Apache 2.0, BSD-3, PSF, PostgreSQL License) — no GPL dependencies.

## Terminology introduced

- **AWE** — Approval Workflow Engine; the shared platform service described in this document.
- **artifact** — the caller-owned object being approved (e.g., a change request or disbursement); AWE stores only its identifier, not its data.
- **policy** — versioned configuration object defining the ordered stages and approver rules for a given artifact type.
- **stage** — one step in a multi-stage approval chain, carrying its own approver rules and decision mode.
- **decision mode** — the quorum rule for a stage: `all`, `any-N`, `quorum:N`, or `percentage:P`.
- **skip_if** — a JSONLogic expression evaluated against request context; when true, the stage is bypassed.
- **on_empty** — the behavior when a stage resolves to zero approvers (approve-automatically or reject).
- **task** — an approver's pending action item for a specific approval request; surfaced through the caller's UI via proxy.
- **approval_event** — immutable audit row emitted on every state transition; forms the full timeline of a request.
- **Idempotency-Key** — request header used to deduplicate retried `POST /v1/awe/requests` calls.
- **context** — a JSON snapshot passed by the caller at request creation time, used by AWE for approver resolution expressions but not otherwise interpreted.

## Cross-references

- Registry — uses AWE for change-request approval flows.
- PBMS — uses AWE for disbursement approval flows.
- Keycloak — provides JWT/JWKS verification, role membership, and group membership for approver resolution.
- OpenG2P platform services — AWE is positioned as a shared platform-level service within this layer.
- Sibling AWE documentation pages: Functional Specifications (`functional-specifications.md`), API Reference (`api-reference.md`), Technical Architecture (`technical-architecture.md`), Deployment (`deployment.md`), Testing (`testing.md`).
- OpenG2P GitLab Repositories (`operations/deployment/gitlab-repositories.md`) — referenced for post-migration artefact locations.

## Notes for synthesis

- The entity page `entity-awe.md` should reflect the GitLab migration prominently: source code, Docker images, and Helm charts all live at `gitlab.com/openg2p/awe` / `gitlab.com/openg2p/charts` post-move; only pre-`v1.0.0` artefacts remain on Docker Hub / GitHub.
- The caller-proxy pattern is architecturally load-bearing and non-obvious: no approver UI component ever calls AWE directly. This belongs in the entity page's Public surface and Cross-layer flows sections.
- AWE's explicit non-scope (not BPMN, not a general orchestrator) is meaningful for the entity page's Rationale section — the Technical Architecture page (`technical-architecture.md`) reportedly explains why this design was chosen over Camunda and polling alternatives.
- The `http` rule type (escape hatch to a caller-side resolver endpoint) introduces a runtime coupling back from AWE to the caller that could affect deployment ordering and failure modes — worth flagging in entity synthesis.
- Version table shows only `0.0.0-develop` (in progress), indicating AWE is not yet at a stable release on GitLab; the entity page should note this maturity status.
