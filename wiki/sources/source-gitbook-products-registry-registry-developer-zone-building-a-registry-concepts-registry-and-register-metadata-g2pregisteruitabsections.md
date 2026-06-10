---
title: 'Source: G2PRegisterUITabSections — UI Tab–Section Junction Table'
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisteruitabsections
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisteruitabsections.md
related: []
tags:
  - registry
  - ui
  - data-model
  - metadata
  - junction-table
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: bf4e3d2697a7c2d3f0e7f686cfde54bc2451d1019ae862f192f353fe7dad9090
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisteruitabsections
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisteruitabsections.md`, documenting the `g2p_register_ui_tab_sections` junction table.

## Summary

`g2p_register_ui_tab_sections` is a junction table that associates `G2PRegisterSection` definitions with `G2PRegisterUITab` definitions, controlling section ordering within a tab. Sections are defined once in `g2p_register_sections` and reused across multiple tabs via this table; the `section_order` integer field governs display sequence (lower values appear first). The table carries a `register_id` denormalised field stored for query convenience. A single section definition may appear in multiple tabs through multiple junction rows.

## Key claims

- `g2p_register_ui_tab_sections` is a junction table between `G2PRegisterUITab` and `G2PRegisterSection`.
- It controls **where** a section appears (which tab) and **in what order** (`section_order`, lower = first).
- `register_id` is stored on the junction row as a denormalisation for query convenience, not as a true FK constraint driving the relationship.
- A section definition can appear in multiple tabs by having multiple rows in this table.
- Primary key is `tab_section_id` (UUID).
- `tab_id` references `g2p_register_ui_tabs.tab_id`; `section_id` references `g2p_register_sections.section_id`.

## Terminology introduced

- **G2PRegisterUITabSections** — the junction table (`g2p_register_ui_tab_sections`) linking tab definitions to section definitions with an ordering integer.
- **section_order** — integer field on the junction row that governs the display sequence of sections within a tab (ascending, lower = first).

## Cross-references

- G2PRegisterUITab (`g2p_register_ui_tabs`) — the tab side of the junction.
- G2PRegisterSection (`g2p_register_sections`) — the section side of the junction; sections are defined once here and reused.
- Registry metadata model (building-a-registry concepts) — broader context within which this table sits.

## Notes for synthesis

- The presence of `register_id` on the junction row is explicitly described as a denormalisation for query convenience, not a structural FK; entity synthesis should note this as a non-standard pattern worth calling out in the data model.
- The source is concise and unambiguous; confidence is high.
- No behaviour or lifecycle state is described — this table is purely structural/configuration metadata.
