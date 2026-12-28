---
title: 'G2PIntakeFormUITabSections: UI Tab Configuration (Sections) for Intake Forms'
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pintakeformuitabsections
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pintakeformuitabsections.md
related: []
tags:
  - registry
  - intake-form
  - data-model
  - junction-table
  - ui-configuration
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 7aba1612a28ec02a2f3ffb3ee0735387a649d611379c7c33f42e6e0dcc5b9532
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pintakeformuitabsections
---
## Origin

GitBook documentation page under the OpenG2P Registry developer zone, specifically the registry-and-register-metadata concepts section, describing the `g2p_intake_form_ui_tab_sections` junction table.

## Summary

`G2PIntakeFormUITabSections` is a junction (associative) table that links `G2PRegisterSection` definitions with `G2PIntakeFormUITab` definitions. It controls which sections appear on each tab of an intake form and in what order. The table has four attributes: a primary key (`tab_section_id`), a foreign key to the intake form tab (`tab_id`), a foreign key to the register section (`section_id`), and a `section_order` integer that determines display order within the tab. Crucially, intake forms **reuse** existing section definitions from register metadata rather than defining their own; when an intake form is approved, records are written to the sections' underlying registers.

## Key claims

- `G2PIntakeFormUITabSections` is a junction table joining `G2PIntakeFormUITab` and `G2PRegisterSection` with an ordering attribute.
- `tab_id` references `g2p_intake_form_ui_tabs.tab_id`; `section_id` references `g2p_register_sections.section_id`.
- `section_order` determines the display order of sections within a tab (lower values appear first).
- Intake form sections are reused from register metadata rather than defined independently on the form.
- On intake form approval, records are written directly to the registers corresponding to those sections.
- The relationship hierarchy is: `G2PIntakeFormDefinition` → (has many) `G2PIntakeFormUITab` → (has many) `G2PIntakeFormUITabSection` ← (reuses) `G2PRegisterSection`.

## Terminology introduced

- **G2PIntakeFormUITabSections** (`g2p_intake_form_ui_tab_sections`) — junction table associating intake form tab definitions with register section definitions, with ordering.
- **tab_section_id** — primary key of the junction table.
- **section_order** — integer attribute controlling the display order of sections within a tab.
- **Reuse (of section definitions)** — intake forms do not define their own sections; they reference sections that belong to the register metadata.

## Cross-references

- G2PIntakeFormUITab — the tab entity this junction table links from.
- G2PRegisterSection — the register section entity this junction table links to.
- G2PIntakeFormDefinition — the parent form definition that owns tabs.
- Intake workflow — the approval process described in G2PIntakeFormDefinition that triggers writes to register sections.

## Notes for synthesis

- This page is tightly coupled to `g2pintakeformuitab.md` and `g2pregistersection.md`; those pages should be synthesised together to form a complete picture of intake form UI structure.
- The mermaid ER diagram includes the full entity shapes for `G2PIntakeFormDefinition`, `G2PIntakeFormUITab`, `G2PIntakeFormUITabSection`, and `G2PRegisterSection` — useful for data model synthesis.
- The statement that "records are written directly to those sections' registers" on approval is a key cross-layer behaviour linking intake forms to registry data storage; worth capturing in an entity or flow page.
- No contradiction detected within the page; confidence is high.
