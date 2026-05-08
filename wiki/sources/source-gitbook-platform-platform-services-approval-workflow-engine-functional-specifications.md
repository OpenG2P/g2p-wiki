---
title: 'AWE Functional Specifications: Policy Model, Stage Modes, Lifecycle, Webhooks'
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-functional-specifications
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/functional-specifications.md
related:
  - concept-approval-workflow
tags:
  - approval-workflow-engine
  - awe
  - policy
  - workflow
  - webhooks
  - keycloak
  - platform-services
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 00738834d5a8de3196c1d132d0c28d50596bc2a72f847eb63e5e175fdba71b32
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/functional-specifications
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/functional-specifications.md` — the authoritative functional specification for OpenG2P's Approval Workflow Engine (AWE).

## Summary

AWE is a platform-level approval orchestration service. A **policy** is a versioned, multi-stage blueprint bound to an artifact type (e.g. `registry.change_request`); each stage carries one or more approver rules and a quorum mode. Stages execute sequentially by default, with an optional `parallel_group` field to activate groups of stages concurrently. A caller service creates an approval request by POSTing the `policy_key` plus an opaque `context` snapshot; AWE pins the request to the currently active policy version and drives a state machine through `pending → in_review → approved/rejected/cancelled/expired`, emitting webhook events at every state-changing transition. Notifications, post-approval business logic, and SLA responses beyond expiry marking are explicitly the caller's responsibility. AWE provides the mechanism; callers own the policy.

## Key claims

- A policy has `status` in `{draft, active, archived}`; at most one version per `policy_key` is `active` at any time; in-flight requests stay pinned to the version they were created under.
- Stage modes: `all` (every approver must approve), `any-n` / `quorum` (first N approvals), `percentage` (ceil of P%).
- Approver rule types: `user` (literal), `role` (Keycloak realm or client role), `group` (Keycloak group path), `expression` (JSONLogic against context), `http` (caller-side resolver returning `{"user_ids":[...]}`). Rules within a stage union — a user eligible by any rule is an eligible approver.
- Only `expression` and `http` rules consult `request.context`; `user`, `role`, and `group` rules are static.
- `context` is stored frozen on the request row at creation and never mutated; stage resolution in later stages sees the same snapshot — deterministic and replayable.
- `skip_if` (JSONLogic on a stage, evaluated when the stage becomes current) and `on_empty` (`skip` or `block`) are the two stage-skipping mechanisms; `on_empty` defaults to `block` to prevent accidental auto-approval.
- `parallel_group` causes stages sharing the same value to activate together; the group completes only when every stage in it is approved.
- A rule with `required: true` adds a hard gate on top of quorum: the named approver(s) must approve even if quorum is otherwise satisfied.
- A rule with `kind: "observer"` grants tasks for visibility only; observers do not gate stage completion, are not filtered by segregation-of-duties rules, and receive no `due_at`.
- `forbid_self_approval` and `forbid_repeat_approvers` are policy-level segregation-of-duties toggles; if they eliminate all approvers, `on_empty` decides.
- Delegation (`user_delegation` rows) redirect new tasks for a user to a delegate during a time window; existing open tasks are not retroactively reassigned.
- Reassignment (`POST /v1/awe/tasks/{id}/reassign`) closes the old task as `reassigned` and creates a fresh task for the new user; prior audit trail is preserved.
- Terminal states (`approved`, `rejected`, `cancelled`, `expired`) are final; decisions are append-only and cannot be reversed.
- Every state-changing transition appends to `approval_event` and, if `callback_url` is set, enqueues a `webhook_delivery`; 10 event types are defined.
- Webhook HMAC-SHA256 signature covers `timestamp + "." + raw_body`; callers should reject deliveries more than ~5 minutes off wall clock and must dedup on `X-Approval-Event-Id`.
- Webhook retry schedule: attempts 2–6 at +1m, +5m, +15m, +1h, +6h (~27h window); after max attempts the delivery is marked `exhausted`.
- `POST /v1/awe/requests` accepts `Idempotency-Key`; retries replay the stored response rather than creating a duplicate request; keys are kept forever in v1.
- SLA per stage: `due_at = now + sla_hours` on task creation; SLA monitor (default 300s interval) expires overdue tasks; `on_breach` values are `notify` (default), `escalate`, `auto_approve`, `auto_reject`.
- `audit_action` records admin/ops mutations (policy CRUD, activate/deactivate, request cancel, delivery retry) with actor, before/after snapshots; distinct from `approval_event` which tracks per-request workflow state.
- AWE authenticates via Keycloak JWT in the shared `staff` realm; two client roles on `awe-admin-portal`: `AWE_ADMIN` (full read+write) and `AWE_VIEWER` (read-only). Approver decisions use the end-user's own token.
- AWE resolver uses a confidential service account (`awe-admin-resolver`) with `view-users` and `query-groups` to look up `role:` and `group:` rules against Keycloak.
- Caller integration boils down to: implement one webhook handler, call `/requests` for artifact lifecycle, proxy `/tasks` for approvers. Policy management is exclusively for the admin SPA / ops tooling.
- Notifications are the caller's responsibility; AWE fires `stage_started` with the resolved assignee list; a disabled SMTP scaffold exists in `src/awe/services/notifier.py` for trial use only.
- v1 known gaps: no webhook secret provisioning UI, no auto-escalation on SLA, strictly sequential stages only (no BPMN gateways), no delegation/OOO support, no unified cross-module approver inbox, no `context` schema validation, idempotency keys never expire.

## Terminology introduced

- **policy** — versioned blueprint for approving a given artifact type; identified by `policy_key`.
- **policy_key** — logical identifier for a policy family (e.g. `registry.change_request`); spans all versions.
- **artifact_type / artifact_id** — caller-defined identifiers for the thing being approved; opaque to AWE.
- **stage** — an ordered unit of approval within a policy; carries mode, rules, and optional SLA.
- **parallel_group** — numeric tag on a stage; stages sharing the same value activate and must complete together before the next group starts.
- **stage mode** — quorum algorithm: `all`, `any-n`, `quorum` (alias of `any-n`), `percentage`.
- **approver rule** — declaration of who is eligible to approve a stage; types: `user`, `role`, `group`, `expression`, `http`.
- **context** — arbitrary JSON snapshot supplied by the caller at request creation; frozen for the lifetime of the request; consumed by `expression` and `http` rules and `skip_if` logic.
- **skip_if** — JSONLogic predicate on a stage; if truthy when the stage becomes current, the stage is skipped without creating tasks.
- **on_empty** — stage behaviour when rules resolve to zero approvers: `skip` (advance) or `block` (reject request).
- **on_breach** — stage behaviour when SLA expires: `notify`, `escalate`, `auto_approve`, `auto_reject`.
- **required** (rule attribute) — hard gate requiring specific approver(s) to approve regardless of quorum.
- **observer** (rule kind) — receives a task for visibility but does not gate stage completion.
- **forbid_self_approval / forbid_repeat_approvers** — policy-level segregation-of-duties toggles.
- **user_delegation** — time-windowed redirect of new tasks from one user to a delegate.
- **approval_event** — per-request state machine event log; drives webhooks; distinct from `audit_action`.
- **audit_action** — append-only log of admin/ops mutations to shared configuration; not for workflow events.
- **webhook_delivery** — queued outbound POST to the caller's `callback_url`; retried on failure.
- **Idempotency-Key** — request header for `POST /requests`; replays stored response on retry.
- **AWE_ADMIN / AWE_VIEWER** — Keycloak client roles on `awe-admin-portal` controlling admin access to AWE.
- **awe-admin-resolver** — confidential Keycloak service-account client AWE uses to resolve `role:` and `group:` rules.
- **notifier.py** — disabled SMTP scaffold in AWE codebase; not the recommended path for production notifications.

## Cross-references

- Registry (as a canonical caller service integrating AWE for change-request approvals)
- PBMS (another caller service mentioned as an example AWE consumer)
- Keycloak (identity provider; `staff` realm; role/group resolution; JWT authentication)
- OpenG2P IAM / staff realm (shared realm that AWE participates in)
- `keycloak-init` subchart (Helm-level Keycloak provisioning used by AWE)
- Apache Kafka / webhook dispatcher (background worker driving `webhook_delivery` rows)
- Approval Workflow Engine admin SPA (bundled frontend at `/v1/awe/admin`)

## Notes for synthesis

- The "Deferred / TODO" section explicitly lists v1 gaps: no webhook secret provisioning UI, sequential-only staging, no delegation, no unified inbox, no context schema validation, no idempotency key TTL. An entity page for AWE should surface these as known limitations.
- There is an internal tension: the FAQ and the Deferred table both list "auto-escalation on SLA" as missing in v1, yet the `on_breach` section fully specifies `escalate`, `auto_approve`, and `auto_reject` modes. The Deferred table entry says "AWE marks tasks expired and fires a webhook, but doesn't auto-reassign or re-route" while the `on_breach` section says `escalate` resolves new approver tasks. This may reflect the spec describing a future design while the TODO captures what is actually implemented. Flag for review when the entity page is written.
- The document describes `parallel_group` as a full feature but the Deferred table lists "Parallel stages" as not implemented in v1. Same discrepancy as above — spec vs implementation status unclear.
- Delegation is described in full detail (including the `user_delegation` table and `delegated_from` audit field) but is also listed in the Deferred table as not implemented. Same pattern.
- AWE is deliberately one-instance-per-module; the unified inbox problem is acknowledged but deferred.
- The `awe.webhook.backoff_seconds` config key controls the retry schedule; the document lists default values inline.
