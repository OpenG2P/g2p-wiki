---
title: G2PRegisterSection — Registry Section Metadata
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregistersection
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregistersection.md
related: []
tags:
  - registry
  - metadata
  - data-model
  - change-request
  - ui-schema
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 7f947839db755fd4f6d44bcc3458bcc37fbccf9c95c269dc1303ec2a9bc0e5dd
source_urls:
  - https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregistersection
---
## Origin

GitBook page at `products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregistersection.md`, documenting the `g2p_register_sections` table in the OpenG2P Registry platform.

## Summary

The `g2p_register_sections` table defines sections within a tab of a register, where each section is a logical grouping of related attributes (e.g., Personal Profile, Educational Qualifications). Sections are the primary unit of modification: only one section can be edited at a time, and every modification generates a Change Request (CR) that must be verified and approved before changes are written to the underlying dataset. A key field, `section_register_id`, controls which dataset backs the section — if it points to a different register, the section becomes display-only, preventing cross-register edits. The table also carries configuration for intake form behavior, document upload requirements, multi-level verification thresholds, UI rendering (via a JSON schema consumed by React components), and per-channel auto-approval of change requests.

## Key claims

- Each register tab can contain one or more sections; sections are the smallest modifiable unit in the platform.
- Every section edit produces a Change Request; CRs require verification and approval before changes reach the `REGISTER` or `PROGRAM_REGISTER` dataset.
- `section_register_id` determines the actual data source for the section; if it references a different register (not a TABLE), the section is display-only and cross-register modification is blocked.
- Cross-register modification is explicitly disallowed by the platform; edits to records of another register must be performed within that register.
- Modification of TABLE datasets (as opposed to REGISTER datasets) from within a parent register is permitted.
- `is_primary_section` marks the mandatory section required to create a record; a record cannot be created without it.
- When an intake form is submitted, CRs are created for each section; the primary section is processed first, and all CRs are auto-approved upon intake approval.
- `no_of_verifications_required` enables configurable multi-level verification workflows per section.
- `section_ui_schema` is a JSON schema that drives dynamic React rendering in both view and edit modes, allowing UI changes without frontend code changes.
- Four separate auto-approval flags (`cr_auto_approve_for_bene_portal`, `cr_auto_approve_for_agent_portal`, `cr_auto_approve_for_staff_portal`, `cr_auto_approve_for_partner`) allow per-channel CR auto-approval; when FALSE, manual approval is required.
- A reference implementation for a Farmer Registry is available at `openg2p/farmer-registry` in [`g2p_register_sections.sql`](https://github.com/OpenG2P/farmer-registry/blob/develop/farmer-extension/src/openg2p_registry_farmer_extension/db_scripts/register-metadata/g2p_register_sections.sql).

## Terminology introduced

- **Section** — a logical grouping of related attributes within a register tab; the atomic unit of modification.
- **`section_register_id`** — the field that specifies the actual dataset backing a section, which may differ from the display register (`register_id`).
- **`is_primary_section`** — flag marking the section that must exist for a register record to be created.
- **`section_ui_schema`** — JSON schema driving metadata-driven React rendering of a section in view and edit modes.
- **`is_list`** — flag indicating the section represents a one-to-many relationship (multiple records per parent record).
- **`no_of_verifications_required`** — per-section threshold controlling how many independent verifications a CR needs before approval.
- **CR auto-approval flags** — four boolean attributes controlling automatic approval of change requests by originating portal/partner channel.

## Cross-references

- Registry Platform (OpenG2P Registry core — `openg2p-registry-core`)
- Change Request (CR) subsystem within the registry
- Beneficiary Portal, Agent Portal, Staff Portal (as CR origination channels)
- Partner systems/integrations (as a CR origination channel)
- Intake Form subsystem
- Farmer Registry (reference implementation)
- `REGISTER` and `PROGRAM_REGISTER` datasets (target datasets for approved changes)
- React-based Registry UI (consumes `section_ui_schema`)

## Notes for synthesis

- The distinction between a `REGISTER` dataset and a `TABLE` dataset is load-bearing for the cross-register editing rule, but this document does not define those terms — synthesis should locate the canonical definition of dataset types elsewhere in the registry metadata docs.
- The document enumerates all attributes in table form; the entity/concept synthesis pass should not re-enumerate columns but should characterise the two key design choices: (1) section-as-unit-of-modification with mandatory CR, and (2) metadata-driven UI via `section_ui_schema`.
- The auto-approval flag pattern (one flag per portal channel) is a recurring configuration pattern in the registry — worth noting in a concept or comparison page if other tables follow the same pattern.
- No version or migration file is cited; the reference SQL script in `farmer-registry` is illustrative, not canonical for the core schema.

## Links in the source

- [g2p_register_sections](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/models/g2p_register_sections.py)
