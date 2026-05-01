---
title: JSON Schema-Driven Dynamic Forms
type: concept
slug: concept-json-schema-driven-forms
sources:
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/docs/section-builder-design.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-apis/README.md
related:
  - entity-openg2p-registry-gen2-ui-widgets
  - entity-openg2p-registry-gen2-staff-portal-ui
  - entity-openg2p-registry-gen2-apis
  - comparison-registry-gen2-architecture
  - concept-registry-data-ingestion-pipeline
  - concept-registry-extension-pattern
tags:
  - frontend
  - forms
  - widgets
  - gen2
  - concept
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Definition

JSON schema-driven dynamic forms is the pattern used by OpenG2P Registry Gen 2 to render all registry management forms declaratively from JSON configuration objects rather than hard-coded UI code. A hierarchical `SectionConfig` object (Section → Panels → Widgets) is served by the Staff Portal API and interpreted at runtime by the `@openg2p/registry-widgets` library ([[entity-openg2p-registry-gen2-ui-widgets]]), which resolves each `widget` key against a plugin registry and renders the matching React component with its validation rules, data sources, and conditional visibility. Form structure — adding fields, reordering panels, changing validation rules, toggling conditional rendering — can be changed by updating a JSON configuration in the backend without any frontend code deployment.

## Where it appears

- [[entity-openg2p-registry-gen2-ui-widgets]] — the `@openg2p/registry-widgets` npm library that defines the `SectionConfig`/`PanelConfig`/`WidgetConfig` schema, implements the Widget Registry (plugin lookup), provides 20 pre-built widgets across four categories (input, layout, table, group), manages Redux state for field values and errors, and ships the `SectionBuilder` dual-panel authoring tool for creating and editing JSON schemas visually.
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — the Next.js Staff Portal application; the primary consumer of `@openg2p/registry-widgets` (v1.1.0-dev.2). Renders all registrant record views, intake form submissions, and ingestion configuration views as dynamic widget-driven forms.
- [[entity-openg2p-registry-gen2-apis]] — the **Staff Portal API** is the authoritative source for `SectionConfig` objects; its `/registry-config`, `/data-model`, and `/attributes/get_g2p_attribute_values` endpoints supply the JSON schemas and reference data the frontend renders.

## Variants and decisions

**Widget categories.** The library distinguishes four widget types via the `widget-type` config key: `input` (leaf fields: text, number, date, select, boolean), `layout` (structural containers), `table` (tabular data display), and `group` (grouped field sets). Rendering behaviour differs per category.

**Validation.** Each widget's `widget-data-validation` config supports a full Zod schema (`zodSchema`) or field-level rules (`required`, `min`, `max`, `regex`) with a `validationType` discriminator. Validation runs client-side via Zod; errors are surfaced per `widget-id` through the Redux slice.

**Data sources.** A widget's available options can come from a static array, an API endpoint (fetched at render time), or a schema reference. The `useBaseWidget` hook resolves the data source and populates `dataSourceOptions` in the returned state.

**Conditional rendering.** The `widget-condition` config key accepts show/hide and enable/disable expressions that reference other field values by `widget-id`. The library evaluates conditions reactively as field values change via Redux state, enabling complex dependent-field patterns without custom code.

**Geo-hierarchy cascades.** The library ships built-in support for cascading dropdowns linked to administrative geography (region → district → sub-district), where child widget options are filtered based on the selected parent value without additional configuration.

**Schema authoring.** The `SectionBuilder` component provides a dual-panel UI (JSON editor left, visual tree-and-property editor right) for authoring `SectionConfig` objects. It is intended for schema configuration, not end-user data entry, and can be embedded by host applications.

**Extensibility.** The Widget Registry accepts programmatic registration of new widget components by name, allowing host applications to add custom widgets without modifying the library. All 20 built-in widgets are pre-registered at library initialisation.

## Related concepts

- [[concept-registry-data-ingestion-pipeline]] — ingestion configuration management in the Staff Portal (key paths, semantic patterns, templates) also uses dynamic forms for its operator-facing views.
- [[concept-registry-extension-pattern]] — domain-specific registries inherit the dynamic form machinery unchanged; domain customisation is achieved by configuring new `SectionConfig` JSON objects via seed SQL or the Staff Portal API, not by modifying the frontend library.
