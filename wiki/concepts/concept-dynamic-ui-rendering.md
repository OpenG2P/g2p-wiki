---
title: Dynamic UI Rendering
type: concept
slug: concept-dynamic-ui-rendering
sources:
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/docs/section-builder-design.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/docs/jsoneditor-usage.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/package.json
related:
  - entity-openg2p-registry-gen2-ui-widgets
  - entity-openg2p-registry-gen2-staff-portal-ui
  - entity-openg2p-registry-gen2-apis
  - comparison-registry-gen2-architecture
  - concept-metadata-driven-extensibility
  - concept-change-management-and-audit
  - source-gitbook-products-registry-registry-design-ui-engineering-design-registry-ui-widg
  - source-gitbook-products-registry-registry-design-ui-engineering-design-widget-reference
  - source-gitbook-products-registry-registry-features-dynamic-ui-rendering
  - source-gitbook-products-registry-registry-design-intake-forms
  - source-gitbook-products-registry-registry-developer-zone-developer-install-openg2p-regi
tags: [registry, ui, widgets, forms, json-schema, dynamic-rendering, react, gen2]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Definition

Dynamic UI rendering in the OpenG2P Registry is the approach of driving all form layouts, field configurations, and data-binding rules from JSON configuration objects stored in the registry database (`SectionConfig → PanelConfig → WidgetConfig`), rather than writing bespoke React components per register type. At runtime, the `@openg2p/registry-widgets` library reads these configs and renders the appropriate React widget components without a frontend rebuild. Adding a field, changing a label, or rearranging a form section requires only a JSON schema update in the database — no code change or redeployment. This is the UI expression of the broader [[concept-metadata-driven-extensibility]] principle. The feature is described in [[source-gitbook-products-registry-registry-features-dynamic-ui-rendering]] and the library architecture in [[source-gitbook-products-registry-registry-design-ui-engineering-design-registry-ui-widg]].

## Where it appears

- [[entity-openg2p-registry-gen2-ui-widgets]] — the `@openg2p/registry-widgets` npm package (v1.1.0-dev.2) is the rendering engine. `WidgetProvider` wraps the app with a Redux store; `WidgetRenderer` resolves widget names to components; 20 pre-built widget types are registered at initialisation. The `SectionBuilder` component provides a dual-panel authoring tool (JSON editor left, visual tree-and-property editor right) for administrators. `JSONEditorPanel` is also exported standalone for raw JSON editing with inline validation.
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — the primary consumer of `@openg2p/registry-widgets` v1.1.0-dev.2. Renders all registry forms, detail views, and table listings through the widget engine. The `PARTNER_IMPORT_EXPORT_ENABLE` env flag toggles the partner import/export UI surface.
- [[entity-openg2p-registry-gen2-apis]] — serves the JSON schema configs consumed by the frontend: `POST /data-model/get_all_data_models`, `POST /attributes/get_g2p_attribute_values` (reference data for dropdown widgets), and the ingestion-config endpoints. The frontend fetches these configs at page load to drive rendering.
- [[source-gitbook-products-registry-registry-design-intake-forms]] — specifies the architectural decoupling of register sections from tabs via a `g2p_register_section_tab` junction table, enabling the same `SectionConfig` to appear on multiple UI tabs.
- [[source-gitbook-products-registry-registry-design-ui-engineering-design-widget-reference]] — developer reference covering all 20 pre-built widgets, the full `WidgetConfig` key schema, and integration patterns.

## Variants and decisions

**20 built-in widgets vs custom registration**
The library ships 20 pre-built widget types. Host applications can register additional custom widgets by name without forking the library. Custom widgets use the same Redux state management and `WidgetConfig` schema as built-ins but must be bundled into the host application — they cannot be purely configuration-driven.

**Validation: declarative config vs Zod schema**
Field validation supports both a declarative `widget-data-validation` object (`required`, `min`, `max`, `regex`) and a full Zod schema expression. The declarative path is accessible to non-developer administrators via `SectionBuilder`. The Zod path enables complex cross-field validation rules but requires developer authorship.

**Redux state per widget**
Each widget's runtime state (value, error, touched, loading, data-source options) is stored in a Redux slice keyed by `widget-id`. This enables dirty tracking and cross-field conditional show/hide and enable/disable logic (`widget-condition` expressions referencing other field values). The tradeoff is that all widget states for a section are in Redux memory simultaneously; very large sections may have higher memory overhead than component-local state.

**Schema authoring: SectionBuilder vs JSONEditorPanel**
Both produce the same `SectionConfig` output. `SectionBuilder` guards against structural schema errors and is the path for administrators; `JSONEditorPanel` is the power-user path that surfaces validation errors inline. Both are exported from the npm package and can be embedded in any host application.

**Geo-hierarchy cascading dropdowns**
Built-in support for cascading geo-hierarchy dropdowns is driven by `widget-data-source` configuration pointing to the appropriate API endpoint — no custom widget code is required. Region selection cascades to district options purely through data-source config.

## Related concepts

- [[concept-metadata-driven-extensibility]] — JSON UI schemas in the database are the UI layer's instance of the broader metadata-driven pattern; a form change is a database operation, not a code deployment
- [[concept-change-management-and-audit]] — data mutations initiated through dynamic forms pass through the change-request workflow; form submissions create `changeRequest:create` events subject to audit
- [[concept-ingestion-pipeline]] — partner-ingested data populates the same register fields that dynamic forms display and edit; the underlying data model is shared between the ingestion and UI paths
