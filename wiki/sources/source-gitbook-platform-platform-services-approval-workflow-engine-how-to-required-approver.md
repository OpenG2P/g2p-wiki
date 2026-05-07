---
title: How to Mark a Required (Must-Approve) Approver
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-how-to-required-approver
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/how-to/required-approver.md
related: []
tags:
  - approval-workflow
  - policy
  - how-to
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: d5073f8da30fbc6d18b8e5d959c010356686727fc85aacd16a75869301b52084
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/how-to/required-approver
---
## Origin

GitBook how-to page at `gitbook/platform/platform-services/approval-workflow-engine/how-to/required-approver.md`, documenting how to mark a rule's resolved user(s) as mandatory approvers within a policy stage.

## Summary

This source describes how to designate one or more approvers as "required" (must-approve) within an approval workflow stage. A required approver is configured by ticking a checkbox on a specific rule in a draft policy version. The stage passes only when both the quorum mode condition is met and every user resolved by every required rule has approved. If a required approver's task is expired, reassigned, or otherwise unavailable, the stage is rejected outright.

## Key claims

- Required approvers are set per-rule on a stage in the policy version editor by enabling a "required" checkbox.
- Stage passage requires satisfying **both** the quorum mode (e.g., `any-n`) **and** all required-rule approvals; these are additive constraints.
- If a required approver no longer has an open task (due to expiry or reassignment), the stage is immediately rejected.
- A common pattern is `mode = any-n`, `mode_value = 2`, three rules with one marked required — meaning "any 2 of 3 must approve, but one specific approver is mandatory."

## Terminology introduced

- **Required rule** — a rule on a stage whose resolved user(s) must approve regardless of quorum mode satisfaction.
- **Quorum mode** — the stage-level setting (e.g., `any-n` with a `mode_value`) defining how many approvals are needed overall.
- **Stage rejection** — the outcome when a required approver's task is no longer open (expired, reassigned away).

## Cross-references

- Approval Workflow Engine (platform service)
- Policy version editor
- Stage configuration (rules, quorum mode, mode_value)

## Notes for synthesis

The source is a short procedural how-to with a concrete example. It does not explain how `mode_value` interacts with required rules when the required user is counted toward the quorum — synthesis should flag this as a potential ambiguity. No contradiction with other known sources observed.
