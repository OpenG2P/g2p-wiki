---
title: "OpenG2P Registry: Core Concepts"
type: source
slug: source-gitbook-concepts
sources: [gitbook/products/registry/registry/concepts.md]
related: []
tags: [registry, concepts, data-model, change-management, metadata]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook documentation page at `gitbook/products/registry/registry/concepts.md`, part of the OpenG2P Registry product documentation under the "Registry" section.

## Summary

This page defines the foundational data model and operational concepts of the OpenG2P Registry platform. A Registry is a deployed instance hosting multiple Registers, Tables, and Programme Registers on shared infrastructure. Registers are formally governed datasets that assign functional identifiers to records; Tables are supporting datasets that do not. Programme Registers collect applications for benefit programmes and integrate with the Programme and Benefit Management System (PBMS). All data modifications flow through a three-stage change request workflow (Proposed → Verified → Approved), and the platform is configured through metadata tables rather than code, enabling new domain registries to be stood up without application changes.

## Key claims

- A Registry is a single deployed instance that can host multiple Registers, Tables, and Programme Registers sharing common infrastructure for change management, version history, encryption, and interoperability.
- A Register assigns a domain-meaningful **functional identifier** (e.g., Farmer ID, Household ID) to every record and enforces full approval workflows and version history.
- A Table stores supporting attributes for a Register's records but does not assign functional identifiers and has no independent version history — it follows its parent register.
- A Programme Register collects applications for a specific benefit programme, supports deduplication and approval workflows, but does not maintain version history.
- Every record carries an `internal_record_id` (UUID, system-generated, never changes) and, for Registers and Programme Registers, a `functional_record_id` (domain-meaningful, configurable generation rules).
- `link_internal_record_id` establishes parent-child relationships between records across different Registers within the same Registry.
- All data modifications — regardless of source channel (Staff Portal, Beneficiary Portal, Agency App, Partner API) — pass through the same three-stage change request workflow: Proposed → Verified → Approved.
- The number of verifications required before approval is configurable per register and per operation type.
- Registers are organised in a parent-child hierarchy via `master_register_id` (NULL for primary registers); up to three levels of hierarchy are supported (e.g., Farmer → Land Holdings → Crops).
- The platform is metadata-driven: register definitions, UI schemas, validation rules, approval workflows, and API routes are all stored as metadata read at runtime — not hard-coded.
- Every approved change to a Register record creates a new version in a history table, preserving the prior state and a reference to the causative change request.
- Sensitive fields can be encrypted at the column level, configurable per field.

## Terminology introduced

- **Registry** — a deployed instance of the OpenG2P Registry platform, authoritative for a specific domain.
- **Register** — a formally governed dataset within a Registry that assigns functional identifiers to records and enforces change management workflows.
- **Table** — a supporting dataset within a Registry that stores additional attributes for Register records without assigning functional identifiers.
- **Programme Register** — a Register variant for collecting benefit programme applications; integrates with PBMS for eligibility evaluation.
- **internal_record_id** — system-generated UUID, the stable primary key for every record.
- **functional_record_id** — domain-meaningful identifier assigned to records in Registers and Programme Registers.
- **link_internal_record_id** — field on a child Register record that references the `internal_record_id` of its parent record in another Register.
- **Change request** — the governed unit of data modification, passing through Proposed, Verified, and Approved stages.
- **Primary register** — a Register whose `master_register_id` is NULL; sits at the top of the Register hierarchy.
- **Metadata-driven configuration** — the design principle whereby register structure, UI, validation, and routing are defined in metadata tables rather than application code.
- **PBMS** — Programme and Benefit Management System; the external system that consumes Programme Register data for eligibility evaluation.

## Cross-references

- Programme and Benefit Management System (PBMS) — consumes Programme Register records for eligibility rule evaluation.
- Staff Portal, Beneficiary Portal, Agency App, Partner API — the four source channels through which change requests enter the Registry.
- Building a Registry (developer zone) — referenced for detailed metadata configuration guidance.

## Notes for synthesis

- The comparison table (Register vs Table vs Programme Register) is authoritative for the key distinctions and should be reproduced or cited in any entity page for the Registry platform.
- The source does not specify the maximum configurable number of verifier stages or how approval delegation works — gaps for any entity page covering the change request workflow.
- "Up to three levels of hierarchy" is stated as the practical limit but the source does not clarify whether this is a hard technical constraint or an observed pattern.
- The source mentions encryption is "configurable per field" but gives no detail on key management — synthesis should flag this as a gap.
- The slug `source-gitbook-concepts` is intentionally scoped to Registry concepts; if similar concept pages exist for other products, naming collisions should be checked.
