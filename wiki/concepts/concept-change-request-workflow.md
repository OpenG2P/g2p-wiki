---
title: "Change Request Workflow"
type: concept
slug: concept-change-request-workflow
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
related:
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
  - comparison-registry-gen2-architecture
  - concept-partner-ingestion-pipeline
  - source-gitbook-products-registry-registry-design-change-management
  - source-gitbook-products-registry-registry-design-intake-forms
  - source-gitbook-products-registry-registry-design-data-model
  - source-gitbook-products-registry-registry-design-audit-trail-for-write-operations
tags:
  - registry
  - change-request
  - governance
  - audit
  - gen2
  - workflow
created: 2026-05-05
updated: 2026-05-05
confidence: medium
---

## Definition

The Change Request Workflow is the mandatory governance layer for all mutations to registry master data in OpenG2P Registry Gen2. Every write operation — whether submitted by a staff user through the portal, dispatched by the partner ingestion pipeline, submitted via an intake form, or initiated by a beneficiary — must produce a Change Request record before any change is committed to the authoritative register table. Change Requests are staged (in `g2p_register_change_log`), may require one or more approvals, and only update the master record on explicit approval. This provides a uniform audit trail, a reversible staging mechanism, and a consistent approval surface for every data mutation regardless of its source. The design is documented in [[source-gitbook-products-registry-registry-design-change-management]].

## Where it appears

- [[entity-openg2p-registry-gen2-apis]] — the `change-requests-core-data` and `register-change-request` controller groups implement the HTTP API for change request operations. Two explicit state machines are visible in the staff portal API: **intake form submissions** (`DRAFT` → `FINAL` → `APPROVED` / `REJECTED`, controlled by `intake-form-data` controller group) and **change requests** (`Created` → `Approved` / `Rejected`, both requiring `changeRequest:approve` permission). The `created_by` field on intake form submissions is populated from the authenticated user's JWT token at save time, not passed by the client — making authorship in the audit log authoritative and unspoofable.
- [[entity-openg2p-registry-gen2-core]] — stage-2 of the partner ingestion pipeline dispatches transformed payloads to the Changerequest Controller Service. This means all data ingested via the partner API also flows through the change request mechanism before reaching the master register — the write gate is universal.
- [[source-gitbook-products-registry-registry-design-intake-forms]] — specifies the intake form lifecycle, which provides a richer staff data-entry path (draft saving, finalization, approval) that ultimately feeds into the change request system.
- [[source-gitbook-products-registry-registry-design-audit-trail-for-write-operations]] — specifies the four-layer implementation for extracting `user_id` from validated JWT tokens and injecting it into all write operations, extending the audit trail to cover the full user identity chain.
- [[source-gitbook-products-registry-registry-design-data-model]] — describes the base data model that change requests operate against.

## Variants and decisions

**Auto-approve vs. human review.** Change requests from trusted sources (e.g., verified partner systems with high-confidence payloads) can be configured for auto-approval. Those from less-trusted sources require a staff user with `changeRequest:approve` permission to explicitly resolve. The approve and reject actions share the same permission string — the distinction is only which endpoint is called, not which role is required.

**Intake form path vs. direct change request path.** Staff users can submit data via intake forms (richer lifecycle: draft → final → approved/rejected) or via direct change requests (the programmatic path used by ingestion and automated flows). Intake forms are the primary staff data-entry path; direct change requests are for automation. Both eventually produce a committed record change or a rejection.

**Change request as universal write gate.** By routing all writes through change requests — regardless of source — the registry gains a uniform audit log and a consistent approval surface. The trade-off is that there is no fast path for high-confidence bulk writes; all data, even from trusted systems, enters the same staging and approval queue. This is a deliberate governance decision, not an accidental bottleneck.

**`created_by` from JWT, not client.** The server populates authorship from the validated token rather than accepting it as a client-supplied parameter. This is a security design choice: clients cannot spoof the author of a change, and the audit trail is as trustworthy as the token validation chain.

## Related concepts

- [[concept-partner-ingestion-pipeline]] — the pipeline's stage-2 output is dispatched to the Changerequest Controller Service; the pipeline is the automated writer into the change request system.
