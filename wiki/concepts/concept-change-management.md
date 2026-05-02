---
title: Registry Change Management
type: concept
slug: concept-change-management
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
related:
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-core
  - source-gitbook-products-registry-registry-design-change-management
  - source-gitbook-products-registry-registry-features-change-management-and-approval-workflow
  - source-gitbook-products-registry-registry-features-audit-ability-and-trace-ability
  - concept-ingestion-pipeline
  - concept-metadata-driven-extensibility
  - concept-functional-id-generation
  - comparison-registry-gen2-architecture
  - comparison-registry-api-surfaces
tags: [change-management, workflow, audit, registry, core]
created: 2026-05-02
updated: 2026-05-02
confidence: high
---

## Definition

In OpenG2P Registry, every mutation to registry data — including record creation, field updates, and document attachments — must flow through a **change request** (also called a change log entry) before being committed to the master register table. Change requests are staged in the `g2p_register_change_log` table, keeping proposed and approved state separate until the approval workflow completes. A register can be configured to require zero, one, or two approval levels before a change is applied. Once approved, the change is committed and an immutable audit record is created capturing who initiated, verified, and approved it, along with timestamps and optional digital signatures. This design guarantees data integrity, enables compliance audits, and supports dispute resolution without touching master data directly.

## Where it appears

- [[entity-openg2p-registry-gen2-apis]] — exposes the full change request lifecycle under `/change-requests-core-data/`: `create_change_request_for_core_data` (requires `changeRequest:create`), `approve_change_request_for_core_data` and `reject_change_request_for_core_data` (both require `changeRequest:approve`). Documents can be attached to change requests via `POST /documents/upload_documents`.
- [[entity-openg2p-registry-gen2-apis]] — intake form submissions are a variant of the change flow with their own lifecycle (`save_intake_form_submission` → `finalize_intake_form_submission` → `approve_intake_form_submission` / `reject_intake_form_submission`) managed under `/intake-form-data/`.
- [[entity-openg2p-registry-gen2-core]] — the ingestion pipeline's Stage 2 Worker ultimately calls the Changerequest Controller Service to persist transformed partner payloads into the registry, meaning all bulk-ingested data also enters the master register via the change request path.
- [[source-gitbook-products-registry-registry-design-change-management]] — specifies the staged change log design, the `g2p_register_change_log` table, and the approval-level configuration per register.
- [[source-gitbook-products-registry-registry-features-change-management-and-approval-workflow]] — describes the unified shadow table pattern that keeps proposed and approved state separate until approval.
- [[source-gitbook-products-registry-registry-features-audit-ability-and-trace-ability]] — specifies end-to-end traceability: immutable logs, digital signatures, and timestamp recording for every data lifecycle event.

## Variants and decisions

- **Approval levels**: Registers are configured to require zero approvals (auto-commit on submission), one-level approval, or two-level approval. Higher-value or higher-risk registers (e.g., financial beneficiary eligibility) warrant stricter approval thresholds; simpler lookup registers may auto-commit. The tradeoff is governance fidelity vs. operational throughput.
- **Intake forms vs direct change requests**: Intake forms provide a decoupled multi-section collection flow (staff can save a partially complete form and return before finalising). This is preferable for complex onboarding workflows but introduces a separate table and lifecycle that must be tracked alongside the core change log.
- **Ingestion pipeline as a change request source**: Partner-submitted bulk data enters change requests via the Stage 2 Worker calling the Changerequest Controller. This unifies the audit trail across manual and automated data entry at the cost of additional pipeline latency for bulk loads.
- **Document evidence**: Change requests can carry supporting documents (e.g., identity proofs, consent forms) uploaded via the documents endpoint. Implementers must decide which change types require mandatory document evidence vs. which can proceed without attachments.

## Related concepts

- [[concept-ingestion-pipeline]] — partner-ingested data enters the master register via change requests after pipeline Stage 2 processing.
- [[concept-metadata-driven-extensibility]] — approval-level configuration, required document labels, and section edit rules are stored in register metadata tables rather than hard-coded.
- [[concept-functional-id-generation]] — functional IDs are assigned after change requests are approved and committed to master data.
