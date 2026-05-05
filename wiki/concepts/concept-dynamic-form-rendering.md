---
title: Dynamic Form Rendering via JSON UI Schema
type: concept
slug: concept-dynamic-form-rendering
sources:
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/docs/section-builder-design.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/docs/jsoneditor-usage.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/.env.example
  - raw/gitbook/products/registry/registry-design/ui-engineering-design/registry-ui-widget-library.md
  - raw/gitbook/products/registry/registry-design/ui-engineering-design/widget-reference.md
related:
  - entity-openg2p-registry-gen2-ui-widgets
  - entity-openg2p-registry-gen2-staff-portal-ui
  - source-gitbook-products-registry-registry-design-ui-engineering-design-registry-ui-widget-library
  - source-gitbook-products-registry-registry-design-ui-engineering-design-widget-reference
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregistersection
  - source-gitbook-products-registry-registry-design-dynamic-languages
  - concept-registry-change-management
tags:
  - registry
  - ui
  - forms
  - json-schema
  - widgets
  - frontend
created: 2026-05-05
updated: 2026-05-05
confidence: high
---

## Definition

Dynamic Form Rendering in OpenG2P Registry Gen2 is the mechanism by which all data-entry and display forms in the Staff Portal are driven declaratively by JSON UI schema objects rather than hardcoded component trees. The `@openg2p/registry-widgets` library receives a `SectionConfig` JSON object — which hierarchically describes panels, widgets, validation rules, data bindings, visibility conditions, and data sources — and renders the corresponding interactive form at runtime. Because these schemas are stored in the database (the `g2p_register_sections` metadata table), operators can reconfigure register forms post-deployment without rebuilding Docker images or redeploying the application. A built-in `SectionBuilder` dual-panel tool allows admins to author and edit schemas visually or as raw JSON.

## Where it appears

- [[entity-openg2p-registry-gen2-ui-widgets]] — the `@openg2p/registry-widgets` npm library (v1.1.0-dev.2); canonical implementation of the rendering engine, including `WidgetRenderer`, `WidgetProvider`, `SectionBuilder`, `JSONEditorPanel`, the `useBaseWidget` hook, Redux state slice, Zod validation, i18n support, and 20 pre-built widget components. Published under MPL-2.0.
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — the Staff Portal web application (Next.js 16, React 19); declares `@openg2p/registry-widgets` v1.1.0-dev.2 as a dependency and uses it to render all registry management and data-entry views.
- [[source-gitbook-products-registry-registry-design-ui-engineering-design-registry-ui-widget-library]] — GitBook design document describing the layered plugin-driven architecture (Application → Widget Registry → Widget Components → Core Hooks → Redux State Management → Utilities) and the programmatic widget registration model.
- [[source-gitbook-products-registry-registry-design-ui-engineering-design-widget-reference]] — comprehensive developer reference documenting all 20 built-in widgets, the full `SectionConfig`/`PanelConfig`/`WidgetConfig` schema, and the `useBaseWidget` return shape.
- [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregistersection]] — documents the server-side `g2p_register_sections` metadata table where section/widget configurations are stored and from which the Staff Portal API serves them to the frontend.

## Variants and decisions

**Static vs dynamic data sources**
The `widget-data-source` config field accepts three forms: a static array (fixed enumeration), an API endpoint reference (populated at render time from a backend lookup), or a schema reference. Geo-hierarchy cascading dropdowns are a special case that chains multiple API calls in dependency order. Implementers choose the form based on whether the options are stable at design time or must be fetched at runtime.

**Validation approach**
Validation is declared in `widget-data-validation` as built-in rules (`required`, `min`, `max`, `regex`) and an optional `zodSchema` string for arbitrary cross-field logic. The library evaluates Zod schemas at runtime, allowing complex validation without forking the library. Simple constraints use the built-in rules; cross-field conditional validation uses Zod.

**Extensibility via Widget Registry**
The Widget Registry layer accepts programmatic registration of new widget components by name. Host applications add custom widgets at library initialisation without forking. Domain-specific registry products (Farmer Registry, NSR) can therefore introduce domain-tuned widgets by registering them in the host application's startup code.

**Schema authoring via SectionBuilder**
`SectionBuilder` provides a dual-panel interface: a JSON tree editor (left panel, powered by `json-edit-react`) and a visual tree-and-property editor (right panel) with two-way synchronisation. Implementers who prefer structured visual editing use the right panel; those who prefer direct JSON use the left. Both views reflect the same `SectionConfig` object and surface validation errors inline.

**Conditional rendering**
Widget visibility and enable/disable state is governed by `widget-condition` expressions that reference other widget values by `widget-id`. This allows progressive-disclosure form layouts without custom code. Conditional logic is evaluated on every change to the Redux state slice, keeping the visible form surface consistent with the current data state.

**Internationalisation**
All widget labels and messages pass through an `i18next`-backed `useWidgetTranslation` hook. The Staff Portal UI extends this with the `next-intl` library and a `DEFAULT_LOCALE` environment variable. The `SectionBuilder` design for dynamic language management is described in [[source-gitbook-products-registry-registry-design-dynamic-languages]], which specifies how admins can upload translation files post-deployment without a Docker rebuild.

## Related concepts

- [[concept-registry-change-management]] — form submissions from the widget system are submitted as change requests to the registry backend via the Staff Portal API; the dynamic forms are the data-entry surface for the change request lifecycle.
