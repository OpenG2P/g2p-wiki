---
title: G2PRegisterUITab — UI Tab Configuration for Registers
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisteruitab
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisteruitab.md
related:
  - entity-farmer-registry
tags:
  - registry
  - ui
  - metadata
  - intake-form
  - configuration
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: cca111554b675a8667c0051ee867e8a396d307fabc199fcd8d8bb6adba4130e6
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisteruitab
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisteruitab.md`, documenting the `g2p_register_ui_tabs` metadata table in the OpenG2P Registry Gen2 platform.

## Summary

The `g2p_register_ui_tabs` table defines tab configurations for datasets classified as REGISTER or PROGRAM_REGISTER. The Registry Staff UI consumes this metadata to dynamically render a tabbed interface when viewing or managing records. Beyond tab layout, the same table carries legacy intake-form flags that configure input channels (Staff Portal, Agent Portal, Beneficiary Portal) for creating new records; newer deployments are directed to use the dedicated `G2PIntakeFormDefinition` tables instead. Tabs have a lifecycle flag (`is_active`) that retires them without destroying configuration. Sections within a tab are linked through a separate join table, `g2p_register_ui_tab_sections`.

## Key claims

- The `g2p_register_ui_tabs` table is applicable only to REGISTER and PROGRAM_REGISTER dataset types — not to plain datasets.
- Tab labels support translation when a language configuration is present.
- `tab_order` controls display sequence; lower values appear first.
- The table carries legacy intake-form fields (`used_for_new_intake_form`, `intake_form_name`, `intake_form_description`, `no_of_verifications_required`, `intake_form_auto_approve`) that should be superseded by `G2PIntakeFormDefinition` metadata in current deployments.
- A register may have multiple intake forms, each targeting a different operational channel.
- The `is_active` flag retires a tab without deleting its configuration row.
- Tab-to-section relationships are modelled through the `g2p_register_ui_tab_sections` join table, not directly on this table.
- A reference implementation for the Farmer Registry is in `openg2p-registry-gen2-extensions` under the farmer extension's `db_scripts/register-metadata/` directory.

## Terminology introduced

- **G2PRegisterUITab** — the metadata model / DB table (`g2p_register_ui_tabs`) that defines tabs shown in the Registry Staff UI for a register.
- **Intake Form** — a data-entry channel (per portal type) for creating new records in a register; configured either via legacy flags on this table or via the newer `G2PIntakeFormDefinition` tables.
- **REGISTER / PROGRAM_REGISTER** — the two dataset classifications for which tab metadata applies.
- **G2PRegisterUITabSection** — the join entity linking sections to tabs within a register's UI.

## Cross-references

- `g2p_register_ui_tab_sections` table (G2PRegisterUITabSection)
- `g2p_register_sections` table (G2PRegisterSection)
- G2PIntakeFormDefinition — the preferred replacement for legacy intake-form flags
- openg2p-registry-gen2-core (`g2p_register_metadata.py` model file)
- openg2p-registry-gen2-extensions (Farmer Extension reference implementation)
- Registry Staff UI
- Farmer Registry

## Notes for synthesis

- The dual use of this table (UI tabs AND intake-form configuration) signals a design evolution: older deployments overloaded the tab model with intake-form concerns; newer deployments should split these into `G2PIntakeFormDefinition`. Entity pages for the registry core should note this legacy/current split to avoid confusion.
- The source does not specify which version introduced `G2PIntakeFormDefinition` or when the legacy fields were deprecated — this is a gap worth tracking.
- The reference implementation link points to a SQL seed file in the farmer extension, which is the canonical example for how to populate this metadata for a concrete registry type.
