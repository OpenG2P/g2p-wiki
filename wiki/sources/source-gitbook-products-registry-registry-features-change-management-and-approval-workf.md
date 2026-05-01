---
title: Change Management & Approval Workflow
type: source
slug: >-
  source-gitbook-products-registry-registry-features-change-management-and-approval-workf
sources:
  - >-
    gitbook/products/registry/registry/features/change-management-and-approval-workflow.md
related: []
tags:
  - registry
  - change-management
  - approval-workflow
  - governance
  - audit
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: a1b49262105e1331e918354abe0b1a8d250d1651421be2652af24801dd2b1754
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/change-management-and-approval-workflow.md`, part of the OpenG2P Registry product feature documentation.

## Summary

The Base Registry enforces a centrally managed change request workflow for all data modifications, including new record creation. When a change is initiated, a change request is created alongside supporting evidence and passes through domain validations, deduplication, manual verification, and manual approval before being committed. A shadow write model stages changes in a unified change log table, maintaining a clear separation between "proposed state" and "approved state," with writes to the main registry table occurring only after approval. Every approved change produces an immutable entry in a version history table capturing the record state, timestamp, and actors involved, implemented at a per-register level to support independent state timelines.

## Key claims

- No record in the Base Registry — including newly created records — can be introduced or modified without undergoing an approval process.
- A change request workflow includes domain validations, deduplication, manual verifications, and manual approval as sequential steps before committing changes.
- The shadow write model uses a unified change log (shadow) table to stage proposed changes separately from the master registry table.
- The "proposed state" and "approved state" of a registry record are explicitly kept separate until approval occurs.
- The shadow write model enables visibility into pending changes, concurrent approvals, and auditability of decision-making.
- Every approved change results in a new entry in the registry's version history table.
- Version history captures: the state of the change record at approval time, the timestamp, and the actors involved in verification and approval.
- Version history is implemented at a per-register level, giving each record an independent state timeline.
- Previous states remain accessible for audits, reporting, and roll-back scenarios.

## Terminology introduced

- **Change request** — a structured workflow object created whenever a user or system initiates a data modification in the registry.
- **Shadow write model** — the pattern of staging proposed changes in a separate change log (shadow) table before applying them to the master registry upon approval.
- **Shadow table** — the unified change log table holding proposed-state data pending approval.
- **Proposed state** — the pending, unapproved version of a registry record held in the shadow table.
- **Approved state** — the committed, post-approval version of a registry record in the main registry table.
- **Version history table** — the per-register table recording each approved change with state snapshot, timestamp, and actor information.
- **Per-register level** — the granularity at which version history is maintained, allowing each registry record to have an independent timeline.

## Cross-references

- Base Registry (OpenG2P registry module)
- Social Registry (likely consumer of this feature)
- Deduplication subsystem (referenced as a step in the change request workflow)
- Audit log / audit trail features (closely related governance features in the registry)

## Notes for synthesis

- The source does not specify who or what triggers the "manual verification" and "manual approval" steps — whether this is a dedicated portal role, a configurable approver group, or an external system.
- "Supporting evidence" attached to a change request is mentioned but not defined; its schema or storage mechanism is not described here.
- The relationship between the shadow table and the audit log feature described in sibling documents should be reconciled during entity synthesis to avoid duplication.
- Roll-back capability is implied ("previous states remain accessible for roll-back scenarios") but the mechanism for executing a roll-back is not described.
