---
title: 'OpenG2P Registry: Core Concepts'
type: source
slug: source-gitbook-products-registry-registry-concepts
sources:
  - gitbook/products/registry/registry/concepts.md
related:
  - concept-functional-id-generation
  - entity-farmer-registry
tags:
  - registry
  - concepts
  - change-management
  - identifiers
  - metadata
  - hierarchy
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: d4ef97479ce4266fe7c24caafbffcb1c514b59a580c9d3ef62fdf08b736b9902
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/concepts'
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/concepts.md`, part of the OpenG2P Registry product documentation.

## Summary

This page defines the foundational data model and governance concepts of the OpenG2P Registry platform. A Registry is a deployed platform instance that can host multiple Registers (formally managed datasets with functional IDs), Tables (supporting datasets without functional IDs), and Programme Registers (application-collection datasets for benefit programmes). All data modifications pass through a three-stage change request workflow (Proposed → Verified → Approved) before being applied. The platform is metadata-driven: register definitions, UI schemas, validation rules, and API routes are stored in metadata tables rather than code, enabling new domain registries to be built primarily through configuration. Every record carries a stable internal UUID plus a domain-meaningful functional ID, and registers may be arranged in parent-child hierarchies up to three levels deep.

## Key claims

- A **Registry** is a deployed instance of the OpenG2P Registry platform that hosts multiple Registers, Tables, and Programme Registers sharing common infrastructure for change management, version history, encryption, and interoperability.
- A **Register** is a formally managed dataset that assigns a **functional identifier** (e.g. Farmer ID, Household ID) to every record and enforces a full change-request approval workflow.
- A **Table** is a supporting dataset within a Registry that stores additional attributes for parent Register records but does NOT assign functional identifiers to its own records.
- A **Programme Register** collects and manages applications for a specific benefit programme; it has a functional ID (e.g. Application ID) and a full approval workflow but does NOT maintain version history.
- Every record carries three key identifiers: `internal_record_id` (system UUID, immutable primary key), `functional_record_id` (domain-meaningful, unique within its Register), and `link_internal_record_id` (foreign key pointing to a parent record in another Register).
- All modifications — regardless of channel (Staff Portal, Beneficiary Portal, Agency App, Partner API) — follow the same three-stage change request workflow: Proposed → Verified → Approved.
- The number of verifications required before approval is configurable per register and per operation type.
- On approval, the previous record state is preserved in a history table linked to the change request, enabling point-in-time queries for audit and grievance redressal.
- Registers are arranged in a parent-child hierarchy via `master_register_id` (NULL for primary registers) and `link_internal_record_id` on child records; hierarchies up to three levels are supported (e.g. Farmer → Land Holdings → Crops).
- A Registry can technically have multiple primary Registers (e.g. Household + Individual), though a single primary is the more common pattern.
- The platform is **metadata-driven**: register structure, UI layout (sections, tabs, field schemas), validation rules, approval workflows, and API routes are all defined in metadata tables read at runtime — no code changes are needed to build a registry for a new domain.
- Sensitive data fields support column-level encryption at rest, configurable per field, so each registry can define its own data protection policy.

## Terminology introduced

- **Registry** — a deployed OpenG2P Registry platform instance, the top-level container for all data assets.
- **Register** — a formally governed dataset inside a Registry; assigns functional IDs and enforces full change-request workflows.
- **Table** — a supporting dataset inside a Registry; no functional IDs; inherits change management from its parent Register.
- **Programme Register** — an application-collection dataset for a benefit programme; has functional IDs and approval workflow but no version history.
- **functional\_record\_id** — the domain-meaningful identifier assigned to records in Registers and Programme Registers (e.g. Farmer ID).
- **internal\_record\_id** — the system-generated UUID primary key for every record; stable and never changes.
- **link\_internal\_record\_id** — the foreign-key field on child Register records that points to the parent Register record's `internal_record_id`.
- **master\_register\_id** — field on a Register that is NULL for primary (top-level) registers and set for child registers.
- **Change request** — the governed unit of data modification: Proposed → Verified → Approved, with documentation requirements.
- **Metadata-driven configuration** — the design principle that register definitions, UI schemas, validation rules, and API routes are stored as metadata tables rather than hard-coded.
- **Programme and Benefit Management System (PBMS)** — the OpenG2P system that uses Programme Register records as its base register and evaluates eligibility rules against them.

## Cross-references

- Programme and Benefit Management System (PBMS) — referenced as the downstream consumer of Programme Register records for eligibility evaluation.
- Staff Portal — one of the channels through which change requests are submitted.
- Beneficiary Portal — one of the channels through which change requests are submitted.
- Agency App — one of the channels through which change requests are submitted.
- Partner API — one of the channels through which change requests are submitted.
- Building a Registry (developer documentation) — referenced for detailed guidance on metadata-driven register configuration.
- Farmer Registry — used as a primary illustrative example throughout the concepts page.
- National Social Registry, Household Registry, Vehicle Registry, Disability Registry — cited as additional example registry types the platform can host.

## Notes for synthesis

- The comparison table (Register vs Table vs Programme Register) explicitly states that Programme Registers have no version history, while Registers do. This is a notable asymmetry that entity and concept pages should preserve precisely.
- The page does not define how the functional ID generation rules are configured (it only says they are "configurable") — a gap worth flagging in any entity page on Registers.
- The claim that metadata drives "API routes" as well as UI schemas implies a dynamic routing architecture, but no details are given on how this works technically; the entity synthesis pass should look for corroborating technical sources.
- The three-level hierarchy limit (Farmer → Land → Crops) is stated as an observed ceiling, not a hard-coded constraint — the source says "up to three levels where needed," not that deeper nesting is impossible. Synthesis should not overstate this as a hard limit.
