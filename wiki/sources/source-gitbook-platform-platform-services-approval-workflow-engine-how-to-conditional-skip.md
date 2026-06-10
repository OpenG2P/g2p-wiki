---
title: 'Approval Workflow Engine: Skip a Stage Based on Context'
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-how-to-conditional-skip
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/how-to/conditional-skip.md
related: []
tags:
  - approval-workflow
  - jsonlogic
  - conditional-logic
  - platform-services
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: ea1cab28d0428223c962494730ef7ed13fd341b72f313e53a3a88da659d73e05
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/how-to/conditional-skip
---
## Origin

GitBook how-to page at `gitbook/platform/platform-services/approval-workflow-engine/how-to/conditional-skip.md`, part of the OpenG2P platform-services approval workflow engine documentation.

## Summary

This page describes how to configure a stage in an approval policy to be conditionally skipped at runtime. A "Skip if" field on each stage accepts a JSONLogic expression evaluated against the request's frozen `context` object. If the expression evaluates truthy when the stage would otherwise activate, the stage is bypassed, a `stage_skipped` event is emitted, and the flow advances to the next stage. The feature is configured in the policy version editor on a draft policy before activation.

## Key claims

- Each approval stage has an optional **Skip if (JSONLogic)** field configurable in the policy version editor.
- The JSONLogic expression is evaluated against the request's frozen `context` at the moment the stage would activate.
- A truthy result causes the stage to be skipped rather than activated.
- Skipping a stage emits a `stage_skipped` event and advances the flow.
- Examples provided: skip when `amount <= 10000`, skip for a specific `district` value, skip unless `high_risk` flag is set.
- The skip condition is set on a draft policy version and takes effect after activation.

## Terminology introduced

- **Skip if (JSONLogic)** — the per-stage field that holds a JSONLogic expression controlling conditional bypass.
- **frozen context** — the snapshot of request-level data against which skip (and presumably other) expressions are evaluated; described as "frozen" implying it does not change during workflow execution.
- **stage_skipped** — the event emitted when a stage is bypassed by a truthy skip condition.

## Cross-references

- Approval Workflow Engine (platform service)
- Policy version (draft/active lifecycle)
- JSONLogic (expression language used for skip conditions)

## Notes for synthesis

- The source does not explain what fields are available in the `context` object or how they are populated — the examples (`amount`, `district`, `high_risk`) are illustrative but not exhaustive. A synthesis pass on entity/concept pages should note this gap.
- It is unclear whether `stage_skipped` events are surfaced in audit logs or only in internal flow state; the source does not address this.
- The phrase "frozen context" is notable — implies context is captured once at submission time and not updated mid-flow. This is an important semantic detail worth capturing in the concept or entity page for the approval workflow engine.
