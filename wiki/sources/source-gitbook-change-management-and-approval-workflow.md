---
title: "Change Management and Approval Workflow"
type: source
slug: source-gitbook-change-management-and-approval-workflow
sources: [gitbook/products/registry/registry/features/change-management-and-approval-workflow.md]
related: []
tags: [registry, change-management, approval-workflow, governance, audit]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/features/change-management-and-approval-workflow.md`, part of the OpenG2P Base Registry product documentation.

## Summary

All data modifications in the Base Registry — including record creation — are processed through a mandatory change request workflow before being committed. Changes are staged in a shadow (change log) table that holds the proposed state separately from the approved state; only after approval does the system write to the master registry table. Every approved change generates a new entry in a per-register version history table, capturing the state, timestamp, and actors involved, enabling full audit trails and rollback.

## Key claims

- No record can be created or modified in the Base Registry without passing through an approval process.
- When a change is initiated, a change request is created together with supporting evidence.
- The change request workflow includes domain validations, deduplication, manual verifications, and manual approval steps.
- Changes are staged in a unified change log ("shadow") table before being applied to the master registry table.
- The system maintains an explicit separation between "proposed state" and "approved state" of a registry record.
- Only after approval is the updated value written to the main registry table.
- The shadow write model enables visibility into pending changes, concurrent approvals, and auditability of the decision-making process.
- Every approved change results in a new entry in the registry's version history table.
- Version history captures the state of the change record at approval time, the timestamp, and the actors involved.
- Version history is implemented at a per-register level, so each register maintains an independent state timeline.
- Previous states remain accessible for audits, reporting, and rollback scenarios.

## Terminology introduced

- **Change request** — a formal record created whenever a user or system initiates a data modification; carries supporting evidence and tracks workflow state.
- **Shadow write model** — the pattern of staging proposed changes in a separate change log table before committing them to the master registry.
- **Shadow table / change log table** — the unified staging table that holds proposed-state records awaiting approval.
- **Proposed state** — the uncommitted, pending version of a registry record held in the shadow table.
- **Approved state** — the committed, authoritative version of a registry record held in the main registry table.
- **Version history table** — the per-register ledger that records the state of each approved change, its timestamp, and the actors involved.
- **Per-register level** — versioning granularity where each register maintains its own independent state timeline.

## Cross-references

- Base Registry (the module that enforces this workflow)
- OpenG2P Registry product (parent product)
- Deduplication (named as a step in the change request workflow)

## Notes for synthesis

- The source does not specify the technical schema of the shadow table or version history table; entity pages should not invent column names.
- The source does not describe which roles or actor types are authorised to approve change requests; this may be covered by a separate permissions or roles document.
- The phrase "domain validations" is not defined here; synthesis passes should look for a companion source that elaborates on what validations are applied.
- The rollback capability is mentioned as a scenario enabled by version history but the mechanism for executing a rollback is not described.
