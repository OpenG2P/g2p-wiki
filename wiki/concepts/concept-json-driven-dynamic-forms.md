---
title: "JSON-Driven Dynamic Forms"
type: concept
slug: concept-json-driven-dynamic-forms
sources:
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/docs/section-builder-design.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/docs/jsoneditor-usage.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/.env.example
  - raw/gitbook/products/registry/registry/design/ui-engineering-design/registry-ui-widget-library.md
  - raw/gitbook/products/registry/registry/design/ui-engineering-design/widget-reference.md
  - raw/gitbook/products/registry/registry/features/dynamic-ui-rendering.md
related:
  - entity-openg2p-registry-gen2-ui-widgets
  - entity-openg2p-registry-gen2-staff-portal-ui
  - entity-openg2p-registry-gen2-apis
  - source-gitbook-products-registry-registry-design-ui-engineering-design-registry-ui-widget-library
  - source-gitbook-products-registry-registry-design-ui-engineering-design-widget-reference
  - source-gitbook-products-registry-registry-design-meta-data-seeding
  - concept-registry-vs-register
  - comparison-registry-gen2-architecture
tags:
  - registry
  - gen2
  - frontend
  - ui
  - dynamic-forms
  - json-schema
  - widgets
created: 2026-05-02
updated: 2026-05-02
confidence: high
---

## Definition

JSON-Driven Dynamic Forms is the pattern by which the OpenG2P Registry Gen2 frontend renders all data-entry interfaces from JSON `SectionConfig` schema objects rather than hardcoded React components. A JSON schema declaratively describes the layout (sections → panels → widgets), widget types, data bindings, validation rules, conditional visibility, and data sources for an entire form. The `@openg2p/registry-widgets` library reads these schemas at runtime and renders the corresponding React components, meaning that new registers or new data fields can be added to the registry by changing the JSON configuration — not by modifying or rebuilding the frontend code.

## Where it appears

- [[entity-openg2p-registry-gen2-ui-widgets]] — implements the library (`@openg2p/registry-widgets` v1.1.0-dev.2): 20 pre-built widgets, the `WidgetProvider`/`WidgetRenderer` rendering engine, Redux state management, Zod validation, i18next i18n, and the `SectionBuilder` visual schema authoring tool.
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — consumes `@openg2p/registry-widgets` as a dependency; the Staff Portal UI uses it to render all register record forms and configuration views.
- [[entity-openg2p-registry-gen2-apis]] — the Staff Portal API supplies the JSON `SectionConfig` schemas to the frontend; schemas are stored as part of the register metadata (see [[concept-registry-vs-register]]) and seeded via [[source-gitbook-products-registry-registry-design-meta-data-seeding]].
- [[source-gitbook-products-registry-registry-design-ui-engineering-design-registry-ui-widget-library]] — design document for the widget library architecture.
- [[source-gitbook-products-registry-registry-design-ui-engineering-design-widget-reference]] — full widget reference including all 20 widget types, config keys, and usage examples.

## Variants and decisions

**Schema hierarchy:** A `SectionConfig` is the top-level unit: it contains one or more `PanelConfig` objects, which are recursively nestable (panels-within-panels) and each hold an array of `WidgetConfig` objects. A `WidgetConfig` specifies the widget type (registry key string), data path, label, required flag, validation rules, data source, display format, and conditional visibility expression.

**Widget types (20 built-in):** Widgets are typed as `'input' | 'layout' | 'table' | 'group'`. Built-in widgets include at minimum: `text`, `number`, `date`, `select`, `boolean`, `HeaderSection`, plus table, group, and layout widgets. Host applications can register additional custom widgets programmatically via the Widget Registry layer without forking the library.

**State management:** The Redux Widget Slice maintains runtime state per widget: current value, validation errors, touched flag, loading flag, and data-source options. The `useBaseWidget` hook exposes this state to each widget component, along with an `onChange` handler, `onBlur` handler, and getter for cross-field value access (enabling conditional visibility and validation expressions that reference other fields).

**Validation:** The library uses Zod (`^4.3.6`) for schema-level validation. Each `WidgetConfig` can declare a `'widget-data-validation'` block with fields: `validationType`, `required`, `min`, `max`, `regex`, and `zodSchema`. Validation errors are surfaced inline per widget.

**SectionBuilder authoring tool:** The `SectionBuilder` React component provides a dual-panel interface — a JSON editor on the left and a visual tree-and-property editor on the right — for authoring or editing `SectionConfig` schemas after deployment. The `JSONEditorPanel` is also exported as a standalone component for embedding in other views. This enables administrators to design or modify register UI layouts without developer involvement.

**Metadata-driven extensibility:** Because form schemas are stored as register metadata (not hardcoded in the UI), adding a new register to a Registry requires only seeding the appropriate `G2PRegisterSchema`, `G2PRegisterSection`, and `G2PRegisterUITab` metadata rows — not redeploying the frontend. This is a key design principle of [[source-gitbook-products-registry-registry-design-readme]].

**Dependency contract:** Host applications must supply `react ^19.2.3`, `react-dom`, `@reduxjs/toolkit ^2.11.2`, `react-redux ^9.2.0`, `zod ^4.3.6`, `i18next ^25.6.2`, and `react-i18next ^16.5.0` as peer dependencies. The library itself bundles only `json-edit-react` as a direct runtime dependency.

## Related concepts

- [[concept-registry-vs-register]] — each Register has its own `SectionConfig` schemas stored in the registry metadata tables (`G2PRegisterSchema`, `G2PRegisterSection`, `G2PRegisterUITab`); the Staff Portal API serves these to the frontend per Register.
- [[comparison-registry-gen2-architecture]] — the widget library sits in the frontend layer of the Gen2 system, consumed by the Staff Portal UI which in turn calls the Staff Portal API.
