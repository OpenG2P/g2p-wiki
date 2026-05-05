---
title: Registry Change Management
type: concept
slug: concept-registry-change-management
sources:
  - raw/gitbook/products/registry/registry-design/change-management.md
  - raw/gitbook/products/registry/registry-design/audit-trail-for-write-operations.md
  - raw/gitbook/products/registry/registry-developer-zone/api-documentation/staff-portal-api.md
  - raw/gitbook/products/registry/registry-design/intake-forms.md
related:
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-core
  - source-gitbook-products-registry-registry-design-change-management
  - source-gitbook-products-registry-registry-design-audit-trail-for-write-operations
  - source-gitbook-products-registry-registry-developer-zone-api-documentation-staff-portal-api
  - source-gitbook-products-registry-registry-design-intake-forms
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregistersection
  - concept-registry-ingestion-pipeline
  - concept-functional-id-generation
tags:
  - registry
  - change-management
  - audit
  - workflow
  - write-governance
created: 2026-05-05
updated: 2026-05-05
confidence: high
---

## Definition

Change Management is the OpenG2P Registry's governance mechanism that requires every mutation to registry data to be staged as a change request before it is committed to the master register table. No record is written directly to the register; all modifications — whether submitted by staff through the portal, ingested from a partner system, or entered via an intake form — flow through the change request lifecycle. Change requests are staged in the `g2p_register_change_log` table and may require approval before being applied, providing an auditable record of every data modification with the initiating user's identity captured from the validated OIDC JWT token.

## Where it appears

- [[entity-openg2p-registry-gen2-apis]] — the Staff Portal API exposes the change request HTTP surface: `POST /change-requests-core-data/create_change_request_for_core_data` (requires `changeRequest:create`), `POST /change-requests-core-data/approve_change_request_for_core_data` (requires `changeRequest:approve`), and `POST /change-requests-core-data/reject_change_request_for_core_data` (requires `changeRequest:approve`). Document upload endpoints also gate on `changeRequest:create` and `changeRequest:view` permission scopes.
- [[entity-openg2p-registry-gen2-core]] — the ingestion pipeline's Stage 2 Worker calls the Changerequest Controller Service as its terminal step; all partner-ingested data enters the register via change requests, not direct writes.
- [[source-gitbook-products-registry-registry-design-change-management]] — canonical design document specifying the change request lifecycle, the `g2p_register_change_log` table, approval workflows, and the relationship to section-scoped mutations.
- [[source-gitbook-products-registry-registry-design-audit-trail-for-write-operations]] — specifies the four-layer implementation strategy for extracting `user_id` from the OIDC JWT `subject` claim and injecting it into all write operations, creating a complete audit trail across the change request system.
- [[source-gitbook-products-registry-registry-developer-zone-api-documentation-staff-portal-api]] — documents the HTTP endpoints through which staff create, approve, and reject change requests.

## Variants and decisions

**Approval requirement**
Change requests can be configured to require manual approval before being applied or to be auto-applied. The approval requirement is configurable per register or operation type. Programmes that accept partner-ingested data without review typically auto-apply; those requiring data quality verification gate on human approval via the Staff Portal. The `get_number_of_requests_pending` endpoint (`/registry-config`) supports monitoring approval queues.

**Section-scoped mutations**
The change management system operates at section granularity — a change request targets one section of a register record, not the entire record. This limits blast radius: modifying an individual's income details does not affect their identity or address sections. The `g2p_register_sections` table (documented in [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregistersection]]) defines the available section boundaries.

**Document attachment**
Change requests can carry attached documents uploaded via `POST /documents/upload_documents`. Documents are linked to the change request record rather than directly to the register record, maintaining the staged-write invariant until approval.

**Audit trail**
As specified in [[source-gitbook-products-registry-registry-design-audit-trail-for-write-operations]], `user_id` is extracted from the validated JWT `subject` claim and injected into all write operations across all three API packages. Every change request therefore carries the identity of the initiating user, enabling full audit log reconstruction without additional instrumentation.

**Intake forms vs change requests**
Intake forms (described in [[source-gitbook-products-registry-registry-design-intake-forms]]) run a parallel lifecycle (`save` → `finalize` → `approve`/`reject`) for multi-step data collection. An approved intake form submission eventually produces a change request; the two systems are decoupled to allow progressive data entry before committing a change. The `POST /intake-form-data/approve_intake_form_submission` endpoint (requires `intakeForm:approve`) is the bridge between the two lifecycles.

## Related concepts

- [[concept-registry-ingestion-pipeline]] — partner-ingested data terminates in the change request system as the pipeline's final step; the Changerequest Controller Service is the pipeline's write boundary.
- [[concept-functional-id-generation]] — functional IDs are assigned asynchronously after a change request is approved; the approval event triggers the ID assignment pipeline.
