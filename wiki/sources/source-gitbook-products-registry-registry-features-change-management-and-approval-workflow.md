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
  - governance
  - audit
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 4179725b1b0ead4dc4a4a316f5053bdf6da323133b354958f6946c3ac3c6b1bd
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/change-management-and-approval-workflow
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/change-management-and-approval-workflow.md`, part of the OpenG2P Registry product documentation.

## Summary

All data modifications in the Base Registry — including record creation — are routed through a centrally managed change request workflow; no record enters or changes the master registry without passing through approval. Changes are first staged in a unified change log ("shadow") table, keeping proposed and approved states strictly separated; only on approval does the system write values to the main registry table. The workflow includes domain validations, deduplication, manual verification, and manual approval steps. Every approved change produces a versioned history entry recording the committed state, timestamp, and actors involved. Version history is scoped per register, with subject-level discovery across child records; intake ingest also writes history entries keyed by submission ID when no change request exists.

## Key claims

- No registry record — including newly created ones — can be introduced or modified without completing an approval process.
- Changes are staged in a shadow (change log) table before being written to the master registry table.
- The system maintains an explicit separation between "proposed state" and "approved state" for every registry record.
- The change request workflow includes domain validations, deduplication, manual verifications, and manual approval as distinct steps.
- The shadow write model enables visibility into pending changes, concurrent approvals, and a full audit trail of the decision-making process.
- Every approved change creates a new entry in a version history table capturing the committed state, timestamps, and actors (creator and approver).
- Version history is implemented per register, with subject-scoped discovery across child records.
- Intake ingest writes history entries keyed by submission ID when no change request is associated.

## Terminology introduced

- **Change request** — the unit of work representing a proposed modification or creation of a registry record, created alongside supporting evidence before any data is committed.
- **Shadow write model** — the pattern of staging changes in a unified change log table (the "shadow") before applying them to the master registry after approval.
- **Shadow table** — the unified change log table where proposed-state data is held pending approval.
- **Proposed state** — the not-yet-approved version of a registry record, held in the shadow table.
- **Approved state** — the authoritative, committed version of a registry record, written to the main registry table after approval.
- **Version history table** — the per-register table that records each approved committed state with timestamps and actor information.
- **Submission ID** — the key used by intake ingest to write history entries when no change request exists.

## Cross-references

- Base Registry (the registry module that enforces the change request workflow)
- Registry version history table
- Intake ingest subsystem
- Deduplication (referenced as a step in the workflow)

## Notes for synthesis

- The document does not name the shadow table or version history table explicitly — synthesis passes should cross-reference migration files or schema sources to resolve actual table names.
- "Concurrent approvals" is mentioned as a capability of the shadow write model but no detail is given on how conflicts between concurrent approvals are resolved; this is a gap worth flagging.
- Intake ingest is described as writing history outside the change request flow (keyed by submission ID), which implies two distinct code paths for history creation — worth capturing in any entity page for the registry.
