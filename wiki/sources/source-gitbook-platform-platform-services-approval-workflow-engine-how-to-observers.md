---
title: How to Add a Non-Blocking Observer in Approval Workflow Engine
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
  - policy
  - how-to
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 1f8170e1cf7386ca4d56d8139494854b22ab1458b25cee2657a04ef472e139f1
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/how-to/observers
---
## Origin

GitBook how-to page at `gitbook/platform/platform-services/approval-workflow-engine/how-to/observers.md`, part of the OpenG2P Approval Workflow Engine platform service documentation.

## Summary

This source describes how to configure a non-blocking observer on a stage within an approval workflow policy. Observers are configured identically to approver rules but with the rule kind set to `observer`, which disables the required checkbox. Observers receive a task on the stage, can read the request and post comments, but their action or inaction does not block stage completion. The pattern is intended for roles such as Legal or Audit that need visibility without gating the workflow.

## Key claims

- Observers are added via the policy version editor (draft mode) using the same **+ Add rule** interface as approver rules.
- The distinction between an approver and an observer is made by changing the **kind** dropdown on the rule row from `approver` to `observer`.
- When kind is set to `observer`, the **required** checkbox is automatically disabled — observers can never be required.
- Observers receive a task on the stage and can read the request and post comments.
- Observer (in)action does NOT block stage completion.
- Intended use cases are roles like Legal or Audit that need visibility but should not gate the flow.

## Terminology introduced

- **Observer** — a rule kind within an approval workflow stage where the assigned party receives a task and can comment, but whose action does not block stage progression.
- **Approver** — the default rule kind; a party whose action is required (when marked required) to complete a stage.
- **Policy version** — a draft or activated version of an approval workflow policy, edited in the workflow editor.
- **Stage** — a step within an approval workflow policy that contains one or more rules.
- **Kind** — a dropdown attribute on a rule row that determines whether the rule acts as an `approver` or `observer`.

## Cross-references

- Approval Workflow Engine (OpenG2P platform service)
- Policy version editor

## Notes for synthesis

The source is a minimal how-to with no ambiguity. It does not describe the full approval workflow engine architecture, the data model behind policies/stages/rules, or how observers are stored or notified. A synthesis pass on the Approval Workflow Engine entity should capture the observer/approver distinction as a key behavioural split in the rule model.
