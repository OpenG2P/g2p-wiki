---
title: Forbid Self-Approval & Repeat Approvers (Segregation of Duties)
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
  - how-to
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 610fa13a253a30e36f6639cc12751e1d9bd4e5fb4186ccfe82b93a839d2a1e8d
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/how-to/segregation-of-duties
---
## Origin

GitBook how-to page at `gitbook/platform/platform-services/approval-workflow-engine/how-to/segregation-of-duties.md`, part of the Approval Workflow Engine documentation under Platform Services.

## Summary

This source describes how to configure segregation-of-duties controls in the Approval Workflow Engine by enabling two policy-level flags: forbidding self-approval (the request's originator is excluded from all approver lists) and forbidding repeat approvers across stages (anyone who approved an earlier stage is excluded from later stages). Both filters operate at task-creation time. A stage that loses all eligible approvers due to filtering falls back to the stage's configured "If no approvers resolve" setting (skip or block). These filters apply only to `approver` rules, not observers.

## Key claims

- Segregation-of-duties controls are configured inside the policy version editor, in the **Metadata** card.
- **Forbid self-approval**: the request's `requester` field is used to identify and exclude the originator from every stage's approver candidate list.
- **Forbid repeat approvers across stages**: any user who has already approved one stage of a request is excluded from the approver list of all subsequent stages on the same request.
- Both flags can be enabled independently or simultaneously.
- Filters are enforced at task-creation time, not at approval time.
- When a filter removes all eligible approvers from a stage, that stage follows its **If no approvers resolve** setting — either skip or block.
- Filters apply exclusively to `approver` rules; observer roles are never filtered.

## Terminology introduced

- **Forbid self-approval** — policy flag that removes the request originator from all stage approver lists.
- **Forbid repeat approvers across stages** — policy flag that removes any already-approved user from subsequent stage approver lists within the same request.
- **If no approvers resolve** — per-stage fallback setting controlling behaviour when no eligible approvers remain after filtering (skip or block).
- **Observer** — a participant role in a workflow stage that is exempt from segregation-of-duties filters.

## Cross-references

- Approval Workflow Engine (Platform Services module)
- Policy version editor (the UI surface where these flags are set)

## Notes for synthesis

The source is a short procedural how-to with no ambiguity. It does not define what constitutes a "stage" or explain the full policy version data model — synthesis of the broader Approval Workflow Engine entity should source that from sibling pages. The `approver` vs `observer` distinction is introduced here but not fully defined; a more complete definition likely exists in a concepts or reference page within the same section.
