---
title: 'G2PRegisterUITab: UI Tab Configuration for Registers'
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisteruitab
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisteruitab.md
related:
  - entity-farmer-registry
  - entity-openg2p-registry-gen2-core
tags:
  - registry
  - ui
  - metadata
  - intake-form
  - configuration
  - developer-zone
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: ee9ca0365266d865bd3e0dd69e7f871d8402bbe7fd1e50d3fd8be09f95419c21
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisteruitab
---
## Origin

GitBook page from the OpenG2P Registry developer zone, under `products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisteruitab.md`, documenting the `g2p_register_ui_tabs` table in the `openg2p-registry-gen2-core` repository.

## Summary

The `G2PRegisterUITab` model (backed by the `g2p_register_ui_tabs` table) stores tab definitions for registers within the OpenG2P Registry platform, applicable only to datasets classified as REGISTER or PROGRAM_REGISTER. The Registry Staff UI reads this metadata at runtime to dynamically render tabbed interfaces and intake forms for record creation. Each tab carries ordering and label attributes; tabs designated as intake forms additionally carry configuration for verification steps, auto-approval behaviour, and multi-channel naming (Staff Portal, Agent Portal, Beneficiary Portal). An `is_active` flag allows administrators to retire configurations without deleting them. This metadata-driven approach enables UI workflow changes without modifying application code.

## Key claims

- The `g2p_register_ui_tabs` table is defined in `openg2p-registry-gen2-core` at `openg2p-registry-core/src/openg2p_registry_core/models/g2p_register_metadata.py`.
- Tab definitions apply only to datasets of type REGISTER or PROGRAM_REGISTER.
- The Registry Staff UI uses `g2p_register_ui_tabs` metadata to dynamically render tabbed views, intake forms, tab ordering, and form workflows.
- Tab labels are automatically translated by the Staff UI based on the user's language preference.
- A register or program register may have multiple intake forms, each targeting a different portal (Staff Portal, Agent Portal, Beneficiary Portal).
- The `used_for_new_intake_form` attribute marks a tab as an intake form used to create new records.
- `no_of_verifications_required` controls how many verification steps are needed before an intake form submission is approved.
- `intake_form_auto_approve` controls whether submissions are auto-approved or require manual verification before a change request is created.
- The `is_active` flag allows administrators to retire tabs or intake forms without deleting their configuration.
- A reference SQL implementation for Farmer Registry tabs is available in `openg2p-registry-gen2-extensions` at `openg2p-registry-farmer-extension/src/openg2p_registry_farmer_extension/db_scripts/register-metadata/g2p_register_ui_tabs.sql`.

## Terminology introduced

- **G2PRegisterUITab** — the model/table (`g2p_register_ui_tabs`) storing tab definitions for registers and program registers.
- **REGISTER** — a dataset type in the OpenG2P Registry for which UI tab configuration applies.
- **PROGRAM_REGISTER** — a dataset type in the OpenG2P Registry for which UI tab configuration applies.
- **Intake Form** — a tab configuration variant used as an input channel for creating new records in a register; supports multiple forms per register targeting different portals.
- **tab_order** — attribute controlling the display order of tabs in the Staff UI (lower values appear earlier).
- **intake_form_auto_approve** — flag indicating whether intake form submissions bypass manual verification and are automatically approved.
- **no_of_verifications_required** — attribute specifying the number of verification steps required before an intake form submission is approved.

## Cross-references

- OpenG2P Registry Gen2 Core (`openg2p-registry-gen2-core`) — repository containing the `G2PRegisterUITab` model
- OpenG2P Registry Gen2 Extensions (`openg2p-registry-gen2-extensions`) — repository containing a reference SQL implementation for Farmer Registry tab configuration
- Farmer Registry — example registry whose tab configuration is provided as a reference implementation
- Registry Staff UI — the consumer of `g2p_register_ui_tabs` metadata for dynamic rendering
- Agent Portal, Beneficiary Portal, Staff Portal — operational channels for which separate intake forms can be configured
- Registry and Register Metadata concept — broader metadata framework of which `G2PRegisterUITab` is a part

## Notes for synthesis

- This page documents only the `g2p_register_ui_tabs` table; other metadata tables in the same concept group (e.g., register-level metadata, field-level metadata) are documented separately and should be synthesised together to form the full metadata-driven UI picture.
- The relationship between tabs and change requests is mentioned (intake form submissions create change requests) but not elaborated here; the change-management source pages likely hold the complementary detail.
- The source does not describe the full intake form workflow beyond the approval/verification attributes; deeper workflow documentation may exist in developer-zone pages covering change management or the Staff UI.
