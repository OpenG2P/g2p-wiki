---
title: Registry Change Management
type: concept
slug: concept-registry-change-management
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
related:
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-celery
  - source-gitbook-products-registry-registry-design-change-management
  - source-gitbook-products-registry-registry-design-ingestion-pipeline
  - source-gitbook-products-registry-registry-design-audit-trail-for-write-operations
  - source-gitbook-products-registry-registry-design-intake-forms
  - source-gitbook-products-registry-registry-design-score-computation-framework
  - source-gitbook-blogs-dynamic-registry-a-foundation-for-effective-g2p-delivery
  - concept-metadata-driven-registry-configuration
  - concept-functional-id-generation
tags:
  - registry
  - change-management
  - audit
  - workflow
  - concept
created: 2026-05-03
updated: 2026-05-03
confidence: high
---

## Definition

Change management in the OpenG2P Registry Gen 2 is the architectural constraint that every mutation to registry data — whether submitted via the Staff Portal API, the Partner API ingestion pipeline, an intake form, or a bulk import — must flow through a staged change request before being committed to the master register table. Change requests are persisted in the `g2p_register_change_log` table with a status lifecycle (pending → approved or rejected). Approval may be automatic for high-trust, pre-configured data sources or require explicit human action by a registry operator, depending on register-level configuration. This staged model enforces data integrity, enables rollback, and provides a complete audit trail of every mutation to every registrant record. As argued in [[source-gitbook-blogs-dynamic-registry-a-foundation-for-effective-g2p-delivery]], this change-management discipline is one of the defining characteristics separating a modern social registry from a plain database. The design is specified in [[source-gitbook-products-registry-registry-design-change-management]].

## Where it appears

- [[entity-openg2p-registry-gen2-apis]] — the Staff Portal API exposes a `/change-requests-core-data/` controller group with three endpoints: `create_change_request_for_core_data` (requires `changeRequest:create`), `approve_change_request_for_core_data` (requires `changeRequest:approve`), and `reject_change_request_for_core_data` (requires `changeRequest:approve`). Document upload endpoints (`/documents/`) reference change requests as the attachment anchor. The permissions model enforces a four-eyes principle when `create` and `approve` are assigned to different roles.
- [[entity-openg2p-registry-gen2-core]] — Stage 2 of the ingestion pipeline terminates by calling the Changerequest Controller Service; partner data enters the registry as a staged change request, never as a direct write to the register table. This is confirmed in [[source-gitbook-products-registry-registry-design-ingestion-pipeline]].
- [[entity-openg2p-registry-gen2-celery]] — the Celery worker layer executes the background ingestion stages (classify → enrich → template transform) that culminate in Changerequest Controller invocation; the Beat scheduler drives the pipeline through its status polling.
- [[source-gitbook-products-registry-registry-design-change-management]] — primary design document specifying the `g2p_register_change_log` table structure, status lifecycle, and approval-workflow configuration options.
- [[source-gitbook-products-registry-registry-design-audit-trail-for-write-operations]] — extends change management with a four-layer JWT user_id extraction strategy (middleware → controller → service → ORM) that automatically captures the OIDC `sub` claim on every write operation, enabling per-change attribution to a specific authenticated user.
- [[source-gitbook-products-registry-registry-design-intake-forms]] — intake forms add a pre-review lifecycle stage before a change request is created: data is captured, finalised, and then approved by a reviewer; only at approval is a change request generated. This separates data-collection quality control from change-request approval.
- [[source-gitbook-products-registry-registry-design-score-computation-framework]] — score computation (e.g., PMT Score, FSF Score) is triggered asynchronously by approved change requests; an approved mutation to a record's fields kicks off a background scoring job for that record.

## Variants and decisions

**Auto-approve vs. manual approval:** Registers can be configured for automatic approval — for trusted, high-volume sources such as the ingestion pipeline from a verified partner — or manual approval requiring a second reviewer for staff-initiated corrections to sensitive fields. Auto-approval maximises ingest throughput; manual approval provides oversight and a separation-of-duties control.

**Intake form lifecycle vs. direct change request:** For new beneficiary onboarding, intake forms add a pre-review stage: data is captured in a survey-style form and finalised before a change request is created, and the change request is only generated on intake-form approval. For existing record corrections, staff create a change request directly. Intake forms improve data quality by catching errors early at the cost of additional process steps.

**Approval delegation:** The `approve_change_request_for_core_data` endpoint requires `changeRequest:approve` separately from `changeRequest:create`. This allows a strict four-eyes configuration (creator cannot be approver) or a single-operator configuration (one role holds both permissions), depending on programme governance requirements.

**Audit trail depth:** The audit trail design captures the JWT `sub` (OIDC subject) on every write. The four-layer extraction strategy described in [[source-gitbook-products-registry-registry-design-audit-trail-for-write-operations]] extends the existing `openg2p-fastapi-auth` and `iam_core` libraries without requiring handler-level changes in each controller.

## Related concepts

- [[concept-metadata-driven-registry-configuration]]
- [[concept-functional-id-generation]]
