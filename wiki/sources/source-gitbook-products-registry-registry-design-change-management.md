---
title: 'Registry Design: Change Management'
type: source
slug: source-gitbook-products-registry-registry-design-change-management
sources:
  - gitbook/products/registry/registry/design/change-management.md
related: []
tags:
  - registry
  - change-management
  - audit-trail
  - approval-workflow
  - openg2p
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: ac5ea4f141911bdece0655fb9443ae610874a46347e4c8de7c575adff5582ed9
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/change-management.md`, part of the OpenG2P Registry design documentation.

## Summary

The OpenG2P Registry enforces that every mutation to registry data flows through a change request (change log) before being committed to the master register table. Change requests are staged in the `g2p_register_change_log` table and may require one or more verifications (configured per section/operation) before becoming eligible for approval. On approval, three operations execute atomically: a history snapshot is written, the register table is upserted, and the change log status is updated. Auto-approval can be configured per section per source channel, enabling trusted ingestion pipelines to bypass manual review. All domain register services inherit this mechanism from the `g2p_register_service` base class.

## Key claims

- No record (new or updated) is written to the master register table until its change request has been approved.
- The `g2p_register_change_log` table is the central staging area; key columns include `change_payload` (JSONB), `source_channel_id`, `approval_status`, `approved_by`, and `approved_at`.
- Supporting documents for a change request are stored in MinIO and referenced via the `g2p_register_change_log_documents` table.
- Verifications are recorded in `g2p_register_verifications`; the number of required verifications is configurable per section (operation); all must pass before approval.
- Approval executes three steps in a single transaction: insert into the domain history table, upsert into the domain register table, update the change log status.
- Auto-approval is configurable per section per source channel; when enabled, the change request is created and immediately approved without manual intervention.
- `g2p_register_service` is the base service class providing the change management API; all domain register services extend it.
- `validate_change_log` is an abstract method that each domain register service implements with its own business validation logic.

## Terminology introduced

- **Change request / change log** — the staged representation of a proposed registry mutation, stored in `g2p_register_change_log` before any write to the master register.
- **`g2p_register_change_log`** — the central staging table for all proposed changes.
- **`g2p_register_change_log_documents`** — table linking supporting documents (stored in MinIO) to a change log entry.
- **`g2p_register_verifications`** — table recording per-verifier sign-offs required before a change log can be approved.
- **`g2p_register_service`** — base service class providing the full change management API; extended by all domain register services.
- **`validate_change_log`** — abstract method overridden by domain services to enforce domain-specific business rules on the change payload.
- **Auto-approval** — configuration flag (per section, per source channel) that causes a change request to be created and immediately approved without manual intervention.
- **Operation / section** — the unit of configuration for verification count and auto-approval rules within a register.

## Cross-references

- OpenG2P Registry (the product this design belongs to)
- Registry change-management-and-approval-workflow feature page (cross-referenced via `content-ref` in the source)
- MinIO (external object store used for supporting documents)
- Domain-specific history tables and register tables (resolved dynamically from the register mnemonic at approval time)

## Notes for synthesis

- The source does not specify the exact dynamic SQL resolution mechanism for determining which history and register tables to target at approval time — only that it is resolved from the "register mnemonic."
- The `source_channel_id` column identifies the origin channel (staff portal, partner API, ingestion pipeline) but the source does not enumerate all valid channel types or their identifiers.
- The relationship between "section" and "operation" appears to be used interchangeably in the source (`operation_id` column, "configured per section (operation)") — synthesis should clarify whether these are synonymous or distinct concepts.
- No information is given about rejection flow beyond the `approval_status` field being set to `rejected`; there is no description of what happens to the underlying record or whether a rejection triggers notifications.
