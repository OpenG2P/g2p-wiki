---
title: 'Registry: Change Management & Approval Workflow'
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
  - audit
  - versioning
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: a1b49262105e1331e918354abe0b1a8d250d1651421be2652af24801dd2b1754
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/change-management-and-approval-workflow
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/change-management-and-approval-workflow.md`, part of the OpenG2P Registry product documentation.

## Summary

All data modifications in the Base Registry — including record creation — must pass through a centrally managed change request workflow before being committed. Changes are staged in a unified shadow (change log) table, keeping proposed and approved states strictly separate; only after approval are values written to the main registry table. Every approved change produces a new entry in a version history table, recording the state, timestamp, and actors involved. Version history is maintained at a per-register level, giving each register an independent state timeline.

## Key claims

- No record can be created or modified in the Base Registry without undergoing an approval process.
- A change request is created together with supporting evidence whenever a user or system initiates a change.
- The change request workflow includes domain validations, deduplication, manual verifications, and manual approval steps.
- Changes are staged in a shadow (unified change log) table before being applied to the master registry table — the "shadow write model."
- The system maintains a clear separation between "proposed state" and "approved state" of a registry record.
- The shadow write model enables visibility into pending changes, concurrent approvals, and auditability of decision-making.
- Every approved change creates a new entry in the registry's version history table, capturing record state, timestamp, and verification/approval actors.
- Version history is implemented at a per-register level, allowing each register to maintain an independent state timeline.
- Previous states remain accessible for audits, reporting, and roll-back scenarios.

## Terminology introduced

- **Change request** — a unit of work representing a proposed creation or modification to a registry record, requiring approval before it is committed.
- **Shadow write model** — the pattern of staging changes in a change log (shadow) table before writing approved values to the master registry table.
- **Shadow table** — the unified change log table where proposed record states are held pending approval.
- **Proposed state** — the staged, not-yet-approved version of a registry record held in the shadow table.
- **Approved state** — the committed, authoritative version of a registry record in the main registry table.
- **Version history table** — the per-register table storing the full historical ledger of approved record states over time.
- **Per-register level** — the granularity at which version history is maintained, giving each register an independent state timeline.

## Cross-references

- Base Registry (the OpenG2P registry module that enforces the change request workflow)
- Registry product (the parent product this feature belongs to)

## Notes for synthesis

- The document does not specify the technical schema of the shadow table or the version history table; entity synthesis should look to migration files for the canonical data model.
- "Domain validations" and "deduplication" steps are mentioned as part of the workflow but not elaborated — gaps that entity or concept pages should flag as needing deeper sourcing.
- The approval actors are mentioned but not defined (roles, number of approvers, escalation paths are absent from this source).
