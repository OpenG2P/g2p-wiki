---
title: Change Management — Registry Design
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
  - data-model
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: ac5ea4f141911bdece0655fb9443ae610874a46347e4c8de7c575adff5582ed9
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/change-management.md`, describing the change request workflow for the OpenG2P Registry.

## Summary

The OpenG2P Registry enforces that every data mutation — creation or update — passes through a change request (change log) before being committed to the master register table. The central staging table `g2p_register_change_log` holds proposed changes with their approval status, origin channel, and initiator identity. Change requests may require one or more verifications (configured per section/operation) before becoming eligible for approval. Approval is an atomic three-step transaction: write a history snapshot, upsert the register record, and update the change log status. Auto-approval can be configured per section per source channel, bypassing manual review for trusted ingestion pipelines. The base service class `g2p_register_service` provides the full change management API, with domain-specific register services extending it and implementing abstract validation logic.

## Key claims

- No record is written to the master register table until its corresponding change request has been approved — this is stated as a core design principle.
- The `g2p_register_change_log` table is the staging area; columns include `change_payload` (JSONB), `source_channel_id`, `approval_status` (pending/approved/rejected), `changed_by`, and `approved_by`.
- Supporting documents for change requests are stored in MinIO and referenced via the `g2p_register_change_log_documents` table.
- Verifications are recorded in `g2p_register_verifications`; each verification records `verified_by`, `verified_at`, `verification_observations`, and `is_ok` (boolean).
- The number of required verifications is configurable per section (operation); all must pass before approval is possible.
- Approval executes three steps atomically: history-table insert, register-table upsert, change log status update — all via dynamic SQL resolved from the register mnemonic.
- Auto-approval is configurable per section per source channel, intended for trusted ingestion channels.
- `g2p_register_service` is the base service class exposing methods: `create_change_log`, `get_change_logs`, `delete_change_log`, `add_change_log_verification`, `get_change_log_verifications`, `approve_change_log`, and `validate_change_log`.
- `validate_change_log` is an abstract method; domain-specific register services must implement it with domain-specific business validation logic.

## Terminology introduced

- **Change log** (`g2p_register_change_log`) — the staging record representing a proposed registry mutation, not yet committed to the master register.
- **change_payload** — JSONB column on the change log holding proposed field values.
- **source_channel_id** — identifier for the origin of a change request (staff portal, partner API, ingestion pipeline).
- **operation_id** — identifier for the section/operation being modified or verified; used to configure required verification counts and auto-approval settings.
- **Verification** (`g2p_register_verifications`) — a review step recorded before a change log can be approved; supports multi-level verification.
- **Auto-approval** — a per-section, per-source-channel configuration that creates and immediately approves a change request without manual intervention.
- **`g2p_register_service`** — base service class providing the change management API; all domain register services extend it.
- **`validate_change_log`** — abstract method in the base service that domain services implement for business-rule validation of change payloads.
- **Register mnemonic** — an identifier used to resolve the correct domain-specific register and history tables via dynamic SQL at approval time.

## Cross-references

- OpenG2P Registry (the module this design belongs to)
- Change Management and Approval Workflow feature page (cross-referenced as `../features/change-management-and-approval-workflow.md`)
- MinIO (external object store for supporting documents)
- `g2p_register_change_log_documents` table
- `g2p_register_verifications` table

## Notes for synthesis

- The document references dynamic SQL resolved from a "register mnemonic" for history inserts and register upserts, but does not define how the mnemonic is configured or what table naming convention it implies — the entity synthesis pass should look for that in related schema or service source files.
- The `internal_record_id` is NULL for new-record operations, which means the same change log table handles both inserts and updates; entity pages should capture this dual-mode behaviour.
- The source cross-references a feature page (`change-management-and-approval-workflow.md`) that likely contains user-facing workflow details not present here; that page should be ingested and reconciled.
