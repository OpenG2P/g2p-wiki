---
title: Change Management
type: concept
slug: concept-change-management
sources:
  - raw/gitbook/products/registry/registry-design/change-management.md
  - raw/gitbook/products/registry/registry-features/change-management-and-approval-workflow.md
  - raw/gitbook/products/registry/registry-features/audit-ability-and-trace-ability.md
  - raw/gitbook/products/registry/registry-design/audit-trail-for-write-operations.md
  - raw/gitbook/products/registry/registry-design/intake-forms.md
related:
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-core
  - source-gitbook-products-registry-registry-design-change-management
  - source-gitbook-products-registry-registry-features-change-management-and-approval-workflow
  - source-gitbook-products-registry-registry-features-audit-ability-and-trace-ability
  - source-gitbook-products-registry-registry-design-audit-trail-for-write-operations
  - source-gitbook-products-registry-registry-design-intake-forms
  - concept-ingestion-pipeline
  - concept-metadata-driven-extensibility
  - comparison-registry-gen2-platform-architecture
tags:
  - change-management
  - approval-workflow
  - audit-trail
  - registry
  - data-governance
created: 2026-05-02
updated: 2026-05-02
confidence: high
---

## Definition

In the OpenG2P Registry, every mutation to master register data — including record creation — must flow through a change request before being committed to the master table. Change requests are staged in a shadow table (`g2p_register_change_log`) and accumulate approval decisions. A configurable approval workflow gates how many approvals a change requires and which roles may approve. Only after the required approvals are received does the change propagate to the master register table. The audit trail records the initiating user (extracted automatically from the OIDC JWT subject claim), each approver, timestamps, and optional digital signatures. This design ensures that the master table always reflects an approved, traceable state.

## Where it appears

- [[entity-openg2p-registry-gen2-apis]] — the Staff Portal API exposes the `change-requests-core-data` endpoint group (`create_change_request_for_core_data`, `approve_change_request_for_core_data`, `reject_change_request_for_core_data`) and the intake form approval endpoints; all require specific RBAC permissions (`changeRequest:create`, `changeRequest:approve`)
- [[entity-openg2p-registry-gen2-core]] — the entire ingestion pipeline terminates by calling the Changerequest Controller Service; creating a change request is the only write path into the master data store
- [[source-gitbook-products-registry-registry-design-change-management]] — specifies the `g2p_register_change_log` table structure and the approval state machine
- [[source-gitbook-products-registry-registry-features-change-management-and-approval-workflow]] — describes the unified shadow table design and the separation between proposed and approved data
- [[source-gitbook-products-registry-registry-features-audit-ability-and-trace-ability]] — documents the end-to-end traceability model: who initiated, who verified, who approved each change, with timestamps and optional digital signatures
- [[source-gitbook-products-registry-registry-design-audit-trail-for-write-operations]] — specifies the four-layer implementation strategy for automatic JWT user-ID injection into all write operations (middleware → base controller → IAM core → DB trigger)

## Variants and decisions

**Single-step vs. multi-step approval** — Registers can be configured to require one or multiple approval levels. The approval count is a per-register configuration parameter set at metadata-seed time. Single-approval registers are simpler operationally; multi-level approval suits programmes with stricter data governance requirements.

**Intake forms as a pre-change-request lifecycle** — Intake forms have their own distinct lifecycle (save draft → finalize → approve/reject) that is separate from the change request lifecycle. An approved intake form submission eventually generates a change request, but the two processes are decoupled. This is documented as a planned decoupling in [[source-gitbook-products-registry-registry-design-intake-forms]]: sections were previously tightly coupled to tabs; the design introduces a `g2p_register_ui_tab_sections` junction table to make the intake form flow independent.

**Audit trail JWT injection strategy** — Rather than requiring API callers to pass a user identity field, the platform automatically extracts `user_id` from the OIDC JWT `subject` claim and injects it into all write operations. The implementation spans four layers to ensure no write can bypass attribution: HTTP middleware, base controller class, IAM core library, and optionally a database trigger.

**Immutability of the change log** — The change log table is append-only. Rejected or superseded change requests are retained for audit purposes rather than deleted. This preserves the full lineage of all proposed changes, including those never applied.

## Related concepts

- [[concept-ingestion-pipeline]] — all ingested payloads terminate as change requests via the Changerequest Controller Service
- [[concept-metadata-driven-extensibility]] — the `REGISTER` classification in metadata activates the change request workflow for a register type
