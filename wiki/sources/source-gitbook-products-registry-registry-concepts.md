---
title: 'Source: OpenG2P Registry — Concepts'
type: source
slug: source-gitbook-products-registry-registry-concepts
sources:
  - gitbook/products/registry/registry/concepts.md
related:
  - entity-pbms
  - entity-registry-platform
tags:
  - registry
  - concepts
  - metadata
  - change-requests
  - identifiers
  - hierarchy
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: d4ef97479ce4266fe7c24caafbffcb1c514b59a580c9d3ef62fdf08b736b9902
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/concepts'
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/concepts.md`, part of the OpenG2P Registry product documentation.

## Summary

This page defines the foundational data model of the OpenG2P Registry platform: a deployed Registry instance hosts Registers (formally governed datasets with functional identifiers), Tables (supporting datasets without identifiers), and Programme Registers (application-collection datasets tied to benefit programmes). Every data modification — regardless of origin channel — passes through a three-step change request workflow (Proposed → Verified → Approved). Registers are organised in a parent-child hierarchy of up to three levels, linked via `link_internal_record_id`. The platform is metadata-driven: register definitions, UI schemas, validation rules, and API routes are stored in metadata tables and read at runtime, meaning new registry domains are built by defining metadata rather than writing code. Version history and column-level encryption are built-in platform capabilities.

## Key claims

- A Registry is a deployed platform instance that can host multiple Registers, Tables, and Programme Registers sharing common infrastructure for change management, version history, encryption, and interoperability.
- A Register assigns a domain-meaningful **functional identifier** (e.g. Farmer ID, Household ID) to every record and governs all modifications through a full approval workflow.
- A Table stores supporting attributes for Register records but does not assign functional identifiers and has no independent version history — it follows its parent Register.
- A Programme Register collects applications for a specific benefit programme; it supports functional IDs and approval workflows but does not maintain version history.
- Every record carries three identifier fields: `internal_record_id` (system UUID, primary key, immutable), `functional_record_id` (domain-meaningful, unique within its Register), and `link_internal_record_id` (points to a parent record in another Register).
- All modifications pass through the same change request workflow regardless of the originating channel (Staff Portal, Beneficiary Portal, Agency App, or Partner API).
- The change request workflow has three states: Proposed, Verified (requiring a configurable number of verifications per register and operation type), and Approved (at which point the change is applied and the prior state is written to a history table).
- A primary Register is one whose `master_register_id` is NULL; child Registers reference parent records via `link_internal_record_id`; hierarchy supports up to three levels.
- A Registry instance can technically have multiple primary Registers, though a single primary Register is the more common pattern.
- Register definitions, UI schemas (sections, tabs, field layouts), validation rules, approval workflow configuration, and API routes are all driven by metadata tables read at runtime — new domains require metadata authoring, not code changes.
- Every approved change creates a new version in a history table, preserving the prior state and a reference to the causative change request.
- Sensitive fields support column-level encryption at rest, configurable per field per registry.

## Terminology introduced

- **Registry** — a deployed OpenG2P Registry platform instance; authoritative data platform for one or more related domains.
- **Register** — a formally managed dataset within a Registry that assigns a functional identifier to each record and enforces approval workflows for all modifications.
- **Table** — a supporting dataset within a Registry that stores additional attributes for Register records without assigning functional identifiers.
- **Programme Register** — a dataset that collects and manages applications for a specific benefit programme; supports functional IDs and approval workflows but not version history.
- **functional\_record\_id** — the domain-meaningful identifier (e.g. Farmer ID, Application ID) assigned to records in Registers and Programme Registers.
- **internal\_record\_id** — the system-generated UUID that is the immutable primary key for every registry record.
- **link\_internal\_record\_id** — the field used to establish a parent-child relationship between records across Registers within the same Registry.
- **primary register** — a Register with `master_register_id = NULL`; sits at the top of the Register hierarchy.
- **change request** — the governed unit of data modification; carries proposed changes and supporting documents through Proposed → Verified → Approved states.
- **metadata-driven configuration** — the design principle that register definitions, UI schemas, workflows, and API routes are stored in database metadata tables rather than encoded in application logic.

## Cross-references

- Programme and Benefit Management System (PBMS) — Programme Registers are described as commonly serving as base registers for benefit programmes managed by the PBMS; eligibility rules in PBMS are evaluated against Programme Register records.
- Staff Portal — listed as one of the originating channels for change requests.
- Beneficiary Portal — listed as one of the originating channels for change requests.
- Agency App — listed as one of the originating channels for change requests.
- Partner API — listed as one of the originating channels for change requests.
- Building a Registry (developer zone) — referenced for detailed guidance on metadata configuration.

## Notes for synthesis

- The comparison table states Programme Registers have no version history, while Registers do. This asymmetry is stated explicitly and should be preserved in entity pages covering registry data types.
- The claim that hierarchy supports "up to three levels" is presented as a platform characteristic, not a hard technical limit — synthesis should treat this as a documented design boundary, not an absolute constraint.
- The `master_register_id` field is mentioned as the mechanism for identifying primary registers (NULL = primary) but is not otherwise described; the schema detail belongs in migration files, not this summary.
- The number-of-verifications-required being "configurable per register and operation type" is a non-obvious operational detail worth surfacing in any entity page covering the change request workflow.
