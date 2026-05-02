---
title: "Change Management"
type: concept
slug: concept-change-management
sources:
  - raw/gitbook/products/registry/registry-design/change-management.md
  - raw/gitbook/products/registry/registry-design/intake-forms.md
  - raw/gitbook/products/registry/registry-design/audit-trail-for-write-operations.md
related:
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-core
  - concept-registry-ingestion-pipeline
  - concept-functional-id-generation
  - source-gitbook-products-registry-registry-design-change-management
  - source-gitbook-products-registry-registry-design-intake-forms
  - source-gitbook-products-registry-registry-design-audit-trail-for-write-operations
tags:
  - registry
  - gen2
  - change-management
  - change-request
  - audit
  - approval
created: 2026-05-02
updated: 2026-05-02
confidence: high
---

## Definition

Change Management is the OpenG2P Registry's governance mechanism that ensures every mutation to registry data is staged as a change request before being committed to the master register table. According to [[source-gitbook-products-registry-registry-design-change-management]], change requests are stored in the `g2p_register_change_log` table and may require explicit approval before application. No data can reach the canonical register record except through this pathway — whether the data originates from staff edits, the ingestion pipeline, or intake form submissions.

## Where it appears

- [[entity-openg2p-registry-gen2-apis]] — the Staff Portal API exposes the full change management HTTP surface: `/change-requests-core-data/create_change_request_for_core_data` (requires `changeRequest:create`), `/change-requests-core-data/approve_change_request_for_core_data` and `/reject_change_request_for_core_data` (both require `changeRequest:approve`). Document upload for change requests is handled via `/documents/upload_documents` (requires `changeRequest:create`) and retrieval via `/documents/get_change_request_documents` (requires `changeRequest:view`). Intake form submissions that feed into change requests are managed via the `/intake-form-data` controller group (save, finalize, delete, approve, reject).
- [[entity-openg2p-registry-gen2-core]] — the terminal action of the ingestion pipeline's Stage 2 is a call to the Changerequest Controller Service; the pipeline does not write directly to register tables.
- [[source-gitbook-products-registry-registry-design-change-management]] — full design covering the change log table, approval states, and the invariant that all writes pass through this layer.
- [[source-gitbook-products-registry-registry-design-intake-forms]] — specifies the intake form lifecycle, which is decoupled from change requests via a separate junction table (`g2p_register_ui_tab_sections`) but ultimately feeds into the change management flow.
- [[source-gitbook-products-registry-registry-design-audit-trail-for-write-operations]] — specifies a four-layer implementation strategy to extract `user_id` from the OIDC `subject` claim of validated JWT tokens and inject it into all write operations, giving change requests a traceable author.

## Variants and decisions

**Approval required vs auto-approve.** Change requests may be configured to require explicit approval (`changeRequest:approve` permission) or to be applied automatically. The approval requirement is configurable per register or operation; the exact configuration surface is not specified in available sources.

**Sources of change requests.** Three intake paths create change requests: (1) staff editing in the Staff Portal UI via the `/change-requests-core-data` endpoints; (2) the ingestion pipeline's Stage 2 worker calling the Changerequest Controller Service after template transformation; (3) intake form submissions approved via `/intake-form-data/approve_intake_form_submission`.

**Intake forms as a separate lifecycle.** [[source-gitbook-products-registry-registry-design-intake-forms]] distinguishes intake form submissions from change requests — they have their own save/finalize/approve/reject lifecycle and are decoupled from change requests at the data-model level via a junction table. A finalized and approved intake form submission produces a change request; it does not bypass change management.

**Audit trail.** [[source-gitbook-products-registry-registry-design-audit-trail-for-write-operations]] mandates that the `user_id` derived from the OIDC JWT is attached to every write, giving change management a traceable author for each request. This is enforced at four layers of the API stack.

**Document attachments.** Change requests may carry attached documents (uploaded via multipart to `/documents/upload_documents`), retrievable via `/documents/get_change_request_documents`. This supports evidence-based approvals in social-protection contexts.

## Related concepts

- [[concept-registry-ingestion-pipeline]] — the ingestion pipeline terminates by calling the Changerequest Controller Service; every partner-submitted record enters change management before it is committed.
- [[concept-functional-id-generation]] — functional IDs are assigned to records after a change request is approved and the record is committed to the master register table.
