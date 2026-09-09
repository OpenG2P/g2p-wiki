---
title: 'OpenG2P Registry: Core Concepts'
type: source
slug: source-gitbook-products-registry-registry-concepts
sources:
  - gitbook/products/registry/registry/concepts.md
related: []
tags:
  - registry
  - core-concepts
  - data-model
  - identifiers
  - change-management
  - metadata
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 52bb07c768aa78079d3614cbe246a7bae9e66679522bdff8df9079d0ceee5a55
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/concepts'
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/concepts.md`, part of the OpenG2P Registry product section.

## Summary

This page defines the foundational conceptual vocabulary for the OpenG2P Registry platform. A Registry is a deployed instance that hosts Registers (formally governed datasets with functional identifiers), Tables (supporting datasets without their own functional IDs), and Programme Registers (application-collection datasets for benefit programmes). Every record carries a stable UUID (`internal_record_id`) and a domain-meaningful `functional_record_id`; an `application_reference` tracks intake-form submissions before a functional ID is assigned. All data modifications pass through a three-stage change request workflow (Proposed → Verified → Approved), and the platform is configured primarily through metadata tables rather than code changes, making it domain-agnostic at the configuration level.

## Key claims

- A Registry is a single deployed instance that can host multiple Registers, Tables, and Programme Registers sharing common infrastructure for change management, version history, encryption, and interoperability.
- A Register assigns a **functional identifier** (e.g., Farmer ID, Household ID) to every record; a Table does not assign functional IDs and exists only to provide structured supporting data for a parent Register.
- A Programme Register collects applications for a specific benefit programme and commonly serves as the base register for PBMS eligibility evaluation; it has functional IDs but no version history.
- Every record has an `internal_record_id` (UUID, primary key, never changes) and, for Registers and Programme Registers, a `functional_record_id` (domain-meaningful, unique within its Register, format configurable).
- `application_reference` is a human-readable identifier assigned at intake-form submission, before `functional_record_id` is assigned; the two are distinct and non-synonymous.
- `link_internal_record_id` establishes parent-child relationships between records across Registers within the same Registry.
- The change request workflow has three stages: Proposed, Verified (configurable number of verifiers per register and operation type), and Approved; no data enters a Register without completing this process.
- Registers are arranged in a parent-child hierarchy up to three levels deep; a primary Register has `master_register_id = NULL`.
- The platform is metadata-driven: Register definitions, UI schemas, validation rules, approval workflows, and API routes are all stored as runtime metadata, not code.
- Every approved change to a Register record produces a new version in a history table; encryption at rest is configurable at the column level per field.

## Terminology introduced

- **Registry** — a deployed instance of the OpenG2P Registry platform hosting multiple data structures
- **Register** — a formally governed dataset within a Registry that assigns functional identifiers
- **Table** — a supporting dataset within a Registry; no functional IDs, follows parent Register's change management
- **Programme Register** — an application-collection dataset for a benefit programme; has functional IDs but no version history
- **functional\_record\_id** — domain-meaningful identifier assigned to records in Registers and Programme Registers (e.g., Farmer ID)
- **internal\_record\_id** — system-generated UUID; stable primary key for all internal operations
- **application\_reference** — human-readable identifier assigned at intake-form submission, before functional ID assignment; visible in Staff Portal
- **link\_internal\_record\_id** — field that points a child Register record to the `internal_record_id` of its parent Register record
- **primary register** — a Register whose `master_register_id` is NULL, sitting at the top of the hierarchy
- **change request** — the governed unit of any data modification, carrying proposed changes and supporting documents through Proposed → Verified → Approved stages
- **metadata-driven configuration** — platform approach where register definitions, UI schemas, and workflows are stored as runtime metadata rather than embedded in application code

## Cross-references

- Programme and Benefit Management System (PBMS) — referenced as the consumer of Programme Registers for eligibility evaluation
- Staff Portal — the interface where operators track records by Application Reference
- Beneficiary Portal, Agency App, Partner API — listed as change-request source channels alongside the Staff Portal
- Application Reference design documentation (`design/application-reference.md`) — referenced for format configuration details
- Building a Registry developer guide (`developer-zone/building-a-registry/`) — referenced for metadata configuration details

## Notes for synthesis

- The distinction between `application_reference` and `functional_record_id` is explicitly called out as non-synonymous; entity pages covering the Registry data model should preserve this distinction carefully.
- The comparison table (Register vs Table vs Programme Register) is the canonical statement of which features each type carries; the absence of version history in Programme Registers is a notable gap worth highlighting in any entity or concept page.
- The source states hierarchy supports "up to three levels" but describes this as optional — most registries use two levels. This nuance (three-level support vs two-level norm) could become stale if the platform evolves.
- Metadata-driven configuration is positioned as the key architectural principle enabling domain portability; this is a strong rationale claim suitable for an entity page's Rationale section.
- The number of verifications required is described as "configurable per register and operation type" — this configurability detail is worth surfacing in any playbook covering registry setup.
