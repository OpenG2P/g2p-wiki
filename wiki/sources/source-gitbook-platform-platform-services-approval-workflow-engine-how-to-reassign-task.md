---
title: 'AWE How-To: Reassign a Stuck Task'
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-how-to-reassign-task
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/how-to/reassign-task.md
related:
  - concept-approval-workflow
tags:
  - awe
  - approval-workflow
  - administration
  - task-management
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 3281b572e05fbf6fb6c8550f367ad41a997676e5856eb89116760f6c8b14c9ba
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/how-to/reassign-task
---
## Origin

GitBook how-to guide at `gitbook/platform/platform-services/approval-workflow-engine/how-to/reassign-task.md`, part of the Approval Workflow Engine (AWE) platform services documentation.

## Summary

This how-to guide describes the admin procedure for reassigning a stuck or mis-routed task in the AWE admin portal. Reassignment is a privileged operation restricted to users with the `AWE_ADMIN` role. When a task is reassigned, the original task is closed with a `reassigned` status and a new task is created for the new assignee, preserving the original due date. The guide also distinguishes reassignment (one-off fix) from delegation (preferred for planned leave coverage).

## Key claims

- Reassignment is performed via the AWE admin portal: navigate to **Requests**, open a request by ID, find the open task in the **Stages** card, and click **Reassign**.
- The new assignee is identified by user ID (e.g. `u-bob`).
- A reason field is available at reassignment time; it is optional but recommended for audit purposes.
- The original task is closed with status `reassigned` upon reassignment.
- A new task is created for the new assignee with the original `due_at` value preserved.
- The new task's row displays "(reassigned from <original_user>)" for traceability.
- Reassign is restricted to `AWE_ADMIN` role holders.
- For planned absence coverage, delegation is preferred over reassignment because delegation auto-applies to future tasks.

## Terminology introduced

- **Reassign** — admin action that closes an existing task (`reassigned` status) and creates a fresh task for a different user, preserving the original due date.
- **AWE_ADMIN** — the role required to perform task reassignment in the Approval Workflow Engine.
- `due_at` — the due date/time field on an AWE task, preserved across reassignment.
- **Delegation** — an alternative AWE mechanism for leave coverage that automatically routes future tasks; contrasted with one-off reassignment.

## Cross-references

- Approval Workflow Engine (AWE) admin portal
- AWE delegation feature (referenced via `delegation.md` sibling page)

## Notes for synthesis

The source is a short procedural how-to with no ambiguities. It implicitly confirms that AWE tasks have at minimum: a status field (with at least the `reassigned` value), a `due_at` field, an assignee field, and an audit reason field. The distinction between reassignment and delegation is noted but delegation mechanics are not described here — the synthesis pass should look for a sibling delegation page to complete that picture.
