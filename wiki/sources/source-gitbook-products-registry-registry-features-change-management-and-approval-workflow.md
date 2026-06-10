---
title: Change Management & Approval Workflow (Registry Feature)
type: source
slug: >-
  source-gitbook-products-registry-registry-features-change-management-and-approval-workflow
sources:
  - >-
    gitbook/products/registry/registry/features/change-management-and-approval-workflow.md
related: []
tags:
  - registry
  - change-management
  - approval-workflow
  - shadow-write
  - versioning
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: a1b49262105e1331e918354abe0b1a8d250d1651421be2652af24801dd2b1754
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/change-management-and-approval-workflow
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/change-management-and-approval-workflow.md`, part of the OpenG2P Registry product documentation.

## Summary

All data modifications in the Base Registry — including record creation — are processed through a centrally managed change request workflow; no record can enter or be modified without approval. Changes are staged in a shadow (change log) table that separates "proposed state" from "approved state", with the master registry only updated after approval. The workflow includes domain validations, deduplication, manual verifications, and manual approval steps. Every approved change is recorded in a per-register version history table, capturing state, timestamp, and the actors involved, enabling audits, reporting, and rollback.

## Key claims

- The Base Registry enforces that every record modification (including new record creation) must go through an approval process before being committed.
- When a change is initiated, a new change request is created together with supporting evidence.
- The workflow pipeline includes domain validations, deduplication, manual verifications, and manual approval.
- A shadow write model stages changes in a unified change log table before they are applied to the master registry table.
- The shadow model maintains a strict separation between "proposed state" and "approved state" of a registry record.
- Version history is written at approval time and captures: the state of the change record, the timestamp, and the actors involved in verification and approval.
- Version history is implemented at a per-register level, giving each register an independent state timeline.
- The version history table enables audit, reporting, and rollback to previous states.

## Terminology introduced

- **Change request** — the unit of work representing a proposed modification (create or update) to a registry record, created whenever a user or system initiates a change.
- **Shadow write model** — the architectural pattern where changes are staged in a separate change log (shadow) table and only written to the master registry upon approval.
- **Shadow table** — the unified change log table that holds the proposed state of records pending approval.
- **Proposed state** — the not-yet-approved version of a registry record as it exists in the shadow table.
- **Approved state** — the committed version of a registry record in the main registry table, updated only after approval.
- **Version history table** — the per-register audit ledger that records each approved change, its state, timestamp, and the involved actors.
- **Per-register level** — the granularity at which version history is maintained; each register tracks its own independent state timeline.

## Cross-references

- Base Registry (the core OpenG2P registry component that owns and enforces this workflow)
- Registry change request workflow
- Deduplication subsystem (referenced as a pipeline step)
- Registry version history / audit trail

## Notes for synthesis

- The source does not describe the technical implementation of the workflow engine (state machine, triggering mechanism, actor roles, or permission model) — only the logical stages are named. Entity and concept pages for the approval workflow should note this gap.
- "Domain validations" and "manual verifications" are mentioned as distinct pipeline stages but not elaborated; the source is silent on what differentiates them.
- The source is silent on rejection flows, partial approvals, or what happens if a change request is denied — these are gaps worth flagging in the registry entity page.
- The claim that version history is at the "per-register level" implies multi-register deployments are a design consideration; this should be cross-referenced with any multi-tenancy or multi-register architecture documentation.
