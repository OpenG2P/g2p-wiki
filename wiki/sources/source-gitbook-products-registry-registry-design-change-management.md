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
  - auditability
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: ac5ea4f141911bdece0655fb9443ae610874a46347e4c8de7c575adff5582ed9
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/change-management
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/change-management.md`, part of the OpenG2P Registry product design documentation.

## Summary

Every mutation to registry data is staged as a change request (internally a "change log") before it reaches the master register table. No record — new or updated — is written directly; all changes flow through `g2p_register_change_log` and must be approved before being committed. Approvals are transactional: a history-table snapshot is written, the register table is upserted, and the change log status is updated atomically. Verifications (one or more, configurable per section/operation) are a prerequisite to approval. Auto-approval is available per section per source channel, enabling trusted ingestion pipelines to bypass manual review. The base service class `g2p_register_service` exposes the full change management API, and its `validate_change_log` method is abstract so domain-specific subclasses apply their own business validation before approval.

## Key claims

- Every registry modification — create or update — must flow through a change request before being committed to the master register table; direct writes to the register are not supported.
- The `g2p_register_change_log` table is the central staging area; it records the target register, target record (NULL for new records), source channel, change payload (JSONB), approval status, and audit fields (changed_by, approved_by, timestamps).
- Supporting documents for a change request are stored in MinIO and tracked via the `g2p_register_change_log_documents` table, linked by `change_log_id`.
- Verifications are recorded in `g2p_register_verifications`; the required number is configured per section/operation; all required verifications must pass before approval becomes eligible.
- Approval executes three steps in a single database transaction: insert a snapshot into the domain-specific history table (via dynamic SQL), upsert into the domain-specific register table, and update the change log status to `approved`.
- Auto-approval is a per-section, per-source-channel configuration — when enabled, the change request is created and immediately approved without manual intervention.
- `g2p_register_service` is the base service class providing the full change management API; all domain register services extend it.
- `validate_change_log` is an abstract method; each domain service implements its own payload validation logic.
- The `source_channel_id` field identifies the origin of a change request: staff portal, partner API, or ingestion pipeline.

## Terminology introduced

- **Change request / change log** — a staged, pending mutation to registry data; the terms are used interchangeably in this source. Stored in `g2p_register_change_log`.
- **Change log** (`g2p_register_change_log`) — the database table that is the central staging area for all proposed registry changes.
- **Section / operation** — the unit at which verification count and auto-approval are configured; referenced as `operation_id` in change log and verification tables.
- **Change payload** — the JSONB document in a change log entry holding the proposed field values.
- **Auto-approval** — a configuration flag per section per source channel; causes the system to approve a change request immediately on creation without human review.
- **`g2p_register_service`** — base Python service class providing the change management API; extended by all domain register services.
- **`validate_change_log`** — abstract method on `g2p_register_service` that domain subclasses override with business-rule validation of the change payload.

## Cross-references

- OpenG2P Registry (the product this design belongs to)
- Registry master register table (domain-specific register tables mutated on approval)
- Registry history tables (domain-specific; written to on approval via dynamic SQL)
- MinIO (object storage for supporting documents)
- Staff portal, partner API, ingestion pipeline (the three named source channels)
- Change Management and Approval Workflow feature page (linked via content-ref in source)

## Notes for synthesis

- The source enumerates columns for `g2p_register_change_log`, `g2p_register_change_log_documents`, and `g2p_register_verifications` in table form. The entity synthesis pass should characterise the schema relationships and lifecycle states rather than reproduce these columns; point at the migration files for the exact DDL.
- "Dynamic SQL resolved from the register mnemonic" is mentioned for history insert and register upsert but not explained further; this is a non-obvious design detail (the approval step is generic across all domain registers) worth capturing in the entity rationale.
- The source does not explain how the number of required verifications is configured or where that configuration lives — a gap worth tracking.
- The approval status values (`pending`, `approved`, `rejected`) form a state machine that the entity synthesis pass should capture explicitly.
