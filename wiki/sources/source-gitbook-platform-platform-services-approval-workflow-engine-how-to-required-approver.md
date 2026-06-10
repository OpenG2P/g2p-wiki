---
title: 'How-to: Mark a Required (Must-Approve) Approver'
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
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: d5073f8da30fbc6d18b8e5d959c010356686727fc85aacd16a75869301b52084
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/how-to/required-approver
---
## Origin

GitBook how-to page at `gitbook/platform/platform-services/approval-workflow-engine/how-to/required-approver.md`, part of the OpenG2P platform services documentation for the Approval Workflow Engine.

## Summary

This page describes how to mark a specific approver rule as "required" (must-approve) within a policy stage. Once ticked, a stage passes only when both the stage's quorum mode is satisfied AND every user resolved by every required rule has individually approved. If a required user no longer has an open task on the stage (due to expiry, reassignment, etc.), the stage is rejected rather than bypassed. The canonical usage pattern combines an `any-n` quorum with one mandatory rule, e.g. "any 2 of 3 must approve, but approver X is always mandatory."

## Key claims

- The **required** checkbox is set per rule within a stage, on a draft policy version.
- Stage completion requires two conditions to hold simultaneously: quorum mode satisfied AND all required-rule users approved.
- If a required user's task is expired or reassigned away (leaving no open task), the stage outcome is **rejection**, not passage.
- A mixed-mode pattern is explicitly supported: `mode = any-n`, `mode_value = 2`, three rules with one marked required — meaning "any 2 of 3, but the mandatory one must always be among them."

## Terminology introduced

- **required rule** — a rule within a stage whose resolved user(s) must individually approve regardless of quorum outcome.
- **quorum mode** — the stage-level setting (`mode` field, e.g. `any-n`) that determines how many approvals are needed to satisfy the group condition.
- **mode_value** — numeric parameter for quorum modes such as `any-n`, specifying the minimum count.

## Cross-references

- Approval Workflow Engine (platform service)
- Policy version (draft/active lifecycle)
- Stage configuration within a policy

## Notes for synthesis

- The source is narrowly scoped to the "required approver" feature; it does not describe the full policy or stage data model. The rejection-on-no-open-task behaviour is a non-obvious edge case worth surfacing in any entity page covering the approval workflow engine's stage lifecycle.
- No contradiction with other known sources; complements the general approval workflow how-to pages.
