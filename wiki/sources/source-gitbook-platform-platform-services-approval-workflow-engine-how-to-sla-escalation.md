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
  - how-to
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 8fbc10c790fe89b253bd878c42b79a5725abd372e647f2c2019e92b222e1c254
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/how-to/sla-escalation
---
## Origin

GitBook page at `platform/platform-services/approval-workflow-engine/how-to/sla-escalation.md` in the OpenG2P documentation repository.

## Summary

This how-to guide describes how to configure SLA (Service Level Agreement) breach behaviour on a stage within an Approval Workflow Engine policy version. An operator sets an SLA duration in hours and selects one of four breach actions: notify, auto-approve, auto-reject, or escalate. The escalate option reveals an additional rule block for adding approvers who take over when the deadline passes. The SLA monitor runs on a configurable interval (default 300 seconds) and fires the breach action once per stage when the stage's `due_at` timestamp is exceeded, even if multiple tasks in that stage expired simultaneously.

## Key claims

- SLA is configured per stage on a policy version that is in draft state.
- The SLA value is expressed in hours (e.g. `48`).
- There are exactly four `on_breach` actions: `notify`, `auto-approve`, `auto-reject`, and `escalate`.
- `notify` is the default breach action; it emits `task_expired` events and leaves handling to the caller.
- `auto-approve` synthesises approve-decisions for all open tasks in the stage and advances the workflow.
- `auto-reject` synthesises reject-decisions and terminates the request.
- `escalate` adds fresh approvers resolved from one or more escalation rules (user / role / group / etc.).
- The SLA monitor scans on an interval controlled by `sla.checkIntervalSeconds`, defaulting to 300 seconds.
- Breach action fires once per stage, not once per expired task — multiple co-expired tasks collapse to a single firing.

## Terminology introduced

- **SLA (hours)** — per-stage deadline expressed as a number of hours; tracked via a `due_at` timestamp.
- **on_breach** — the configured action that fires when a stage's `due_at` passes.
- **task_expired** — the event emitted by the `notify` breach action.
- **Escalation rules** — a set of resolver rules (user / role / group / etc.) that identify the replacement approvers when `escalate` is chosen.
- **sla.checkIntervalSeconds** — configuration key controlling how frequently the SLA monitor polls for breached tasks (default: 300 s).

## Cross-references

- Approval Workflow Engine (platform service)
- Policy version editor (draft state management)
- Task lifecycle (`due_at`, approve-decision, reject-decision)

## Notes for synthesis

- The source does not clarify whether `sla.checkIntervalSeconds` is a global server setting or a per-policy/per-stage config key — entity synthesis should flag this ambiguity.
- The phrase "synthesize approve-decisions / reject-decisions" implies the engine can create artificial approval records on behalf of the system; the mechanism for this (audit trail, actor identity) is not described here.
- The source confirms breach fires "once for the stage even if multiple tasks expire together" — this is a non-obvious deduplication behaviour worth surfacing in any entity page covering the SLA subsystem.
