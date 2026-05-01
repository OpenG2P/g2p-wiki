---
title: "G2PRegisterSection: Registry Section Metadata"
type: source
slug: source-gitbook-g2pregistersection
sources:
  - gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregistersection.md
related: []
tags:
  - registry
  - metadata
  - data-model
  - change-request
  - developer-zone
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregistersection.md`, documenting the `g2p_register_sections` table in the OpenG2P Registry Gen2 core module.

## Summary

The `g2p_register_sections` table defines logical groupings of related attributes (sections) within a tab of a register. Sections are the primary unit of modification in a register: any edit to a section generates a Change Request (CR) that must be verified and approved before changes are persisted to the underlying dataset. Each section has a `section_register_id` that determines which dataset backs it; if that dataset is another REGISTER (not a TABLE), the section becomes display-only and cross-register edits are blocked. UI rendering is driven entirely by a JSON schema stored in `section_ui_schema`, enabling metadata-driven layout changes without frontend code modifications. Per-channel auto-approval flags allow the platform to distinguish change requests from beneficiary, agent, staff, and partner portals.

## Key claims

- `g2p_register_sections` is the backing table for sections within register tabs; each tab can have one or more sections.
- The section, not the tab or the register, is the unit of modification — only one section can be edited at a time.
- Every modification to a section produces a Change Request that must be verified and approved before data is written to REGISTER or PROGRAM_REGISTER datasets.
- `section_register_id` identifies the actual data source for the section's content, which may differ from the register the section visually belongs to (`register_id`).
- If `section_register_id` points to another REGISTER (not a TABLE), the section is display-only; cross-register modification is not permitted.
- Modifications to TABLE datasets from within a parent register are permitted.
- `is_primary_section` marks the mandatory section required to create a record; a record cannot be created without it.
- On intake form submission with multiple sections, Change Requests are created for each section; the primary section is processed first; all CRs are auto-approved once the intake submission is approved.
- `documents_required` boolean controls whether supporting document uploads are mandatory for creates or modifications in the section.
- `no_of_verifications_required` configures how many independent verifications a CR must pass before approval, supporting multi-level verification workflows.
- `is_list` boolean indicates whether a section represents multiple records for a given register record (e.g., many public utility subscriptions per individual).
- `section_ui_schema` is a JSON schema consumed by the Registry UI to render the section in both view and edit modes via React components; this metadata-driven approach avoids frontend code changes for UI modifications.
- Four independent boolean flags (`cr_auto_approve_for_bene_portal`, `cr_auto_approve_for_agent_portal`, `cr_auto_approve_for_staff_portal`, `cr_auto_approve_for_partner`) control whether CRs from each channel are auto-approved or require manual review.
- A reference implementation of `g2p_register_sections` SQL scripts for a Farmer Registry exists at `openg2p-registry-gen2-extensions/openg2p-registry-farmer-extension`.

## Terminology introduced

- **Section** — a logical grouping of related attributes within a register tab; the atomic unit of modification.
- **Change Request (CR)** — a record of a proposed modification to a section, requiring verification and approval before changes are applied.
- **section_register_id** — the identifier of the dataset that actually backs a section's data, which may differ from the register the section is displayed within.
- **is_primary_section** — flag marking the mandatory section required for record creation in a register.
- **section_ui_schema** — JSON schema that drives metadata-driven UI rendering of a section in the Registry frontend.
- **REGISTER dataset** — a full register entity; cross-register modifications are disallowed.
- **TABLE dataset** — a subordinate tabular dataset within a register context; modifications from a parent register are allowed.
- **intake form** — a form capturing initial data for record creation; submission produces CRs for each section.
- **cr_auto_approve_for_*** — per-channel flags that govern whether CRs are automatically approved without manual verification.

## Cross-references

- OpenG2P Registry Gen2 core module (`openg2p-registry-gen2-core`), specifically `openg2p_registry_core.models.g2p_register_sections`
- OpenG2P Registry Gen2 Extensions (`openg2p-registry-gen2-extensions`), Farmer Registry extension SQL scripts
- Beneficiary Portal, Agent Portal, Staff Portal — channels whose CR auto-approval behaviour is configured per section
- Registry UI (React-based frontend that consumes `section_ui_schema`)
- PROGRAM_REGISTER dataset — one of the datasets that CRs can write to after approval

## Notes for synthesis

- The distinction between REGISTER and TABLE dataset types as `section_register_id` targets is load-bearing for understanding edit permissions; the entity synthesis pass should capture this rule precisely.
- The intake form CR lifecycle (one CR per section, primary section first, all auto-approved on intake approval) is described here but the approval workflow engine is not documented in this source — the synthesiser should note the gap.
- `section_ui_schema` is described in terms of its purpose and consumer (React components) but its schema shape is not specified here; a deeper source may exist in the repo code.
- The source references a `tab_id` field implying a `g2p_register_tabs` table exists; that table is not documented in this source and should be sought separately.
