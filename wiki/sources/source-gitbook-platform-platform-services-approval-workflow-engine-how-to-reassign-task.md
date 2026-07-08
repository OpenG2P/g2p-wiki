---
title: 'AWE How-To: Reassign a Stuck Task'
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-how-to-reassign-task
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/how-to/reassign-task.md
related:
  - entity-awe
tags:
  - awe
  - approval-workflow-engine
  - how-to
  - admin
  - task-management
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 3281b572e05fbf6fb6c8550f367ad41a997676e5856eb89116760f6c8b14c9ba
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/how-to/reassign-task
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/how-to/reassign-task.md` — a how-to guide within the Approval Workflow Engine (AWE) platform services section.

## Summary

This page describes the admin procedure for reassigning an open AWE task that is stuck or blocked. An `AWE_ADMIN` user navigates to the request in the AWE admin portal, selects the open task, and assigns it to a new user via their user id. The original task is closed with status `reassigned` and a new task is created for the new assignee, preserving the original `due_at` deadline. For recurring or leave-based coverage, the source recommends delegation instead of manual reassignment.

## Key claims

- Reassign is accessible from the **Requests** view in the AWE admin portal, on a per-task row within the **Stages** card.
- The original task is closed with status `reassigned`; a brand-new task is created for the new assignee.
- The new task preserves the original `due_at` value from the reassigned task.
- The new task row displays a provenance note: "(reassigned from <original_user>)".
- A reason field is prompted at reassignment time; it is optional but recommended for audit purposes.
- Reassign is restricted to the `AWE_ADMIN` role.
- For ongoing or leave-based coverage, delegation (a separate feature) is preferred over manual reassignment because it auto-applies to future tasks.

## Terminology introduced

- **Reassign** — an admin action that closes an open task and creates a fresh task for a different user, preserving the deadline.
- `reassigned` — the terminal task status applied to the original task after a reassign operation.
- `AWE_ADMIN` — the role required to perform reassignment in the AWE admin portal.
- **Delegation** — a related AWE feature (distinct from reassign) that auto-applies future task routing to a substitute user; suited for leave coverage scenarios.
- `due_at` — the deadline field on a task, preserved across reassignment.

## Cross-references

- Approval Workflow Engine (AWE) admin portal
- AWE delegation feature (referenced as an alternative for leave coverage)

## Notes for synthesis

- The delegation feature is referenced but not described in this source; a sibling page (`delegation.md`) presumably covers it. The entity or concept page for AWE should distinguish reassign (one-off admin action) from delegation (policy-based automatic routing).
- No information is given about whether reassignment triggers notifications to the new assignee or to the original assignee.
- No information on whether reassign can be undone or whether the audit log captures the admin who performed it beyond the reason field.
