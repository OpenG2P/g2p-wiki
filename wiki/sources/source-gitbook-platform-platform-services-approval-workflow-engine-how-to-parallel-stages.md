---
title: 'Approval Workflow Engine How-To: Run Stages in Parallel'
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-how-to-parallel-stages
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/how-to/parallel-stages.md
related: []
tags:
  - approval-workflow
  - parallel-processing
  - policy-configuration
  - platform-services
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 88fc94254fc3202a9cbd404c2e1d7b1dbc68c2a421a11969f7942794dbcab682
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/how-to/parallel-stages
---
## Origin

GitBook how-to page at `gitbook/platform/platform-services/approval-workflow-engine/how-to/parallel-stages.md`, part of the OpenG2P platform services approval workflow engine documentation.

## Summary

This how-to guide explains how to configure approval workflow stages to run in parallel rather than sequentially. Parallel execution is controlled via a "Parallel group" field on each stage: stages assigned the same group number activate simultaneously. The overall sequencing model is group-level: all stages in a group must approve before the next group starts, and a single rejection from any stage in any group terminates the entire request.

## Key claims

- Parallel stages are configured by setting a **Parallel group** number on each stage; stages sharing the same number activate simultaneously.
- Stages with no Parallel group value remain sequential.
- The workflow progresses to the next parallel group only after every stage in the current group has been approved.
- A single stage rejection in any group terminates the request immediately.
- Policy changes require creating a new draft version, configuring stages, then saving and activating the version.

## Terminology introduced

- **Parallel group** — a numeric label assigned to stages to group them for simultaneous activation within the approval workflow policy.
- **Draft version** — a staging state for policy edits before they become active; created via "New draft version" or by editing an existing draft.

## Cross-references

- Approval Workflow Engine (platform service)
- Policy (the container for stages and parallel group configuration)

## Notes for synthesis

The source is minimal procedural content — it documents the mechanic but gives no rationale for why parallel groups are number-keyed rather than named, nor what happens to in-flight requests when a policy version is activated. The rejection-terminates-request behaviour is stated without qualification (no mention of whether partial approvals are recorded or discarded).
