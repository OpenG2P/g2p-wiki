---
title: Approval Workflow Engine — Functional Specifications
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-functional-specifications
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/functional-specifications.md
related: []
tags:
  - approval-workflow
  - policy
  - webhooks
  - keycloak
  - sla
  - platform-services
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 3848bab68e2c5b28c5fc771c2ac6d9c5254218d88fea9566155b54c54ea7c59c
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/functional-specifications
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/functional-specifications.md` — the complete functional specification for the OpenG2P Approval Workflow Engine (AWE) platform service.

## Summary

The document specifies the full functional contract for AWE, a platform service that orchestrates multi-stage, multi-approver approval flows for any caller-defined artifact type. It defines the policy model (versioned blueprints with sequential or parallel stages, each carrying typed approver rules), the request lifecycle state machine (pending → in_review → approved / rejected / cancelled / expired), the webhook delivery contract (HMAC-SHA256-signed, exponential-backoff retried), SLA and escalation mechanics, and security/auth posture within the shared OpenG2P staff Keycloak realm. The document explicitly positions AWE as a "mechanism, not policy" engine: notifications, post-approval business logic, and approver contact lookup are the caller's responsibility, triggered by webhook events. It enumerates v1 deferred items (parallel stages, delegation/OOO, webhook secret provisioning UI, context schema validation) and provides an extensive FAQ covering integration semantics.

## Key claims

- A policy is versioned; at most one version per `policy_key` may be `status=active` at any time; in-flight requests are pinned to the version active at creation and never re-routed when a new version activates.
- Stage modes determine how many approvers must act: `all` (every resolved approver), `any-n` / `quorum` (first N), `percentage` (ceil(P/100 × approvers)).
- Five approver rule types: `user` (literal user id), `role` (Keycloak realm or client role), `group` (Keycloak group path), `expression` (JSONLogic evaluated against context), `http` (caller-defined resolver endpoint returning `{"user_ids": [...]}`).
- The `context` blob is an arbitrary JSON object supplied by the caller at request creation; AWE stores it frozen and never validates it; only `expression` and `http` rules consult it, and all stage re-resolutions see the same snapshot, making resolution deterministic and replayable.
- Two independent skip mechanisms: `skip_if` (JSONLogic evaluated when a stage becomes current) and `on_empty` (`skip` or `block`); `on_empty` defaults to `block` to prevent accidental auto-approval on misconfigured rules.
- `forbid_self_approval` and `forbid_repeat_approvers` are policy-level segregation-of-duties toggles; they apply only to `approver` rules, not `observer` rules.
- A rule with `required: true` adds a hard "must approve" gate on top of quorum mode; stage completes only when both the quorum and all required users have approved.
- Observer rules (`kind: observer`) receive tasks and can comment but do not count toward stage completion, are excluded from SoD filtering, and have no `due_at` SLA deadline.
- Webhook payload is HMAC-SHA256 signed; the timestamp is included in the signed value to prevent replay; callers must dedup on `X-Approval-Event-Id` and process idempotently.
- Webhook retry window: attempts at +1 m, +5 m, +15 m, +1 h, +6 h (~27 h total); after `max_attempts` (default 6) the delivery is marked `exhausted`.
- SLA `on_breach` options: `notify` (default — fires webhook only), `escalate` (adds new approver tasks from escalation rules), `auto_approve`, `auto_reject`.
- Notifications to approvers are the caller's responsibility; AWE fires `stage_started` with the resolved assignee list; the caller's webhook handler decides channel, template, and contact lookup. A disabled SMTP scaffold in `src/awe/services/notifier.py` exists for trial deployments only.
- AWE is designed to run one instance per module (`registry-awe`, `pbms-awe`, …); approvers acting across modules have separate inboxes.
- Caller specifies `policy_key` only in `POST /v1/awe/requests`; AWE resolves the currently-active version — "active", not "latest".
- Audit log (`audit_action`) records admin/ops mutations (policy CRUD, activate/deactivate, cancel, delivery retry) with before/after snapshots; per-request workflow events live in `approval_event`, not the audit log.
- Audience verification is disabled in v1 to allow callers to forward end-user JWTs to `POST /tasks/{id}/decision`; signature and issuer checks are still enforced.
- Approval decisions are append-only and cannot be reversed; cancelling the request and creating a new one is the only remediation.
- v1 deferred: parallel stages (sequential only in v1), delegation/OOO, webhook secret provisioning UI, context schema validation (`expected_context_keys`), cross-module unified inbox, idempotency key TTL sweeper.

## Terminology introduced

- **policy** — versioned blueprint for approving an artifact type, identified by `policy_key`
- **policy_key** — logical identifier for a policy (e.g. `registry.change_request`)
- **artifact_type** — caller-defined opaque label for what is being approved
- **stage** — one approval step within a policy, carrying a mode, rules, optional SLA, and skip conditions
- **stage mode** — how many approvers are required: `all`, `any-n` / `quorum`, `percentage`
- **approver rule** — typed specification of who the approvers are for a stage (`user`, `role`, `group`, `expression`, `http`)
- **context** — frozen arbitrary JSON object supplied by the caller at request creation; consulted by `expression` and `http` rules only
- **skip_if** — JSONLogic expression on a stage; if truthy at activation time, the stage is skipped without creating tasks
- **on_empty** — stage setting governing what happens when rule resolution yields zero approvers: `skip` or `block`
- **parallel_group** — label shared by two or more stages that activate and must all complete together before the next group starts (v1 deferred)
- **required** (rule attribute) — flag forcing the resolved user(s) to approve regardless of quorum mode
- **observer** (rule kind) — rule variant that assigns tasks for visibility and comment but does not gate stage completion
- **forbid_self_approval** — policy-level toggle removing the request's requester from all approver lists
- **forbid_repeat_approvers** — policy-level toggle removing users who approved an earlier stage from later stage approver lists
- **user_delegation** — a time-windowed record redirecting new tasks from one user to a delegate
- **approval_request** — the record created by `POST /v1/awe/requests`, pinned to a policy version
- **approval_event** — per-request event log consumed by callers via webhook
- **audit_action** — append-only log of admin/ops mutations to shared configuration
- **webhook_delivery** — outbound webhook attempt record carrying retry state
- **on_breach** — stage setting for AWE's response to SLA expiry: `notify`, `escalate`, `auto_approve`, `auto_reject`
- **AWE_ADMIN / AWE_VIEWER** — Keycloak client roles on `awe-admin-portal` governing admin access
- **awe-admin-resolver** — confidential Keycloak service-account client used by AWE to resolve `role` and `group` rules via Keycloak admin API
- **Idempotency-Key** — optional request header on `POST /v1/awe/requests` preventing duplicate request creation on retry

## Cross-references

- Registry — referenced as the primary Caller service; change requests are the canonical artifact type
- PBMS — referenced as another Caller service
- Keycloak — used for JWT verification and for `role` / `group` approver rule resolution via the admin API
- OpenG2P staff realm — the shared Keycloak realm within which AWE provisions its clients and roles
- keycloak-init subchart — Helm subchart handling Keycloak provisioning for AWE clients, roles, and service accounts
- AWE integration with Registry — sibling document at `integration-with-registry.md` covering audience-claim handling

## Notes for synthesis

- **Parallel stages contradiction**: the policy model and parallel stages sections describe `parallel_group` semantics in implementation detail, yet the deferred table explicitly states "Strictly sequential staging in v1. No BPMN-style gateways." and the FAQ confirms "v1 is strictly sequential." The spec appears to document the target design alongside deferred items; synthesis should treat parallel stages as specified-but-not-implemented and flag this clearly in any entity page.
- **SLA escalation contradiction**: the deferred table says "AWE marks tasks expired and fires a webhook, but doesn't auto-reassign or re-route," while the SLA section describes `on_breach=escalate` as a fully specified option (resolves escalation rules, creates fresh tasks, emits `stage_escalated`). It is unclear whether escalation is partially or fully implemented in v1; needs verification against code.
- **Audience verification relaxation**: explicitly documented as a known security gap with a rationale (forwarding end-user JWTs from caller) and a pointer to a remediation path; should be surfaced in any AWE security entity section.
- **One-AWE-per-module architecture**: a deliberate design decision with stated rationale (namespace isolation, load isolation, no tenant dimension on tables); valuable for entity rationale section.
- **Context contract is entirely out-of-band**: no schema enforcement exists in AWE; the document lists three management patterns (fixed artifact blob, per-policy spec, simulate-driven discovery) but notes none is enforced by the engine. This is a known operational gap tracked in deferred items.
- **Notifications are fully delegated to the Caller**: the disabled SMTP scaffold is documented as a trial-only fallback; any entity page should not describe AWE as having notification capability.
