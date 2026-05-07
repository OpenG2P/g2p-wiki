---
title: Configure SLA Escalation (Approval Workflow Engine How-To)
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-how-to-sla-escalation
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/how-to/sla-escalation.md
related: []
tags:
  - approval-workflow
  - sla
  - escalation
  - platform-services
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 8fbc10c790fe89b253bd878c42b79a5725abd372e647f2c2019e92b222e1c254
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/how-to/sla-escalation
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/how-to/sla-escalation.md`, part of the OpenG2P platform services documentation for the Approval Workflow Engine.

## Summary

This how-to guide explains how to configure SLA (Service Level Agreement) breach behaviour on a stage within an approval workflow policy. An SLA duration is set in hours on the stage; when the deadline passes, a configurable `on_breach` action fires. The four breach actions are: emit a `task_expired` event (notify), auto-approve all open tasks and advance the stage, auto-reject and terminate the request, or escalate by adding a fresh set of approvers resolved from user/role/group rules. The SLA monitor polls on a configurable interval (default 300 seconds) and fires the breach action exactly once per stage, even when multiple tasks expire simultaneously.

## Key claims

- SLA is configured per stage as a duration in hours via the **SLA (hours)** field on the policy version editor.
- Four `on_breach` actions are supported: `notify` (default), `auto-approve`, `auto-reject`, and `escalate`.
- `notify` emits a `task_expired` event and leaves the decision to the caller.
- `auto-approve` synthesises approve-decisions for all open tasks on the stage and advances the workflow.
- `auto-reject` synthesises reject-decisions and terminates the request.
- `escalate` adds fresh approvers resolved from one or more escalation rules (user / role / group / etc.) configured on the stage.
- The SLA monitor runs on the interval defined by `sla.checkIntervalSeconds`, with a default of 300 seconds.
- When a task's `due_at` timestamp passes, the stage's `on_breach` action fires exactly once for the stage, regardless of how many tasks expire at the same time.

## Terminology introduced

- **SLA (hours)** — per-stage deadline duration configured on a policy version draft.
- **on_breach** — the action taken when a stage's SLA deadline is exceeded; one of `notify`, `auto-approve`, `auto-reject`, `escalate`.
- **task_expired** — event emitted by the `notify` breach action.
- **due_at** — timestamp field on a task used by the SLA monitor to detect expiry.
- **sla.checkIntervalSeconds** — configuration parameter controlling how frequently the SLA monitor polls; default 300s.
- **Escalation rules** — set of user/role/group resolver rules that identify the approvers added when `on_breach` is `escalate`.

## Cross-references

- Approval Workflow Engine (platform service)
- Policy version and stage concepts within the Approval Workflow Engine
- Task model (`due_at` field, `task_expired` event)

## Notes for synthesis

- The source does not describe how `due_at` is populated (presumably derived from stage creation time + SLA hours) — synthesis should verify this against the engine's task-creation logic.
- "Synthesise approve/reject-decisions" language implies the engine creates decision records on behalf of no real user; the audit implications of this are not discussed and may be worth flagging.
- The `on_breach` fires once per stage is an important idempotency guarantee — worth surfacing in any entity page covering the workflow engine.
