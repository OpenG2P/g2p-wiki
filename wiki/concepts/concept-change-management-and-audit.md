---
title: Change Management and Audit Trail
type: concept
slug: concept-change-management-and-audit
sources:
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
related:
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-deployment
  - comparison-registry-gen2-architecture
  - concept-metadata-driven-extensibility
  - concept-ingestion-pipeline
  - concept-functional-id-generation
  - source-gitbook-products-registry-registry-design-change-management
  - source-gitbook-products-registry-registry-features-change-management-and-approval-workf
  - source-gitbook-products-registry-registry-design-audit-trail-for-write-operations
  - source-gitbook-products-registry-registry-features-audit-ability-and-trace-ability
  - source-gitbook-products-registry-registry-design-data-model
  - source-gitbook-products-registry-registry-features-observability-and-operational-contro
  - source-gitbook-products-registry-registry-features-registry-intake
  - source-gitbook-products-registry-registry-design-intake-forms
tags: [registry, change-management, audit, workflow, approval, data-integrity]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Definition

Change management in the OpenG2P Registry is the principle that every data mutation — record creation, update, or deletion — must pass through a staged change-request workflow before being written to the master register table. A proposed change is first written to the `g2p_register_change_log` staging table alongside supporting documents; from there it passes through domain validation and, depending on configuration, one or more approval steps before being committed. The authenticated user's identity is automatically captured from the JWT access token at the middleware layer and injected into every write operation, providing an immutable per-operation audit trail without requiring callers to pass identity explicitly. This design is described in [[source-gitbook-products-registry-registry-design-change-management]] and [[source-gitbook-products-registry-registry-features-change-management-and-approval-workf]], with the JWT capture mechanism specified in [[source-gitbook-products-registry-registry-design-audit-trail-for-write-operations]].

## Where it appears

- [[entity-openg2p-registry-gen2-apis]] — the Staff Portal API exposes the complete change-request surface: `POST /change-requests-core-data/create_change_request_for_core_data` (permission `changeRequest:create`), `POST .../approve_change_request_for_core_data` and `POST .../reject_change_request_for_core_data` (both require `changeRequest:approve`). Document management endpoints (`/documents/upload_documents`, `get_section_documents`, `get_change_request_documents`) are tied to change requests. The `POST /registry-config/get_number_of_requests_pending` endpoint surfaces the approval backlog count for the operator dashboard.
- [[entity-openg2p-registry-gen2-deployment]] — the Audit Manager integration (`global.auditEnabled`, `global.auditManagerUrl`) is a chart-level opt-in available from Staff Portal API v1.1.x. When enabled, audit events are routed to a dedicated external audit microservice rather than retained only in the registry's PostgreSQL instance.
- [[source-gitbook-products-registry-registry-features-audit-ability-and-trace-ability]] — states that the Base Registry records who initiated, verified, and approved each change request, with immutable timestamps and digital signatures at every workflow step, enabling full chain-of-custody reconstruction.
- [[source-gitbook-products-registry-registry-features-observability-and-operational-contro]] — the pending change-request backlog is a key operational metric surfaced through the observability dashboard alongside event ingestion backlogs and deduplication risk scores.
- [[source-gitbook-products-registry-registry-design-intake-forms]] — intake form submissions converge on the same `g2p_register_change_log` staging table after approval, ensuring the intake path does not bypass the change-management workflow.

## Variants and decisions

**Approval depth**
The change-request workflow can be configured as single-approver or multi-stage. The platform enforces that no mutation bypasses `g2p_register_change_log`, but the number of approval steps is configurable per register. Shallow approval trades quality gates for throughput; deep multi-stage approval adds domain validation at the cost of latency.

**Intake form vs direct change-request**
Records can enter the registry either through an ODK/intake-form submission path (see [[source-gitbook-products-registry-registry-features-registry-intake]]) or through a direct change-request via the Staff Portal API. Both paths converge on `g2p_register_change_log` before approval. The intake-form path adds a pre-submission deduplication check described in [[source-gitbook-products-registry-registry-design-intake-forms]].

**Audit Manager integration (opt-in)**
Without the Audit Manager, the audit log lives entirely in `g2p_register_change_log` within the registry's PostgreSQL. With it enabled, audit events are published externally, enabling cross-system audit aggregation and independent retention policies. This adds an external deployment dependency.

**Partner-ingested data**
Data arriving via the [[concept-ingestion-pipeline]] also creates change requests (Stage 2 calls the Changerequest Controller Service). Partner-originated mutations are therefore fully subject to the same audit trail as staff-originated mutations.

## Related concepts

- [[concept-metadata-driven-extensibility]] — per-register approval depth is configurable metadata; no code change is required to add or adjust approval stages for a new domain register
- [[concept-ingestion-pipeline]] — Stage 2 of the pipeline produces change requests; from that point the standard change-management workflow applies to partner-ingested data
- [[concept-functional-id-generation]] — functional IDs are assigned after a change request is approved and the record committed to the master table, not at staging time
