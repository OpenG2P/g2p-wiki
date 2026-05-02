---
title: "Change Management"
type: concept
slug: concept-change-management
sources:
  - raw/gitbook/products/registry/registry/design/change-management.md
  - raw/gitbook/products/registry/registry/design/audit-trail-for-write-operations.md
  - raw/gitbook/products/registry/registry/features/change-management-and-approval-workflow.md
  - raw/gitbook/products/registry/registry/features/audit-ability-and-trace-ability.md
related:
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
  - source-gitbook-products-registry-registry-design-change-management
  - source-gitbook-products-registry-registry-design-audit-trail-for-write-operations
  - source-gitbook-products-registry-registry-design-intake-forms
  - source-gitbook-blogs-dynamic-registry-a-foundation-for-effective-g2p-delivery
  - concept-ingestion-pipeline
  - concept-registry-vs-register
  - concept-functional-id-generation
tags:
  - registry
  - gen2
  - change-management
  - governance
  - audit
created: 2026-05-02
updated: 2026-05-02
confidence: high
---

## Definition

In the OpenG2P Registry, change management is the governance mechanism that requires every mutation to registry data — whether submitted by staff, ingested from a partner system, or entered via an intake form — to flow through a staged **change request** before being committed to the master register record. Change requests are queued in the `g2p_register_change_log` table and may require an explicit approval step before the underlying record is updated. This design ensures an auditable, reversible trail for all data modifications, supports multi-step approval workflows, and separates the moment of submission from the moment of commitment. The blog post [[source-gitbook-blogs-dynamic-registry-a-foundation-for-effective-g2p-delivery]] identifies change management as one of the defining characteristics that distinguishes a social registry from a plain database.

## Where it appears

- [[entity-openg2p-registry-gen2-core]] — Stage 2 of the ingestion pipeline calls the Changerequest Controller Service to write the final transformed payload as a change request; the pipeline never writes directly to the master record.
- [[entity-openg2p-registry-gen2-apis]] — the Staff Portal API exposes change-request lifecycle endpoints: `create_change_request_for_core_data` (requires `changeRequest:create`), `approve_change_request_for_core_data` (requires `changeRequest:approve`), and `reject_change_request_for_core_data` (requires `changeRequest:approve`). Document upload and retrieval are change-request-scoped as well.
- [[source-gitbook-products-registry-registry-design-change-management]] — primary design document specifying the change-request lifecycle, staging table, and approval flow.
- [[source-gitbook-products-registry-registry-design-audit-trail-for-write-operations]] — specifies how the user identity (`user_id` from the OIDC JWT `subject` claim) is automatically injected into every write operation, creating an auditable record of who made each change.
- [[source-gitbook-products-registry-registry-design-intake-forms]] — intake forms follow a separate lifecycle (save → finalise → approve/reject) that is decoupled from the core data change-request flow.

## Variants and decisions

**Approval-required vs auto-approve:** Change requests may require an approval step (reviewed by a staff user with `changeRequest:approve` permission) before the master record is updated. The approval requirement is likely configurable per Register, though the specific configuration mechanism is not fully documented in available sources.

**Intake forms vs core data changes:** The registry distinguishes two change-request sub-types:
- *Core data change requests* — direct amendments to register record fields, flowing through `g2p_register_change_log`.
- *Intake form submissions* — standalone lifecycle: `save_intake_form_submission` → `finalize_intake_form_submission` → `approve_intake_form_submission` / `reject_intake_form_submission`. These decouple the intake data-collection step from the formal change-request approval workflow. See [[source-gitbook-products-registry-registry-design-intake-forms]].

**Audit trail:** Every write operation automatically captures the `user_id` from the validated OIDC JWT's `subject` claim via a four-layer injection strategy documented in [[source-gitbook-products-registry-registry-design-audit-trail-for-write-operations]]. This extends the existing authentication infrastructure without requiring callers to pass user identity explicitly.

**Ingestion path:** Partner-submitted data from the [[concept-ingestion-pipeline]] arrives in the registry exclusively as change requests — the pipeline's Stage 2 worker calls the Changerequest Controller rather than writing to the master table directly. This means all partner data passes through the same approval and audit machinery as staff-entered data.

## Related concepts

- [[concept-ingestion-pipeline]] — all ingested partner data terminates as a change request submitted to the Changerequest Controller Service.
- [[concept-registry-vs-register]] — change requests are scoped to a specific Register; the `g2p_register_change_log` table carries a register reference.
- [[concept-functional-id-generation]] — functional IDs may be assigned to a record asynchronously after its creating change request is approved and committed.
