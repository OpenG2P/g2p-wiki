---
title: 'AWE How-To: Set Up Out-of-Office Delegation'
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-how-to-delegation
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/how-to/delegation.md
related:
  - entity-awe
tags:
  - awe
  - approval-workflow-engine
  - delegation
  - how-to
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 090e2ea29d6cfaf8d14ca7bc846dadac8fcd3868fdf30c2708d4688141dca74e
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/how-to/delegation
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/how-to/delegation.md` in the OpenG2P documentation repo.

## Summary

This page is a step-by-step how-to for configuring out-of-office delegation in the Approval Workflow Engine (AWE) admin portal. An admin creates a delegation record specifying the absent user, a substitute user, and a time window; during that window, any newly assigned tasks route to the delegate rather than the original user. Existing in-flight tasks are not retroactively moved — those require a separate reassign action. Delegations can be deleted early to terminate coverage before the end time.

## Key claims

- Delegation is configured via the **Delegations** section of the AWE admin portal.
- A delegation record requires: the original user's Keycloak user ID, the delegate's Keycloak user ID, a start time, and an end time (local time); reason is optional.
- Only **new** tasks created after the delegation window opens are routed to the delegate; existing tasks are unaffected.
- Delegated task rows display `(← original_user)` for audit traceability.
- A delegation can be ended early by deleting the record from the Delegations list.
- Retroactive reassignment of existing tasks requires a separate "Reassign a stuck task" procedure.

## Terminology introduced

- **Delegation** — an AWE record that redirects new task assignments from one user to a substitute for a defined time window.
- **Delegate** — the substitute user who receives tasks during the absent user's leave window.

## Cross-references

- Approval Workflow Engine (AWE) admin portal
- Keycloak (user identity source for user IDs)
- "Reassign a stuck task" how-to (sibling page `reassign-task.md`)

## Notes for synthesis

The source is unambiguous and complete for its narrow scope. One implementation detail worth noting: the delegation operates on **new** task creation only — there is no bulk-reassign side effect, which is a deliberate design choice implied but not explicitly justified. The AWE entity page should note this forward-only delegation behaviour as a non-obvious operational characteristic.
