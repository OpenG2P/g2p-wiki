---
title: Change Management Design
type: source
slug: source-gitbook-products-registry-registry-design-change-management
sources:
  - gitbook/products/registry/registry/design/change-management.md
related: []
tags:
  - registry
  - change-management
  - approval-workflow
  - audit-trail
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: c10d71867bf3ef2fad69e993cb95d52a01166119074bfa2340dc6c88db680090
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/change-management
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/change-management.md`, part of the OpenG2P Registry design section.

## Summary

The OpenG2P Registry enforces that every mutation to registry data flows through a **change request** (internally a change log) before being committed to the master register table. The `g2p_register_change_log` table acts as a staging area, capturing the proposed payload, source channel, and approval status. Before approval, change requests may require one or more verifications (configured per section/operation). Approval executes atomically: it updates the change request status, upserts the approved values into the domain register table, writes a snapshot to the history table, and promotes any supporting documents. The base service class `g2p_register_service` provides the change management API; domain register services extend it and implement the abstract `validate_change_log` method for domain-specific business validation.

## Key claims

- No record is written to the master register table until its corresponding change request has been approved.
- The `g2p_register_change_log` table is the central staging area; it carries `change_payload` as a JSONB document and tracks `approval_status` (pending, approved, rejected).
- Supporting documents are stored in MinIO and referenced via `g2p_register_change_log_documents`.
- Verifications are recorded in `g2p_register_verifications`; the number of required verifications is configurable per section/operation, and all must pass before approval is eligible.
- Approval is a single transaction covering four steps: update change request status, upsert into the domain register table, insert a history snapshot, and promote supporting documents.
- History writes use `ADD`, `UPDATE`, and `DELETE` operations; `NO_CHANGE` rows are skipped on form sections but are copied on list sections to preserve the full section version.
- Intake form approval and ingest writes history with `change_request_id` null and `submission_id` set (distinct from standard change-request approval).
- `g2p_register_service` is the base class for all domain register services; `validate_change_log` is abstract and must be implemented per domain model.
- `approve_change_log` resolves the target register table dynamically from the register mnemonic.

## Terminology introduced

- **Change request / change log** — a staged, pre-approval record of a proposed registry mutation; stored in `g2p_register_change_log`.
- **Change payload** — JSONB document within a change log containing the proposed field values.
- **Source channel** — the origin of a change request: staff portal, partner API, or ingestion pipeline; identified by `source_channel_id`.
- **Verification** — a named review step recorded in `g2p_register_verifications`; multiple verifications can be required per section before approval.
- **Section / operation** — the unit of configuration that controls how many verifications are required and which domain validation logic applies.
- **Register mnemonic** — a short identifier used by `approve_change_log` to resolve the correct domain register and history tables via dynamic SQL.
- **`g2p_register_service`** — base service class providing the change management API that all domain register services extend.
- **`validate_change_log`** — abstract method each domain service implements to apply domain-specific business validations on the change payload before approval.

## Cross-references

- OpenG2P Registry (the product this design belongs to)
- Change Management and Approval Workflow feature page (referenced at the bottom of the source)
- MinIO (object storage for supporting documents)
- `G2PRegisterHistoryService` (history table writer invoked during approval)
- Staff portal, partner API, and ingestion pipeline (the three source channels)
- Intake form / submission flow (uses a parallel history write path with `submission_id` instead of `change_request_id`)

## Notes for synthesis

- The source enumerates all columns of three tables (`g2p_register_change_log`, `g2p_register_change_log_documents`, `g2p_register_verifications`) and all methods of `g2p_register_service` as markdown tables. The entity/concept synthesis pass should characterise these structures rather than mirror them, pointing at the source for column-level detail.
- The distinction between the intake/ingest history write path (`submission_id` set, `change_request_id` null) and the standard approval path is non-obvious and worth surfacing explicitly in an entity or concept page on the Registry.
- The `NO_CHANGE` handling differs between form sections (skipped) and list sections (copied), which is a subtle invariant worth calling out in a concept page on version history.
- The `validate_change_log` abstract method pattern means business validation logic is spread across domain register service subclasses — an entity synthesis pass should note this as a cross-cutting extensibility point.
