---
title: 'Source: Registry Design — Change Management'
type: source
slug: source-gitbook-products-registry-registry-design-change-management
sources:
  - gitbook/products/registry/registry/design/change-management.md
related: []
tags:
  - registry
  - change-management
  - approval-workflow
  - audit
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: d236d938895e22bc3e9b37db25a79e12f565889196d0e275bafe3fb9a06eae2b
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/change-management
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/change-management.md`, part of the OpenG2P Registry product documentation under the Design section.

## Summary

Every modification to OpenG2P Registry data flows through a change request (internally "change log") staged in `g2p_register_change_log` before being committed to the master register table. Changes require one or more verifications (configured per section/operation) before becoming eligible for approval. On approval, a single transaction writes a history snapshot, upserts the live register row, promotes supporting documents, and marks the change request approved. The base service class `g2p_register_service` exposes the full change management API; domain register services extend it and implement an abstract `validate_change_log` method for domain-specific business validation. Intake-form and ingestion-pipeline writes follow a variant path where history is written with `submission_id` set and `change_request_id` null.

## Key claims

- No record (new or updated) is written to the master register table until its change request is approved.
- All proposed changes are staged in `g2p_register_change_log` with a JSONB `change_payload` field.
- Supporting documents are stored in MinIO and tracked in `g2p_register_change_log_documents`.
- Verifications are recorded in `g2p_register_verifications`; the required count is configured per section/operation, and all must pass before approval is possible.
- Approval executes four operations in one transaction: history insert, register upsert/delete, document promotion, and change request status update.
- `DELETE` operations write a history row and then remove the live register row within the same approval transaction.
- `g2p_register_service` is the base class; all domain register services extend it.
- `validate_change_log` is an abstract method — domain services supply their own business-rule validation.
- Intake form / ingest approvals write history with `change_request_id = null` and `submission_id` set (diverges from the standard approval path).
- `source_channel_id` on the change log identifies the origin channel (staff portal, partner API, ingestion pipeline).

## Terminology introduced

- **Change request / change log** — interchangeable terms for a proposed registry mutation staged before commit; backed by `g2p_register_change_log`.
- **`g2p_register_change_log`** — central staging table for all proposed registry changes.
- **`g2p_register_verifications`** — table recording individual verification outcomes against a change log.
- **`g2p_register_change_log_documents`** — table linking supporting documents to a change log.
- **`g2p_register_service`** — base service class providing the change management API.
- **`validate_change_log`** — abstract method that domain register services implement for business validation.
- **`G2PRegisterHistoryService`** — service used during approval to write snapshots to domain-specific history tables.
- **`source_channel_id`** — identifier on the change log indicating which channel originated the change (staff portal, partner API, ingestion pipeline).
- **Section / operation** — the unit of registry configuration that controls how many verifications are required before approval.

## Cross-references

- OpenG2P Registry (product)
- Registry staff portal
- Partner API / ingestion pipeline (change origins)
- MinIO (document storage)
- Registry change-management and approval workflow feature page (`../features/change-management-and-approval-workflow.md`)
- Registry version history (intake form / submission_id variant)

## Notes for synthesis

- The schema tables described (columns, types) are enumerated in this source document rather than pointing at a migration file — the entity synthesis pass should characterise these tables by role and relationship rather than reproducing the column lists.
- The distinction between the standard approval path (change_request_id set) and the intake/ingest path (change_request_id null, submission_id set) is a meaningful fork in behaviour that the entity page should call out explicitly.
- "Section" and "operation" appear to be used interchangeably for the registry configuration unit that governs verification requirements — worth confirming against the features page and code.
- The source does not specify the approval status values beyond the three named in the column description (pending, approved, rejected); the entity page should flag whether other states exist.
