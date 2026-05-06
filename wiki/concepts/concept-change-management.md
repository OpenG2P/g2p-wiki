---
title: Registry Change Management
type: concept
slug: concept-change-management
sources:
  - >-
    raw/repos/openg2p-registry-gen2-apis/src/openg2p_registry_staff_portal_api/controllers/g2p_change_request_core_controller.py
  - >-
    raw/repos/openg2p-registry-gen2-apis/src/openg2p_registry_staff_portal_api/controllers/g2p_intake_form_data_controller.py
  - source-gitbook-products-registry-registry-design-change-management
  - source-gitbook-products-registry-registry-design-intake-forms
related:
  - concept-ingestion-pipeline
  - concept-registry-data-model
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-core
tags:
  - change-management
  - change-request
  - intake-form
  - lifecycle
  - audit
  - registry
created: 2026-05-06T00:00:00.000Z
updated: 2026-05-06T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/src/openg2p_registry_staff_portal_api/controllers/g2p_change_request_core_controller.py
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/src/openg2p_registry_staff_portal_api/controllers/g2p_intake_form_data_controller.py
  - null
  - null
---
## Definition

In OpenG2P Registry Gen2, every mutation to a registrant's record is staged as a **change request** (also called a change log) before being committed to the master register table. No direct writes to master data are permitted outside this staging model. The `g2p_register_change_log` table is the central staging area: it holds the proposed payload, the source channel (staff portal, partner API, intake form, beneficiary portal), the initiating user, and a workflow status. Approvers can accept or reject the staged change before it is materialised. This model provides a complete audit trail for every mutation and enables four-eyes review for sensitive changes. A parallel, distinct lifecycle exists for **intake forms** — structured data-collection submissions with their own DRAFT → FINAL → APPROVED/REJECTED lifecycle that is separate from (but feeds into) the change request system.

## Where it appears

- [[entity-openg2p-registry-gen2-apis]] — two controller groups in the Staff Portal API handle the two lifecycles:
  - `change-requests-core-data`: `create` (requires `changeRequest:create`) → `approve` or `reject` (both require `changeRequest:approve`)
  - `intake-form-data`: `save` (DRAFT) → `finalize` (FINAL, locked) → `approve` or `reject` (require `intakeForm:approve`); delete allowed while DRAFT
- [[source-gitbook-products-registry-registry-design-change-management]] — specifies `g2p_register_change_log` as the central staging table; describes source channel tracking and initiator capture
- [[source-gitbook-products-registry-registry-design-intake-forms]] — specifies the new junction table (`g2p_register_ui_tab_sections`) and the standalone intake form lifecycle independent from change requests

## Variants and decisions

- **Two lifecycles, not one** — intake forms are not change requests. An intake form gathers structured input through a form UI; a change request is the resulting mutation payload. A finalized, approved intake form generates a change request, but the two objects are distinct with separate permissions.
- **Same permission string for approve/reject** — in the change-request controller, `changeRequest:approve` gates both the approve and reject endpoints. The same role can do both; the distinction is which endpoint is called. This is intentional — the same reviewer can take either action.
- **Source channel tracking** — the change log records how a mutation arrived (staff portal, partner ingest, beneficiary self-service). This allows auditors to distinguish operator edits from bulk partner data pushes.
- **No direct write path** — the ingestion pipeline ([[concept-ingestion-pipeline]]) also terminates at the Changerequest Controller; partner-submitted data enters the same staging model as staff-entered data.

## Related concepts

- [[concept-ingestion-pipeline]] — partner data ingestion terminates at the change-request staging model
- [[concept-registry-data-model]] — `g2p_register_change_log` and intake form tables are part of the Registry data model
- [[concept-openg2p-security]] — change management as an audit mechanism; JWT-extracted `user_id` on every change record
