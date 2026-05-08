---
title: AWE Scenarios Catalog
type: source
slug: source-gitbook-platform-platform-services-approval-workflow-engine-scenarios
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/scenarios.md
related:
  - concept-approval-workflow
tags:
  - approval-workflow
  - awe
  - platform-services
  - scenarios
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 0f4047b8f1554c484b822b70e06d3a22ac94721d364c328e779961136db730ec
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/scenarios
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/scenarios.md`, part of the OpenG2P platform services documentation for the Approval Workflow Engine (AWE).

## Summary

This page is a scan-friendly index of approval patterns that AWE can model, organized into seven categories: stage shapes, decision modes within a stage, approver-resolution patterns, conditional and branching flows, SLA and timeout handling, people management, and lifecycle and integration. Each scenario maps to one or more AWE configuration knobs and links to a how-to guide. The page frames AWE's expressive power in terms of four composable primitives — stages, rules, modes, and skip/escalation policies — and closes with an explicit list of patterns AWE intentionally excludes from its scope.

## Key claims

- AWE's four composable primitives are stages, rules, modes, and skip/escalation policies; most complex patterns are combinations of these.
- Stage shapes supported: single-stage, sequential N-stage, parallel stages (via shared `parallel_group`), and mixed sequential-and-parallel groupings.
- Decision modes within a stage: `mode = all` (unanimous), `mode = any-n` with `mode_value` (first N of M), `mode = percentage` with `mode_value` (quorum by percentage); any `reject` decision implicitly vetoes.
- A mandatory individual signature within a quorum is achieved by combining `mode = any-n` with a rule bearing `required: true`.
- Approver resolution supports literal users, Keycloak realm roles, Keycloak client-scoped roles, Keycloak group paths, JSONLogic expressions over request context, and HTTP calls to a caller-side resolver; multiple rules within a stage union (a user is eligible if any rule resolves them).
- Stages can be conditionally skipped via `skip_if` (JSONLogic over context) or automatically skipped when no approvers resolve (`on_empty = "skip"`); the default when no approvers resolve is `on_empty = "block"` (auto-reject).
- SLA breach can trigger: notify-only (default), escalation to named supervisors, auto-approve, or auto-reject.
- Delegation (out-of-office) is modelled as a delegation row with a start/end window; admin reassignment is available via the Request detail page.
- Observers (`kind = observer`) provide non-blocking visibility without approval authority.
- Segregation-of-duties policies: `forbid_self_approval = true` (submitter cannot approve their own request), `forbid_repeat_approvers = true` (same person cannot approve consecutive stages).
- Requests are pinned to the policy version they started under; policy changes mid-flight do not affect in-progress requests.
- A simulate endpoint (`POST /v1/awe/policies/{key}/versions/{v}/simulate`) allows dry-run evaluation of a policy against sample context without creating a real request.
- AWE explicitly does not support: send-back/return-for-revision as a first-class primitive, a centralized approver inbox spanning multiple callers, storing the artifact itself, arbitrary BPMN/DAG workflows with joins/splits/sub-processes, weighted votes, or time-bound approvals (approval expiry).

## Terminology introduced

- **Stages** — ordered units of approval within a policy; can be sequential or grouped into parallel sets via `parallel_group`.
- **Parallel group** — a shared tag on stages that causes them to run concurrently; all stages in the group must complete before the next sequential stage begins.
- **Mode** — the decision rule for a stage: `all`, `any-n`, or `percentage`.
- **`mode_value`** — numeric parameter for `any-n` (count) and `percentage` (threshold) modes.
- **`required: true`** — flag on a rule that makes a specific approver mandatory regardless of the stage mode.
- **`rule_type`** — category of approver resolution: `user`, `role`, `group`, `expression`, `http`.
- **`skip_if`** — JSONLogic predicate evaluated against request context; if true, the stage is bypassed.
- **`on_empty`** — policy for a stage when no approvers resolve: `skip` or `block` (default).
- **`sla_hours`** — maximum time before a stage is considered breached.
- **`on_breach`** — action on SLA breach: `notify`, `escalate`, `auto_approve`, `auto_reject`.
- **Escalation rules** — approvers substituted when an SLA breach triggers escalation.
- **Delegation row** — a record redirecting one approver's tasks to another within a time window.
- **Observer** (`kind = observer`) — a rule participant who sees the request but whose response is non-binding.
- **`forbid_self_approval`** — policy flag preventing the submitter from acting as an approver.
- **`forbid_repeat_approvers`** — policy flag preventing the same person from approving consecutive stages.
- **Idempotency-Key** — HTTP header for retry-safe request creation; AWE replays the stored response on duplicate submissions.
- **Simulate endpoint** — `POST /v1/awe/policies/{key}/versions/{v}/simulate`; dry-runs policy evaluation against sample context.
- **Caller** — the system integrating with AWE that owns the artifact and submitter identity.

## Cross-references

- Approval Workflow Engine (AWE) — the platform service this catalog documents.
- Keycloak — the identity provider referenced for realm roles, client-scoped roles, and group paths used in approver resolution.
- OpenG2P Registry (staff portal) — cited as an example Keycloak client for client-scoped role resolution.
- AWE functional specifications — sibling document defining the full policy model, stage modes, rule types, request lifecycle state machine, SLA and escalation, webhooks, idempotency, and policy versioning.
- AWE API reference — sibling document covering endpoint signatures including the simulate endpoint.
- AWE how-to guides — a set of linked guides covering parallel stages, required approvers, client-role rules, conditional skip, SLA escalation, delegation, reassignment, observers, and segregation of duties.

## Notes for synthesis

- This page is a reference index, not a design document; it presupposes familiarity with the functional spec and defers to it for authoritative definitions.
- The "out-of-scope" table is architecturally significant: it defines AWE's explicit boundary and explains where responsibility for out-of-scope concerns belongs (the Caller, a BPMN engine, etc.). This boundary should be captured in the AWE entity page's Rationale section.
- The send-back/return-for-revision pattern being out-of-scope is a notable design decision: the functional spec's request lifecycle section is cited as the location of the design discussion.
- The JSONLogic dependency for `skip_if` and `expression`-type rules is implicit throughout; synthesis should surface this as a runtime dependency of AWE.
- No version numbers or deployment context are present in this source.
