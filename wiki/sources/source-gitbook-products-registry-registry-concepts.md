---
title: Registry Concepts (GitBook)
type: source
slug: source-gitbook-products-registry-registry-concepts
sources:
  - gitbook/products/registry/registry/concepts.md
related: []
tags:
  - registry
  - concepts
  - identifiers
  - change-requests
  - metadata
  - hierarchy
  - version-history
  - encryption
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: b0c0cbed4a7b34fa534051ca9af7d96374f704e96897dccfbdcf273f99d3abd8
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/concepts'
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/concepts.md`, part of the OpenG2P Registry product section.

## Summary

This page defines the foundational data-model concepts of the OpenG2P Registry platform. A Registry is a deployed instance hosting one or more Registers (formally governed datasets with functional IDs), Tables (supporting datasets without functional IDs), Programme Registers (application intake sets for benefit programmes), and Activity Registers (append-only event logs). All mutations to Register and Programme Register data flow through a three-stage change request workflow (Proposed → Verified → Approved), ensuring a full audit trail. The platform is metadata-driven: register definitions, UI schemas, validation rules, and approval workflows are stored as configuration data rather than code, allowing new domains to be stood up without application changes. Records carry a stable internal UUID, an optional domain-meaningful functional ID, and an optional application reference for tracking intake forms before record creation.

## Key claims

- A single Registry instance can host multiple Registers, Tables, and Programme Registers sharing common infrastructure for change management, version history, encryption, and interoperability.
- Registers assign a **functional identifier** (domain-meaningful, e.g. Farmer ID) to every record; Tables do not assign functional IDs.
- Tables exist solely to provide structured supporting information for records in a parent Register.
- Programme Registers serve as the base register for PBMS benefit programmes; eligibility rules are evaluated against Programme Register records.
- Activity Registers are append-only (no change requests, no functional IDs, no version history) and record events such as visits or attendance.
- Every record has an `internal_record_id` (stable UUID, primary key) and optionally a `functional_record_id` (domain-meaningful, assigned post-approval).
- `application_reference` is a human-readable identifier assigned at intake-form submission, before a record exists in a Register; it is not a functional ID.
- `link_internal_record_id` establishes parent-child relationships between records across Registers within the same Registry.
- The change request workflow applies to all channels (Staff Portal, Beneficiary Portal, Agency App, Partner API) uniformly.
- The number of verifications required before approval is configurable per register and operation type.
- Register hierarchy supports up to three levels (e.g. Farmer → Land Holdings → Crops); a Registry may have multiple primary Registers but one is the common pattern.
- Metadata tables drive register definitions, UI rendering, validation, approval workflows, and API route configuration at runtime.
- Every approved change to a Register record creates a new version in a history table, preserving the prior state and referencing the change request.
- Encryption at rest is configurable per column, allowing each registry to define its own data protection policy.

## Terminology introduced

- **Registry** — a deployed instance of the OpenG2P Registry platform hosting multiple data sets; not synonymous with Register.
- **Register** — a formally governed dataset within a Registry that assigns functional identifiers to records and enforces approval workflows.
- **Table** — a supporting dataset within a Registry that lacks functional IDs and follows the governance of its parent Register.
- **Programme Register** — an intake dataset for a benefit programme application window, used as the base register for PBMS eligibility evaluation.
- **Activity Register** — an append-only event log within a Registry (visits, sowing, attendance); no change requests or version history.
- **functional\_record\_id** — domain-meaningful identifier (Farmer ID, Household ID, Application ID) assigned to records in Registers and Programme Registers after approval.
- **internal\_record\_id** — system-generated UUID, stable primary key used for all internal relationships and history tracking.
- **application\_reference** — human-readable identifier assigned at intake-form creation (Staff Portal label); precedes and is distinct from the functional ID.
- **link\_internal\_record\_id** — field on child Register records pointing to the `internal_record_id` of the parent record in a primary Register.
- **primary register** — a Register whose `master_register_id` is NULL; sits at the top of the register hierarchy.
- **change request** — the governed unit of modification for Register and Programme Register data, with Proposed → Verified → Approved stages.
- **metadata-driven configuration** — the design principle by which register structure, UI, validation, and workflow are stored as runtime-readable metadata rather than compiled code.

## Cross-references

- Programme and Benefit Management System (PBMS) — Programme Registers serve as the base register for PBMS benefit programmes; eligibility evaluation is performed there.
- Staff Portal — one of the channels through which change requests are submitted; also surfaces the Application Reference label.
- Beneficiary Portal — another change-request submission channel.
- Agency App — another change-request submission channel.
- Partner API — another change-request submission channel.
- Activity Register feature page (`features/activity-register.md`) — referenced for deeper detail on append-only registers.
- Application Reference design page (`design/application-reference.md`) — referenced for configurable format details.
- Building a Registry developer guide (`developer-zone/building-a-registry/`) — referenced for metadata configuration guidance.

## Notes for synthesis

- The comparison table (Register vs Table vs Programme Register) explicitly states Programme Registers have no version history, while Registers do. This is a meaningful distinction for the entity synthesis pass to capture on the Registry entity page.
- Activity Register is introduced here with minimal detail and delegated to a separate feature page; synthesis should not over-index on this source for Activity Register semantics.
- The source does not explain how `master_register_id` is set or managed — the hierarchy description refers to it but provides no API or migration reference. This is a gap for the entity page.
- "Up to three levels of hierarchy" is stated without citing a technical constraint; it may be a soft convention rather than an enforced limit.
