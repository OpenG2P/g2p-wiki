---
title: 'How-to: Run Approval Workflow Stages in Parallel'
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-how-to-parallel-stages
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/how-to/parallel-stages.md
related: []
tags:
  - approval-workflow
  - parallel-stages
  - how-to
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 88fc94254fc3202a9cbd404c2e1d7b1dbc68c2a421a11969f7942794dbcab682
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/how-to/parallel-stages
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/how-to/parallel-stages.md`, part of the OpenG2P platform documentation for the Approval Workflow Engine.

## Summary

This how-to guide explains how to configure multiple approval stages to run concurrently within an approval policy. Stages are grouped by assigning the same **Parallel group** number; all stages in a group activate simultaneously and the next group begins only after every stage in the current group has been approved. A single stage rejection in any parallel group terminates the entire request.

## Key claims

- Setting the same **Parallel group** number on multiple stages causes them to activate at once.
- Stages with a blank **Parallel group** remain sequential.
- The next parallel group only starts after every stage in the preceding group is approved.
- A rejection by any single stage in a parallel group terminates the whole request.
- Configuration is done via the policy's draft/edit flow: create a new draft version, configure parallel groups, then save and activate.

## Terminology introduced

- **Parallel group** — a numeric label assigned to approval stages; stages sharing the same number run concurrently rather than sequentially.

## Cross-references

- Approval Workflow Engine (platform service)
- Approval policy (the container that holds stages and versions)

## Notes for synthesis

Source is a short procedural how-to with no architectural rationale. The parallel-group numbering scheme implies an ordered sequence of groups (group 1 completes before group 2 starts), but the source does not state whether group numbers must be contiguous or whether the same number can be reused across policy versions. Synthesis of the concept page for the approval workflow engine should capture the fail-fast rejection semantics (any rejecting stage terminates the request) as a key behaviour.
