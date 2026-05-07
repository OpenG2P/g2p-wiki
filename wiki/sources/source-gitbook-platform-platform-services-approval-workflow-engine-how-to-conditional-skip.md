---
title: 'How-to: Conditional Skip in Approval Workflow Engine'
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
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: ea1cab28d0428223c962494730ef7ed13fd341b72f313e53a3a88da659d73e05
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/how-to/conditional-skip
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/how-to/conditional-skip.md`.

## Summary

This how-to guide explains how to configure a stage in an approval workflow policy to be conditionally skipped based on request context. A JSONLogic expression is entered in the "Skip if" field on a draft policy version; when the expression evaluates truthy against the request's frozen `context`, the stage is skipped entirely. A skipped stage emits a `stage_skipped` event and the flow advances to the next stage without requiring manual action.

## Key claims

- Conditional skip is configured per-stage via a **Skip if (JSONLogic)** field in the policy editor.
- The JSONLogic expression is evaluated against the request's frozen `context` object at the moment the stage would otherwise activate.
- A truthy result causes the stage to be skipped; the workflow advances automatically.
- A skipped stage emits a `stage_skipped` event.
- Example expressions cover numeric threshold (`<=`), exact string match (`==`), and boolean negation (`!`).
- The feature requires the policy to be in draft state for editing; changes must be saved and activated to take effect.

## Terminology introduced

- **Skip if (JSONLogic)** — the per-stage field in the policy editor that holds the conditional-skip expression.
- **frozen context** — the snapshot of request data against which skip (and presumably other) expressions are evaluated; immutable at evaluation time.
- `stage_skipped` — the event emitted by the workflow engine when a stage is conditionally bypassed.

## Cross-references

- Approval Workflow Engine (platform service that owns stage configuration and JSONLogic evaluation)
- JSONLogic (expression language used for conditional evaluation)

## Notes for synthesis

- The source does not describe how the `context` object is constructed or what fields it guarantees — the expression examples (`amount`, `district`, `high_risk`) are illustrative, not exhaustive.
- No information is provided about error handling when the JSONLogic expression is malformed or references an absent context key.
- The relationship between "Skip if" and any other per-stage conditions (e.g., eligibility rules) is not addressed.
