---
title: 'AWE How-To: Set Up Out-of-Office Delegation'
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-how-to-delegation
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/how-to/delegation.md
related:
  - concept-approval-workflow
tags:
  - awe
  - approval-workflow
  - delegation
  - how-to
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 090e2ea29d6cfaf8d14ca7bc846dadac8fcd3868fdf30c2708d4688141dca74e
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/how-to/delegation
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/how-to/delegation.md` — a how-to guide within the Approval Workflow Engine (AWE) section of the OpenG2P platform documentation.

## Summary

This source describes how to configure out-of-office task delegation in the AWE admin portal. An administrator creates a delegation record linking an absent user to a substitute, with a defined time window. During the active window, newly assigned tasks are routed to the delegate rather than the original user, with an audit trail marker on each task. Existing in-flight tasks are not retroactively reassigned; that requires a separate reassign operation. Delegations can be cancelled early by deleting the record.

## Key claims

- Delegations are created via the AWE admin portal under a **Delegations** section, requiring the absent user's Keycloak user ID, the delegate's Keycloak user ID, and a start/end time window.
- Only **new** tasks created during the active delegation window are routed to the delegate; pre-existing tasks assigned to the absent user are unaffected.
- Each delegated task carries an audit annotation `(← original_user)` to preserve traceability of the original assignee.
- A delegation can be terminated early by deleting it from the Delegations list in the admin portal.
- For retroactive reassignment of already-created tasks, a separate "Reassign a stuck task" procedure exists (`reassign-task.md`).

## Terminology introduced

- **Delegation** — an AWE record that redirects new task assignments from one user to a substitute for a specified time window.
- **Delegate** — the substitute user who receives tasks during the delegation window.
- **Starts at / Ends at** — the inclusive time bounds of the delegation window, expressed in the administrator's local time.

## Cross-references

- Approval Workflow Engine (AWE) admin portal
- Keycloak (referenced as the identity source for user IDs)
- Reassign a stuck task (sibling how-to, `reassign-task.md`)

## Notes for synthesis

The source is a narrow procedural how-to; it does not describe the AWE data model, the underlying assignment mechanism, or how delegation interacts with escalation or SLA timers. The distinction between "new tasks" and "existing tasks" is load-bearing for any entity page covering AWE task lifecycle. The Keycloak user ID format (`u-alice`) is illustrative, not authoritative.
