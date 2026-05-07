---
title: Forbid Self-Approval & Repeat Approvers — Approval Workflow Engine How-To
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-how-to-segregation-of-duties
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/how-to/segregation-of-duties.md
related: []
tags:
  - approval-workflow
  - segregation-of-duties
  - policy
  - platform-services
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 610fa13a253a30e36f6639cc12751e1d9bd4e5fb4186ccfe82b93a839d2a1e8d
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/how-to/segregation-of-duties
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/how-to/segregation-of-duties.md`, part of the Approval Workflow Engine how-to guides.

## Summary

This source documents two segregation-of-duties controls available in the Approval Workflow Engine's policy editor: forbidding self-approval and forbidding repeat approvers across stages. Both are toggled as flags on the policy version's Metadata card and are enforced at task-creation time by filtering the eligible approver list for each stage. If a stage's approver list is exhausted by filtering, the stage falls back to its configured "If no approvers resolve" behaviour (skip or block). These filters apply only to `approver` rules, not to observers.

## Key claims

- Self-approval can be prohibited by ticking **Forbid self-approval** in the policy version's Metadata card; when enabled, the request's `requester` is removed from every stage's approver pool.
- Repeat approvers can be prohibited across stages by ticking **Forbid repeat approvers across stages**; anyone who approved an earlier stage of the same request is excluded from later stages.
- Both controls can be enabled independently or together.
- Filters are applied at task-creation time, not at approval-submission time.
- A stage that has no eligible approvers after filtering follows the stage's **If no approvers resolve** setting, which is either skip or block.
- Filters apply only to `approver` rules; observer roles are never filtered.

## Terminology introduced

- **Forbid self-approval** — policy flag that removes the request's originating `requester` from all stage approver lists.
- **Forbid repeat approvers across stages** — policy flag that prevents any approver who acted on an earlier stage from appearing in a later stage's approver pool.
- **If no approvers resolve** — per-stage fallback setting governing behaviour when filtering eliminates all eligible approvers (values: skip or block).

## Cross-references

- Approval Workflow Engine (platform service)
- Policy version / policy editor
- Approver rules and observer rules within workflow stages

## Notes for synthesis

The source is a concise how-to with no ambiguity. It does not explain how the `requester` field is populated or how "approved an earlier stage" is tracked internally — those details would need to come from other sources (e.g., the data model or engine implementation docs). The skip/block fallback is mentioned but not defined in detail here.
