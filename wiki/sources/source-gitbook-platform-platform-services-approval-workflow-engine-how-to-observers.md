---
title: 'Source: Add a non-blocking observer (Approval Workflow Engine how-to)'
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-how-to-observers
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/how-to/observers.md
related: []
tags:
  - approval-workflow
  - observer
  - how-to
  - platform-services
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 1f8170e1cf7386ca4d56d8139494854b22ab1458b25cee2657a04ef472e139f1
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/how-to/observers
---
## Origin

GitBook page at `platform/platform-services/approval-workflow-engine/how-to/observers.md` in the OpenG2P documentation repo.

## Summary

This how-to describes adding a non-blocking observer rule to an approval workflow stage. Observers are configured identically to approver rules but with the `kind` field set to `observer` instead of `approver`, which automatically disables the required checkbox. Observers receive a task notification, can read the request and post comments, but their action or inaction does not block stage completion. The pattern is intended for roles like Legal or Audit that require visibility into a workflow without holding gate authority.

## Key claims

- Observers are added via the same "Add rule" UI as approvers, on a draft policy version.
- Changing the **kind** dropdown from `approver` to `observer` automatically disables the **required** checkbox — observers can never be required.
- Observers receive a task on the stage and can read the request and post comments.
- Observer (in)action does NOT block stage completion.
- Intended use-cases: roles like Legal or Audit that need visibility but should not gate the flow.

## Terminology introduced

- **Observer** — a rule participant in an approval workflow stage whose action is non-blocking; contrasted with an approver whose action can be required.
- **Kind** (dropdown) — the field on a rule row that distinguishes `approver` from `observer`.
- **Stage** — a step within an approval workflow policy version where rules (approver or observer) are configured.
- **Policy version** — a versioned, editable configuration of an approval workflow; must be in draft state to add rules.

## Cross-references

- Approval Workflow Engine (platform service)
- Policy version editor (approval workflow UI)

## Notes for synthesis

None. The source is a short, unambiguous procedural how-to with no contradictions or gaps.
