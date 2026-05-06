---
title: G2PRegisterSection — Registry and Register Metadata
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregistersection
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregistersection.md
related:
  - concept-registry-data-model
  - entity-farmer-registry
  - entity-openg2p-registry-gen2-core
tags:
  - registry
  - gen2
  - metadata
  - data-model
  - change-request
  - ui-schema
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: b3b087846a3f7b09addcca2ffbd1b3690c437ab4344c6275cb313f28d1f6b325
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregistersection
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregistersection.md`, documenting the `g2p_register_sections` table in the OpenG2P Registry Gen2 core module.

## Summary

The `g2p_register_sections` table defines sections within a tab of a register, where each section is a logical grouping of related attributes (e.g. Personal Profile, Income Details). Sections are the primary unit of modification: only one section may be edited at a time, and every edit produces a Change Request (CR) that must be verified and approved before changes are persisted. A `section_register_id` attribute controls the section's data source, and if that source is a different REGISTER (not a TABLE), the section is display-only — cross-register edits are prohibited. The section model also carries configuration for intake form ordering, document requirements, multi-level verification counts, UI rendering via a JSON schema, and per-channel auto-approval flags for change requests.

## Key claims

- `g2p_register_sections` is defined in `openg2p-registry-gen2-core/openg2p-registry-core/src/openg2p_registry_core/models/g2p_register_sections.py`.
- Each section belongs to a tab (`tab_id`) within a register (`register_id`), and its actual data source is determined by `section_register_id`.
- When `section_register_id` references a different REGISTER, the section is read-only; modifications must be performed in the owning register.
- When `section_register_id` references a TABLE dataset, modifications from within the parent register are permitted.
- Every section edit generates a Change Request; approval is required before changes reach the REGISTER or PROGRAM_REGISTER dataset.
- `is_primary_section = TRUE` marks the mandatory section required to create a register record; during intake, the primary section is processed first.
- Intake form submission creates one Change Request per section; once the intake is approved all associated CRs are auto-approved.
- `documents_required` (boolean) triggers document upload in the UI when enabled.
- `no_of_verifications_required` controls multi-level verification workflows before a CR is approved.
- `is_list = TRUE` indicates the section represents a one-to-many relationship (multiple records per parent record).
- `section_ui_schema` is a JSON schema consumed by the Registry UI to dynamically render the section in view and edit modes using React components, enabling UI changes without frontend code modifications.
- Four auto-approve flags (`cr_auto_approve_for_bene_portal`, `cr_auto_approve_for_agent_portal`, `cr_auto_approve_for_staff_portal`, `cr_auto_approve_for_partner`) control whether CRs from specific operational channels are approved automatically.
- A reference implementation for the Farmer Registry is at `openg2p-registry-gen2-extensions/openg2p-registry-farmer-extension/src/openg2p_registry_farmer_extension/db_scripts/register-metadata/g2p_register_sections.sql`.

## Terminology introduced

- **G2PRegisterSection** — the model/table (`g2p_register_sections`) that represents a section within a register tab.
- **section_register_id** — the attribute that identifies the underlying dataset (register or table) supplying data to a section; controls edit permissions.
- **is_primary_section** — flag marking the mandatory section without which a register record cannot be created.
- **section_ui_schema** — JSON schema driving metadata-driven UI rendering for a section via React components.
- **cr_auto_approve_for_*** — per-channel boolean flags governing automatic approval of Change Requests generated from Beneficiary Portal, Agent Portal, Staff Portal, or Partner integrations.
- **is_list** — flag indicating a section represents multiple records for a single parent register record.
- **Change Request (CR)** — the approval-gated artefact created whenever a section is modified.
- **REGISTER dataset** — a first-class register; cross-register section edits are prohibited.
- **TABLE dataset** — a subordinate data table; edits from a parent register's section are permitted.

## Cross-references

- OpenG2P Registry Gen2 core module (`openg2p-registry-gen2-core`)
- Registry UI (React-based, consumes `section_ui_schema` for dynamic rendering)
- Farmer Registry reference extension (`openg2p-registry-gen2-extensions`, `openg2p-registry-farmer-extension`)
- Change Request (CR) workflow and verification model
- REGISTER and PROGRAM_REGISTER datasets (targets of approved CRs)
- Beneficiary Portal, Agent Portal, Staff Portal, and Partner integration channels
- `g2p_register_tabs` (parent model — sections nest under tabs)

## Notes for synthesis

- The cross-register editing restriction (sections referencing another REGISTER become display-only) is a key architectural constraint for the Gen2 registry data model; entity pages covering the registry data model should capture this rule explicitly.
- The `section_ui_schema` JSON-schema-driven rendering pattern is the primary mechanism for metadata-driven UI extensibility in Gen2 — worth a concept page on metadata-driven UI if one does not already exist.
- The four auto-approve flags suggest that the platform tracks the originating channel for every CR; the CR lifecycle model should be documented to cover this multi-channel approval logic.
- The source does not document the full JSON schema format for `section_ui_schema`; that detail may exist in a separate developer document.
