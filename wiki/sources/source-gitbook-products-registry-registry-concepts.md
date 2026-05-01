---
title: Registry Concepts (OpenG2P Registry Platform)
type: source
slug: source-gitbook-products-registry-registry-concepts
sources:
  - gitbook/products/registry/registry/concepts.md
related: []
tags:
  - registry
  - concepts
  - social-registry
  - data-model
  - change-management
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: d4ef97479ce4266fe7c24caafbffcb1c514b59a580c9d3ef62fdf08b736b9902
---
## Origin

This page is drawn from the OpenG2P GitBook documentation at `gitbook/products/registry/registry/concepts.md`, which is the canonical concepts reference for the OpenG2P Registry platform.

## Summary

The OpenG2P Registry is a metadata-driven platform that hosts Registers, Tables, and Programme Registers within a single deployed instance. A Register is a formally governed dataset that assigns a domain-meaningful functional identifier (e.g., Farmer ID) to every record, while a Table is a supporting dataset that holds additional attributes without assigning its own functional identifier. Programme Registers collect applications for benefit programmes and serve as base registers for the Programme and Benefit Management System (PBMS). All data modifications regardless of channel pass through a three-stage change request workflow (proposed → verified → approved), ensuring a full chain of accountability. Registers are organised in a parent-child hierarchy via `link_internal_record_id`, and the platform is configured through metadata tables rather than code, allowing new registry domains to be stood up without application code changes.

## Key claims

- A single Registry instance can host multiple Registers, Tables, and Programme Registers sharing common infrastructure for change management, version history, encryption, and interoperability.
- Every record carries an `internal_record_id` (system-generated UUID, immutable primary key), a `functional_record_id` (domain-meaningful, assigned only to Register and Programme Register records), and optionally a `link_internal_record_id` (foreign key to a parent register's `internal_record_id`).
- Tables do not assign functional identifiers; they exist solely to store structured supporting information linked to a parent Register record.
- Programme Registers commonly serve as the base register for programmes managed by PBMS; eligibility rules defined in programme configuration are evaluated against Programme Register records.
- All modifications to registry data — regardless of whether they originate from the Staff Portal, Beneficiary Portal, Agency App, or Partner API — follow the same change request workflow.
- The change request workflow has three mandatory stages: Proposed, Verified, and Approved; the number of required verifications is configurable per register and operation type.
- Every approved change creates a new version in a history table, preserving the previous record state and a reference to the causative change request.
- Register hierarchy supports up to three levels (e.g., Farmer → Land Holdings → Crops); a primary register has `master_register_id = NULL`.
- A Registry can have multiple primary Registers (e.g., Household Register and Individual Register at the same level), though a single primary Register is the more common pattern.
- Register definitions, sections, tabs, UI schemas, validation rules, approval workflows, and API routes are all stored as metadata read at runtime — not hard-coded.
- Sensitive fields can be encrypted at the column level; encryption is configurable per field.

## Terminology introduced

- **Registry** — A deployed instance of the OpenG2P Registry platform hosting one or more Registers, Tables, and Programme Registers for a specific domain.
- **Register** — A formally governed dataset within a Registry that assigns a functional identifier to every record and is subject to a full approval workflow and version history.
- **Table** — A supporting dataset within a Registry that stores additional attributes for Register records without assigning its own functional identifiers.
- **Programme Register** — A Register-like structure used to collect and manage programme applications; serves as the base register for PBMS benefit programmes.
- **internal_record_id** — System-generated UUID; the immutable primary key for every registry record.
- **functional_record_id** — Domain-meaningful identifier assigned to records in Registers and Programme Registers (e.g., Farmer ID, Household ID, Application ID).
- **link_internal_record_id** — Field on a child-register record that references the `internal_record_id` of its parent record in a different Register.
- **Change request** — The governed unit of modification: a proposed change plus supporting documents that must be verified and approved before data is updated.
- **master_register_id** — A NULL value on this field marks a Register as a primary (top-level) register in the hierarchy.
- **Metadata-driven configuration** — The design principle that register definitions, UI schemas, validation rules, and API routes are stored in metadata tables rather than code.

## Cross-references

- Programme and Benefit Management System (PBMS) — referenced as the consumer of Programme Register data for eligibility evaluation.
- Staff Portal — one of the channels through which change requests can be submitted.
- Beneficiary Portal — one of the channels through which change requests can be submitted.
- Agency App — one of the channels through which change requests can be submitted.
- Partner API — one of the channels through which change requests can be submitted.
- Building a Registry (developer guide) — linked for detailed metadata configuration guidance.

## Notes for synthesis

- The comparison table for Register vs Table vs Programme Register notes that Programme Registers have "No" version history, while Registers do — this is a meaningful distinction worth surfacing in any entity page for the Registry platform.
- The source does not define what constitutes a valid "verifier" role versus an "approver" role, or how those roles are assigned — a gap for the entity page.
- The claim that the hierarchy "supports up to three levels" is stated without a technical justification; it may be a soft convention rather than a hard system constraint.
- No mention of deduplication mechanics beyond the comparison table entry "Supported" — synthesis should seek a dedicated source for deduplication detail.
