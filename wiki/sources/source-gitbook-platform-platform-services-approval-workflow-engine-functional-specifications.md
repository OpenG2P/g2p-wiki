---
title: 'AWE Functional Specifications: Policy Model, Stage Modes, Lifecycle, Webhooks'
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-functional-specifications
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/functional-specifications.md
related: []
tags:
  - approval-workflow
  - awe
  - platform-services
  - policy
  - webhooks
  - keycloak
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: d27b296fcd25ad5518f758b3c677a676a6af2970601ccf20ba3146f58bdca4b3
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/functional-specifications
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/functional-specifications.md`, part of the OpenG2P platform-services documentation for the Approval Workflow Engine (AWE).

## Summary

This document is the canonical functional specification for the Approval Workflow Engine (AWE), a shared platform service that manages multi-stage, rule-based approval workflows for OpenG2P modules such as Registry and PBMS. It defines the policy model (versioned blueprints of stages and approver rules), four stage completion modes, five approver rule types (including dynamic JSONLogic expression and HTTP resolver variants), a frozen context snapshot mechanism, skip rules, parallel stage groups, segregation-of-duties toggles, SLA/escalation behaviour, and an append-only audit log. AWE communicates state changes exclusively via outbound webhooks with HMAC-signed payloads and a six-attempt exponential retry schedule; notifications to approvers are explicitly delegated to the calling service. The document also enumerates v1 deferred features (webhook secret provisioning UI, auto-escalation, parallel stages, delegation, unified inbox) and answers common integration questions.

## Key claims

- A **policy** is versioned; at most one version per `policy_key` may be `active` at any time. Editing an active version is rejected (`409 AWE-007`); callers must draft a new version and activate it.
- New approval requests are pinned to the **currently active** policy version at creation time; activating a newer version does not re-route in-flight requests.
- Callers send only `policy_key` (no `policy_version`) when posting a request; AWE resolves the active version automatically.
- Stages run **sequentially by default**; stages sharing the same `parallel_group` value activate together and the group completes only when every stage in it is approved.
- Five approver rule types: `user` (literal), `role` (Keycloak realm or client role), `group` (Keycloak group path), `expression` (JSONLogic evaluated against the context snapshot), `http` (caller-hosted resolver returning `{"user_ids": [...]}`).
- Only `expression` and `http` rules read `request.context`; `user`, `role`, and `group` rules are static.
- `context` is stored frozen on the request row at creation and never modified; all stage resolutions (including Stage 2+) see the same snapshot.
- Rules within a stage **union**: a user is eligible if any rule resolves them. A rule with `kind: "observer"` does not gate completion; a rule with `required: true` adds a hard must-approve gate on top of the quorum mode.
- `forbid_self_approval` and `forbid_repeat_approvers` are policy-level segregation-of-duties toggles that filter approver lists at task-creation time; they do not affect observer rules.
- `on_empty: "block"` (the default) rejects the request if stage resolution returns zero approvers; `on_empty: "skip"` advances to the next stage silently.
- `skip_if` is a JSONLogic predicate evaluated when a stage becomes current; if truthy, the stage is skipped without creating tasks.
- SLA breach options per stage: `notify` (default, fires webhook only), `escalate` (adds new approver tasks from `escalation_rules`), `auto_approve`, `auto_reject`. Observer tasks have no `due_at` and are unaffected.
- Webhook payloads are HMAC-SHA256 signed with the value `timestamp + "." + raw_body`; callers should reject deliveries whose timestamp is more than ~5 minutes off wall clock.
- Webhook retry schedule: attempts at +1m, +5m, +15m, +1h, +6h (~27h total window); after `max_attempts` (default 6) the delivery is marked `exhausted`.
- Callers are responsible for deduplicating on `X-Approval-Event-Id` and processing events idempotently.
- **Notifications (email/SMS/push) are the Caller's responsibility**, not AWE's. AWE fires `stage_started` with the resolved assignee list; the Caller picks the channel and template.
- The `audit_action` table records admin/ops mutations (policy CRUD, activate/deactivate, cancel, delivery retry) with before/after snapshots; read operations and workflow state changes are NOT audited there.
- AWE operates under the shared `staff` Keycloak realm; audience verification is disabled in v1 so callers can forward end-user JWTs to task decision endpoints.
- Two admin roles: `AWE_ADMIN` (full read/write) and `AWE_VIEWER` (read-only), both client roles on `awe-admin-portal`, auto-provisioned by `keycloak-init`.
- `awe-admin-resolver` is a confidential service-account client AWE uses to call Keycloak's admin API for `role` and `group` rule resolution; its secret is auto-synced to a Kubernetes Secret by `keycloak-init`.
- The default deployment is **one shared AWE instance per environment** serving all modules, separated by `policy_key` namespacing; per-module instances are an option for isolated administration.
- `POST /v1/awe/requests` accepts an `Idempotency-Key` header; AWE stores the response and replays it on retry. Keys are retained indefinitely in v1.
- A decision (`approval_decision`) is append-only and cannot be reversed; to undo an approval, cancel the request and create a new one.
- Only `(artifact_type, artifact_id)` and the caller-supplied context snapshot are stored; the artifact itself stays in the caller's DB.
- An SMTP notifier scaffold lives in `src/awe/services/notifier.py` and is `enabled: false` by default; production deployments should leave it disabled.

## Terminology introduced

- **Policy** — versioned blueprint for approving a given `artifact_type`; identified by `policy_key`.
- **`policy_key`** — logical identifier for a policy (e.g. `registry.change_request`); namespaced by module.
- **Stage** — one sequential (or parallel) unit of an approval workflow; has a mode, SLA, skip rule, and one or more approver rules.
- **Stage mode** — `all`, `any-n` / `quorum`, `percentage`; governs how many approver approvals complete the stage.
- **`parallel_group`** — a label shared by stages that should activate simultaneously; the group completes only when every member stage is approved.
- **Approver rule** — one resolution definition within a stage (`user`, `role`, `group`, `expression`, `http`).
- **`kind: "observer"`** — a rule variant that gives users task visibility but excludes them from completion gating.
- **`required: true`** — rule flag that makes all resolved users mandatory approvers regardless of quorum mode.
- **`skip_if`** — JSONLogic predicate on a stage; if truthy when the stage becomes current, the stage is skipped.
- **`on_empty`** — stage setting controlling behaviour when zero approvers are resolved: `skip` or `block` (default).
- **Context snapshot** — the arbitrary JSON object sent by the caller at request creation, stored frozen and passed to `expression` and `http` rules.
- **`on_breach`** — stage SLA breach action: `notify` (default), `escalate`, `auto_approve`, `auto_reject`.
- **`escalation_rules`** — additional approver rules evaluated on SLA breach when `on_breach: escalate`.
- **`forbid_self_approval`** — policy toggle removing the requester from all approver lists.
- **`forbid_repeat_approvers`** — policy toggle removing prior-stage approvers from later stages.
- **`user_delegation`** — a time-windowed row redirecting new tasks from one user to a delegate.
- **`audit_action`** — append-only table recording admin/ops mutations; distinct from `approval_event`.
- **`approval_event`** — per-request event log driving webhooks (state machine transitions).
- **`webhook_delivery`** — row tracking one outbound webhook attempt, with retry schedule.
- **AWE_ADMIN / AWE_VIEWER** — Keycloak client roles on `awe-admin-portal` controlling admin access.
- **`awe-admin-resolver`** — confidential Keycloak service-account client AWE uses for role/group lookups.
- **Idempotency-Key** — optional request header on `POST /v1/awe/requests`; AWE replays stored response on duplicate.

## Cross-references

- Registry (references `registry.change_request` as an example `policy_key` and `artifact_type`)
- PBMS (referenced as another AWE caller with `pbms.*` policy namespace)
- Keycloak (used for JWT auth, role/group approver resolution, and client provisioning via `keycloak-init`)
- `keycloak-init` subchart (provisions AWE clients and roles in the `staff` realm)
- Staff portal UI (mentioned as an example Caller client: `registry-staff-portal`)
- AWE technical architecture document (cross-linked for deployment topology)
- AWE integration-with-Registry document (cross-linked for audience-claim rationale)
- `src/awe/services/notifier.py` (SMTP scaffold, disabled by default)
- Swagger UI at `/v1/awe/docs` (referenced as alternative to a missing Postman collection)

## Notes for synthesis

- The document explicitly lists features **deferred from v1**: webhook secret provisioning UI, auto-escalation on SLA breach, parallel stages (only modelled as multi-rule single stages for now), delegation/OOO, cross-module unified inbox, attachment upload/download, AWE-side notification channels, context schema validation, idempotency key TTL sweeper, and a Postman collection. Entity and comparison pages for AWE should flag these as known gaps.
- Audience verification being disabled in v1 is a documented security trade-off with a stated path to re-enabling it; the entity page should note this as a `needs-review`-worthy security posture.
- The "notifications are the Caller's responsibility" stance is a deliberate design decision repeated multiple times; the entity page should capture this as a Rationale item.
- The separation between `audit_action` (config/admin mutations) and `approval_event` (workflow state changes) is a non-obvious distinction that should be preserved in the entity page.
- The `on_empty: "block"` default is a deliberate safety choice to prevent silent auto-approvals from misconfigured policies; worth calling out in rationale.
