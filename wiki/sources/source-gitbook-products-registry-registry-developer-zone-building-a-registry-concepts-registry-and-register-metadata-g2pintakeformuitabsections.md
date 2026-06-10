---
title: G2PIntakeFormUITabSections — UI Tab Section Junction Table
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
  - ui
  - metadata
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 5ed85f1fc187edfc3c23907776167f7e8720d21a6ffa83a07fcec7e0acf63520
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pintakeformuitabsections
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pintakeformuitabsections.md`, part of the Registry developer zone documentation on registry and register metadata.

## Summary

`G2PIntakeFormUITabSections` (table `g2p_intake_form_ui_tab_sections`) is a junction table that links G2PIntakeFormUITab records to G2PRegisterSection records, controlling which register sections appear on each intake form tab and in what display order. It holds four columns: a primary key (`tab_section_id`), a foreign key to the tab (`tab_id`), a foreign key to the section (`section_id`), and an integer ordering field (`section_order`). The design explicitly reuses section definitions from register metadata rather than duplicating them, meaning intake forms are composed from pre-existing register sections. Form submission against these sections creates change requests targeting the referenced sections.

## Key claims

- `g2p_intake_form_ui_tab_sections` is a pure junction table — it carries no content of its own beyond ordering, and all section semantics live in `g2p_register_sections`.
- Section ordering within a tab is controlled by `section_order`; lower values appear first.
- Intake form section definitions are **reused** from register metadata (`G2PRegisterSection`), not duplicated per form.
- Submitting an intake form creates change requests against the sections referenced by this table.
- The table sits two levels deep in the intake form hierarchy: `G2PIntakeFormDefinition` → `G2PIntakeFormUITab` → `G2PIntakeFormUITabSection` → `G2PRegisterSection`.

## Terminology introduced

- **G2PIntakeFormUITabSections** — the junction model/table (`g2p_intake_form_ui_tab_sections`) associating tabs with sections and their display order.
- **tab_section_id** — primary key of the junction row.
- **section_order** — integer field controlling the display sequence of sections within a tab.

## Cross-references

- G2PIntakeFormUITab — parent tab record that this junction links from.
- G2PRegisterSection — the section definition record this junction links to; defined in register metadata.
- G2PIntakeFormDefinition — top-level intake form definition, grandparent of this junction through the tab.
- Change requests — the output created when an intake form is submitted; targeted at the sections referenced here.

## Notes for synthesis

The source is a concise schema reference page; it provides the ER diagram showing the four-entity chain but does not describe the lifecycle of junction rows (e.g., how sections are added/removed from tabs, or whether ordering can be changed after form activation). The relationship between intake forms and change requests is stated but not elaborated — the mechanism by which form submission maps to change request creation against specific sections would need to be sourced from other documents.
