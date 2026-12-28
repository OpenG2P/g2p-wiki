---
title: G2PRegisterSection — Registry Sections Model
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregistersection
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregistersection.md
related: []
tags:
  - registry
  - data-model
  - sections
  - change-request
  - metadata
  - ui-schema
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: beab61e698d27835a7e29630195a907b96730aa845f5fdb8283d192ae86319f4
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregistersection
---
## Origin

GitBook documentation page for the OpenG2P Registry platform, located at `products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregistersection.md`. Corresponds to the `g2p_register_sections` table in the `openg2p-registry-core` module.

## Summary

The `g2p_register_sections` table defines sections within a register — logical groupings of related attributes (e.g., Personal Profile, Employment Details). Sections are the primary unit of modification: only one section can be edited at a time, and any modification creates a Change Request (CR) that must be verified and approved before changes are written to the underlying dataset. Each section has a `section_register_id` that determines its actual data source, which may differ from the register in which the section is displayed; cross-register modifications are blocked (display-only), but modifications to TABLE datasets from a parent register are permitted. Sections carry rich configuration including completion score weightage, document requirements, multi-level verification counts, UI rendering schema (JSON-driven React components), and per-channel auto-approval flags for CRs.

## Key claims

- Sections are the **primary unit of modification** within a register; only one section can be modified at a time.
- Every section modification creates a **Change Request** that must pass verification and approval before being written to the REGISTER or PROGRAM_REGISTER dataset.
- The `section_register_id` attribute identifies the underlying dataset that provides the section's data, which may differ from the register where the section is displayed (`register_id`).
- If `section_register_id` references another REGISTER (not a TABLE), the section is **display-only** — the platform prohibits cross-register modifications.
- If `section_register_id` references a TABLE dataset, modifications from within the parent register are permitted.
- Intake forms reuse sections to create new records but do **not** create change requests; once an intake form is approved, the record and its history are written directly.
- `is_core_section` marks sections that participate in the separate core-data change request operations.
- `section_weightage` determines the section's contribution to the record's completion score.
- `section_ui_schema` is a JSON schema consumed by the Registry UI to dynamically render the section in view and edit modes using React components, enabling UI changes without frontend code modification.
- `documents_required` (boolean) requires users to upload documentary evidence when creating or modifying records in the section.
- `no_of_verifications_required` specifies how many independent verifications are needed before a CR for the section can be approved, supporting multi-level verification workflows.
- Per-channel auto-approval flags (`cr_auto_approve_for_bene_portal`, `cr_auto_approve_for_agent_portal`, `cr_auto_approve_for_staff_portal`, `cr_auto_approve_for_partner`) control whether CRs from each channel are automatically approved or require manual review.
- `is_list` indicates whether a section represents multiple records for a given register record (e.g., a list of utility subscriptions per individual).
- A reference implementation for `g2p_register_sections` is available in the Farmer Registry repository.

## Terminology introduced

- **Section** — a logical grouping of related attributes within a register, the atomic unit of modification.
- **`section_register_id`** — the dataset that provides data for the section, which may differ from the register in which the section appears.
- **`register_id`** (in this context) — the register used for display context, as opposed to the data source.
- **Cross-register modification** — editing records belonging to a different register from within a section; prohibited by the platform.
- **TABLE dataset** — a non-register dataset type; modifications to TABLE datasets are permitted from within a parent register's section.
- **`is_core_section`** — flag marking sections eligible for core-data change request operations.
- **`section_weightage`** — numeric weight of the section toward the record's completion score.
- **`section_mnemonic`** — unique name identifying the section within the platform.
- **`section_ui_schema`** — JSON schema driving metadata-driven UI rendering of the section.
- **`is_list`** — flag indicating a section renders multiple records per register record.
- **Change Request (CR)** — a pending modification to a section that must be verified and approved before it is applied.
- **Multi-level verification** — workflow requiring a configurable number of independent verifications before CR approval.
- **Auto-approval** — per-channel flag enabling CRs to be approved automatically without manual review.

## Cross-references

- G2PRegisterUITabSections — controls where and in what order sections appear in record tabs
- G2PIntakeFormUITabSections — controls where and in what order sections appear in intake form tabs
- G2PIntakeFormDefinition — describes intake form workflow and how sections are used without creating CRs
- Completion Score — the design concept that `section_weightage` contributes to
- Widget Reference — documents all field types and settings used in `section_ui_schema`
- Farmer Registry — provides a reference SQL implementation of `g2p_register_sections`
- Change Request (CR) system — the approval workflow that section modifications flow through
- Beneficiary Portal, Agent Portal, Staff Portal, Partner integrations — operational channels referenced in auto-approval configuration

## Notes for synthesis

- The distinction between `register_id` (display context) and `section_register_id` (data source) is a non-obvious but load-bearing design choice; the entity page for the Registry data model should call this out explicitly.
- The prohibition on cross-register modifications (when `section_register_id` refers to a REGISTER) but permission for cross-dataset modifications (when it refers to a TABLE) is a business rule that is easy to miss and should be surfaced in a concept or entity page about the registry data model or the Change Request lifecycle.
- Intake form vs. edit-time CR behaviour is a meaningful distinction documented here: intake forms do not generate CRs, while subsequent edits do. This may warrant a concept page on the CR lifecycle.
- The `section_ui_schema` metadata-driven rendering approach is architecturally significant and may warrant mention in an entity page covering the Registry UI engineering design.

## Links in the source

- [g2p_register_sections](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/models/g2p_register_sections.py)
- [here](https://github.com/OpenG2P/farmer-registry/blob/develop/farmer-extension/src/openg2p_registry_farmer_extension/meta_data/register-metadata/g2p_register_sections.sql)
