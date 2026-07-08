---
title: AWE Scenarios Catalog
type: source
slug: source-gitbook-platform-platform-services-approval-workflow-engine-scenarios
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/scenarios.md
related:
  - entity-awe
tags:
  - approval-workflow
  - awe
  - configuration
  - scenarios
  - platform-services
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 0f4047b8f1554c484b822b70e06d3a22ac94721d364c328e779961136db730ec
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/scenarios
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/scenarios.md` — a numbered scenarios catalog for the Approval Workflow Engine (AWE).

## Summary

This source is a scan-friendly reference cataloguing 33 numbered approval scenarios AWE can model, grouped into seven themes: stage shapes, decision modes within a stage, approver-resolution patterns, conditional/branching flows, SLA and timeout handling, people management, and lifecycle/integration. Each entry maps a real-world approval pattern to the specific AWE configuration primitives that implement it, with pointers to functional-specifications.md and how-to guides. The document closes with an explicit "out-of-scope" table listing patterns AWE intentionally does not support (send-back/revision, centralised inbox, artifact storage, arbitrary BPMN DAGs, weighted votes, time-bound approvals) and explains where those responsibilities belong. The composing-patterns section gives three worked government-relevant examples showing how the primitives combine.

## Key claims

- AWE's four composable primitives are: **stages**, **rules**, **modes**, and **skip/escalation policies**.
- Decision modes within a stage: `mode=all` (unanimous), `mode=any-n` (first N of M), `mode=percentage` (quorum by percentage).
- A rule with `required: true` combined with `mode=any-n` produces "quorum plus mandatory signature" semantics.
- Any single `reject` decision terminates the request — veto is implicit, not a separate mode.
- Approver resolution supports five `rule_type` values: `user` (literal user ID), `role` (Keycloak realm or client role), `group` (Keycloak group path), `expression` (JSONLogic over `context`), `http` (caller-side resolver).
- Rules within a stage **union**: a user is eligible if any rule resolves them.
- Conditional stage skip uses JSONLogic in `skip_if`; `on_empty` governs behavior when no approvers resolve (`skip` or `block`, with `block` as default).
- SLA breach triggers one of four policies: `notify` (default), `escalate` (to `escalation_rules`), `auto_approve`, or `auto_reject`.
- Delegation is a time-windowed row routing one approver's tasks to a named delegate during a leave window.
- `forbid_self_approval` and `forbid_repeat_approvers` are policy-level boolean flags implementing segregation of duties.
- Observers (`kind=observer`) see the request but are non-blocking — their response is not required for stage completion.
- Requests are pinned to the policy version active at creation time; mid-flight policy edits do not affect in-progress requests.
- `POST /v1/awe/policies/{key}/versions/{v}/simulate` dry-runs a policy on sample context without creating a real request.
- AWE does not support: send-back/return-for-revision as a primitive, a centralised approver inbox spanning multiple callers, artifact storage, arbitrary BPMN/DAG workflows, weighted votes, or time-bound approvals.

## Terminology introduced

- **stages** — ordered units of approval; may be sequential or grouped via `parallel_group`.
- **parallel_group** — shared value on stages that should execute concurrently; stages with the same value form a parallel group.
- **mode** — decision rule within a stage: `all`, `any-n`, `percentage`.
- **mode_value** — numeric parameter for `any-n` (count) and `percentage` (percent) modes.
- **rule_type** — approver resolution mechanism: `user`, `role`, `group`, `expression`, `http`.
- **required: true** — flag on a rule marking that specific approver as mandatory even when the stage uses a quorum mode.
- **skip_if** — JSONLogic predicate on a stage; when truthy, the stage is skipped entirely.
- **on_empty** — controls behavior when no approvers resolve for a stage: `skip` or `block` (default).
- **sla_hours** — SLA window in hours for a stage before breach logic fires.
- **on_breach** — SLA breach policy: `notify`, `escalate`, `auto_approve`, or `auto_reject`.
- **escalation_rules** — approver rules substituted when `on_breach = escalate`.
- **delegation** — a time-windowed assignment routing one approver's pending tasks to another user.
- **observer** — a rule `kind` value for non-blocking reviewers who are notified but not required to approve.
- **forbid_self_approval** — policy-level flag preventing submitters from approving their own requests.
- **forbid_repeat_approvers** — policy-level flag preventing the same person from approving in consecutive stages.
- **Idempotency-Key** — request header enabling retry-safe request creation; AWE replays the stored response on duplicate.
- **simulate** — AWE endpoint for dry-running a policy version against sample context data.
- **Caller** — the service or application that creates AWE requests and owns the artifact being approved.
- **context** — the small subset of artifact fields passed to AWE for use in rule expressions and skip logic.

## Cross-references

- Approval Workflow Engine (AWE) — the platform service this catalog documents.
- OpenG2P platform services — the broader category AWE belongs to.
- Keycloak — referenced as the IAM provider backing `role` and `group` rule types.
- JSONLogic — expression language used in `skip_if` and `rule_type=expression` rules.
- BPMN engines — cited as the appropriate alternative when arbitrary DAG workflows are needed (outside AWE's scope).
- OpenG2P Registry (staff portal) — named as a Caller example in the client-role scenario (`registry-staff-portal`).

## Notes for synthesis

- This source is a companion to `functional-specifications.md` and `api-reference.md` for AWE; the entity page should reference this catalog as evidence that AWE's configuration model is composable and covers real government use cases.
- The "What AWE intentionally does NOT do" table is unusually explicit about scope boundaries and should be preserved verbatim in the entity page's Rationale or a dedicated "Scope boundary" note — this level of clarity is rare and high-value for implementers.
- The `simulate` endpoint (scenario 33) is a non-obvious affordance worth surfacing prominently on the AWE entity page.
- The three composing-pattern examples (govt CR-style 3-stage with quorum + escalation; disbursement-tier flow; legal-and-finance gate) are worked government-relevant configurations that belong in the AWE entity page or a dedicated comparison page.
- The "Tiered routing by amount/category" pattern (scenario 19, combining `skip_if` with sequential stages) is a common G2P disbursement pattern — worth calling out as a named pattern in the AWE entity page.
