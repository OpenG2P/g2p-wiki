---
title: G2PRegisterUITab — UI Tab Configuration for Registers
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisteruitab
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisteruitab.md
related: []
tags:
  - registry
  - ui-configuration
  - metadata
  - intake-form
  - tabs
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 82c07db2206d9d1f186ffb306545fbc2cbae2af52bae564762e5791c0465814a
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisteruitab
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisteruitab.md`, documenting the `g2p_register_tabs` metadata table in the OpenG2P Registry platform.

## Summary

The `g2p_register_tabs` table stores tab definitions that drive the tabbed interface rendered by the Registry Staff UI when viewing or managing records within a register. It applies only to datasets classified as `REGISTER` or `PROGRAM_REGISTER`. Beyond UI layout, the same table is used (in legacy deployments) to configure Intake Forms — input channels for creating new records — which can serve different operational portals (Staff, Agent, Beneficiary). Each tab is ordered, labelled, and can be soft-retired via an `is_active` flag without deleting its configuration. Sections within a tab are linked through a separate `g2p_register_ui_tab_sections` table.

## Key claims

- The `g2p_register_tabs` table is applicable only to `REGISTER` and `PROGRAM_REGISTER` dataset types; other dataset types do not use it.
- The Registry Staff UI reads this metadata to dynamically render tabbed interfaces; tab order is controlled by a numeric `tab_order` column (lower values appear first).
- Tab labels support translation when a language configuration is present.
- The table carries legacy intake-form flags (`used_for_new_intake_form`, `intake_form_name`, `intake_form_auto_approve`, etc.); newer deployments should use dedicated `g2p_intake_form_*` metadata tables instead.
- A single register or program register can have multiple intake forms, each targeting a different portal channel.
- Tabs can be retired by setting `is_active = FALSE` without deleting the row.
- A reference SQL seed for a Farmer Registry is available in the `farmer-registry` GitHub repo under `farmer-extension/src/openg2p_registry_farmer_extension/db_scripts/register-metadata/g2p_register_ui_tabs.sql`.

## Terminology introduced

- **G2PRegisterUITab** — the model/table (`g2p_register_tabs`) that defines UI tabs for registers and program registers.
- **G2PRegisterUITabSection** — a related table (`g2p_register_ui_tab_sections`) that links sections to tabs.
- **G2PRegisterSection** — the table describing individual sections within a tab.
- **G2PIntakeFormDefinition** — the newer, preferred table for intake-form configuration, superseding the legacy flags on `g2p_register_tabs`.
- **Intake Form** — an input channel for creating new records in a register, distinguished by portal (Staff Portal, Agent Portal, Beneficiary Portal).

## Cross-references

- OpenG2P Registry platform (`openg2p-registry-core`), specifically the `g2p_register_metadata.py` models file.
- Farmer Registry (`farmer-registry`) as a concrete reference implementation of this metadata table.
- G2PRegisterUITabSection — companion table linking sections to tabs.
- G2PRegisterSection — sections referenced from tab-section linkage.
- G2PIntakeFormDefinition — the preferred replacement for legacy intake-form fields stored on this table.

## Notes for synthesis

- The source explicitly marks the intake-form fields on this table as **legacy** and recommends `g2p_intake_form_*` tables for new deployments. Any entity or concept page covering intake forms should note this migration path.
- The split between tab definitions (`g2p_register_tabs`) and section definitions (`g2p_register_ui_tab_sections`, `g2p_register_sections`) implies a two-level hierarchy (tab → section) for UI layout; this pattern is not explained in detail here and may warrant a concept page on registry UI metadata composition.
