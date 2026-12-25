---
title: 'Approval Workflow Engine: Functional Specifications'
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
  - workflow-engine
  - keycloak
  - webhooks
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 32ebac6046ccb227ba9755f363404124a69139afa00712cba55a8996ad533025
source_urls:
  - https://docs.openg2p.org/platform/platform-services/approval-workflow-engine/functional-specifications
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/functional-specifications.md`, part of the OpenG2P platform-services documentation for the Approval Workflow Engine (AWE).

## Summary

This document is the authoritative functional specification for AWE, the shared approval orchestration service in the OpenG2P platform. It defines a versioned policy model (stages, approver rules, modes) that governs how arbitrary caller-defined artifacts move through multi-stage approval workflows. The engine manages its own request lifecycle state machine, fires webhooks on every state transition, and delegates all post-approval business logic and notifications to caller services. AWE is intentionally mechanism-not-policy: it resolves approvers, tracks decisions, and enforces quorum rules, but leaves channel selection, notifications, and downstream effects entirely to callers. Version 1 has several deferred features (parallel stages, delegation, webhook secret provisioning) documented explicitly.

## Key claims

- A **policy** is versioned; at most one version per `policy_key` is `active` at any time; in-flight requests stay pinned to the version they started with.
- Policy statuses follow: `draft → active → archived`; editing an active or archived version is rejected (`409 AWE-007`); to change an active policy, create a new draft.
- Stages run sequentially by default; stages sharing the same `parallel_group` activate together and all must approve before the next group starts — but parallel stages are **deferred/not implemented in v1**.
- Stage modes are: `all` (every resolved approver must approve), `any-n` / `quorum` (first N approvals complete), and `percentage` (ceil of P% approvals required).
- Approver rule types: `user` (literal), `role` (Keycloak realm or client role), `group` (Keycloak group path), `expression` (JSONLogic against context), `http` (caller-side resolver HTTP call).
- Rules within a stage **union** — a user is eligible if any rule resolves them.
- Only `expression` and `http` rules consult `request.context`; `user`, `role`, and `group` rules are static.
- `context` is an arbitrary JSON object supplied by the caller at request creation, **stored frozen** for the lifetime of the request; AWE never parses or validates it.
- The caller–policy author contract over `context` keys is implicit (three management patterns: fixed artifact blob, per-policy spec, simulate-driven discovery).
- `skip_if` (JSONLogic) evaluated at stage activation can skip a stage entirely; `on_empty` controls whether an empty-resolved stage skips or blocks (`on_empty: "block"` is the default — prevents accidental auto-approval from misconfiguration).
- A rule with `required: true` adds a hard "must approve" gate on top of quorum; both conditions must hold.
- A rule with `kind: "observer"` gives users a task and commenting rights without gating stage completion; observers are excluded from SLA, quorum math, and segregation-of-duties filters.
- `forbid_self_approval` and `forbid_repeat_approvers` are policy-level segregation-of-duties toggles; they filter `approver` rules only, never observers.
- **Delegation** (out-of-office redirect) and **reassignment** are described in the spec but delegation is listed as deferred in v1.
- Request lifecycle states: `pending → in_review → approved`; branching to `rejected` (any stage rejects or `on_empty=block`) or `cancelled`/`expired`; all terminal states are final.
- Every state-changing transition appends to `approval_event` and, if `callback_url` is set, enqueues a `webhook_delivery`.
- Webhook HMAC signature scheme: `HMAC_SHA256(key=shared_secret, value=timestamp + "." + raw_body)`; timestamp prevents replay; callers should reject deliveries >5 minutes off wall clock.
- Webhook retry schedule: attempts 2–6 at +60s, +5m, +15m, +1h, +6h (~27h window); after `max_attempts` the delivery is marked `exhausted` and operators can manually retry.
- Callers must deduplicate on `X-Approval-Event-Id` and handle `request_approved` idempotently.
- `POST /v1/awe/requests` accepts `Idempotency-Key`; replays the stored response on retry; keys retained indefinitely in v1.
- SLA: `sla_hours` per stage sets `due_at` on approver tasks; SLA monitor worker scans every `awe.sla.check_interval_seconds` (default 300s); `on_breach` options: `notify` (default), `escalate`, `auto_approve`, `auto_reject`.
- Two separate audit stores: `approval_event` (per-request workflow timeline, consumed via webhooks) and `audit_action` (admin/ops mutations — policy CRUD, cancellations, delivery retries); read endpoints and workflow events are NOT in `audit_action`.
- Authentication: Keycloak JWT bearer required for all runtime endpoints; two roles provisioned on `awe-admin-portal` client: `AWE_ADMIN` (full read+write) and `AWE_VIEWER` (read-only); audience verification disabled in v1 to allow callers to forward end-user tokens to task decisions.
- `awe-admin-resolver` is a confidential service-account client AWE uses to call Keycloak admin API for `role:` and `group:` rule resolution; granted `view-users` and `query-groups` automatically via helm values.
- Sending approver notifications (email, SMS, in-app) is the **caller's responsibility**, not AWE's; AWE fires `stage_started` with the resolved assignee list and stops there; a disabled SMTP scaffold exists in [`src/awe/services/notifier.py`](https://github.com/OpenG2P/awe/blob/develop/src/awe/services/notifier.py) for trial fallback only.
- Caller integration surface: implement one webhook handler, call `/requests` for artifact lifecycle, proxy `/tasks` on behalf of approvers; policy APIs are for admin/ops only, not the caller.
- AWE is designed as **one shared instance per environment** (single-tenant, no `module` column); modules are separated by `policy_key` namespacing; a dedicated per-module instance is the alternative for isolated administration.
- `artifact_type`, `artifact_id`, and caller-supplied `context` are stored on the request row; the artifact itself stays in the caller's DB; AWE never mirrors caller state.
- Decisions are append-only and cannot be reversed; to undo, cancel the request and create a new one.

## Terminology introduced

- **Policy** — versioned blueprint for approving a given artifact type; identified by `policy_key` + `version`.
- **policy_key** — logical identifier for a policy (e.g. `registry.change_request`); namespaced by module.
- **artifact_type** / **artifact_id** — caller-defined identifiers for the thing being approved; opaque to AWE.
- **Stage** — one step in a policy's approval sequence; has a mode, SLA, skip rules, and ≥1 approver rules.
- **parallel_group** — value shared by stages that should activate simultaneously.
- **Stage mode** — determines how many approvals complete a stage: `all`, `any-n`, `quorum`, `percentage`.
- **Approver rule types** — `user`, `role`, `group`, `expression`, `http`.
- **kind** (rule field) — `approver` (gates completion) or `observer` (visibility only, no veto).
- **required** (rule field) — boolean; forces the resolved user(s) to approve regardless of quorum.
- **context** — arbitrary frozen JSON snapshot supplied by caller at request creation; read by `expression` and `http` rules.
- **skip_if** — JSONLogic expression evaluated at stage activation; if truthy, the stage is skipped.
- **on_empty** — policy for when a stage resolves zero approvers: `skip` or `block` (default).
- **on_breach** — SLA expiry policy per stage: `notify`, `escalate`, `auto_approve`, `auto_reject`.
- **forbid_self_approval** / **forbid_repeat_approvers** — segregation-of-duties toggles on the policy.
- **user_delegation** — row that redirects new tasks for a user to a delegate during a time window.
- **approval_event** — per-request event log; drives webhooks; consumed by callers.
- **audit_action** — separate append-only log of admin/ops mutations for forensic/compliance use.
- **webhook_delivery** — queued outbound webhook with retry schedule and HMAC signature.
- **AWE_ADMIN** / **AWE_VIEWER** — Keycloak client roles on `awe-admin-portal` controlling admin access.
- **awe-admin-resolver** — AWE's own service-account client for Keycloak admin API calls.
- **Idempotency-Key** — caller-supplied header on `POST /requests`; deduplicates retries.
- **callback_url** / **callback_secret** — per-request webhook destination and HMAC signing secret.

## Cross-references

- Registry (references `registry.change_request` as an example `policy_key`; Registry staff portal mentioned as example `clientId` for role resolution)
- PBMS (referenced as example caller module with `pbms.*` policy namespace)
- Keycloak (shared `staff` realm; JWKS verification; admin API for role/group resolution; `keycloak-init` subchart)
- OpenG2P commons layer (shared `admin` user mapped to `AWE_ADMIN` on first install)
- Integration with Registry page (cross-referenced for audience claim rationale)
- Technical architecture page (cross-referenced for deployment topology)
- AWE admin SPA (bundled frontend at `/v1/awe/admin`)
- [`src/awe/services/notifier.py`](https://github.com/OpenG2P/awe/blob/develop/src/awe/services/notifier.py) (disabled SMTP scaffold)

## Notes for synthesis

- The "Deferred / TODO" table explicitly lists features described in the spec body that are **not implemented in v1**: webhook secret provisioning UI, auto-escalation on SLA breach, parallel stages (the body describes the model but the deferred table says strictly sequential in v1), delegation/OOO, cross-module unified inbox, attachments upload/download, AWE-side notification channels, `expected_context_keys` validation, idempotency key TTL, and Postman collection. Synthesis should flag this gap — the spec reads as if these features exist but the deferred table clarifies they do not.
- Audience verification is intentionally disabled in v1; this is a known security trade-off explicitly called out, not an oversight. Future synthesis should track whether this has been re-enabled.
- The notification architecture (Caller's responsibility, not AWE's) is a deliberate design stance worth capturing in any entity page for AWE — it affects how integrating teams must architect their systems.
- `parallel_group` semantics are described as if implemented, but the deferred table says "Strictly sequential staging in v1." This contradiction should be flagged for review when writing an entity page.
