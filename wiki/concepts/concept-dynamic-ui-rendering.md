---
title: Dynamic UI Rendering via Widget Library
type: concept
slug: concept-dynamic-ui-rendering
sources:
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/.env.example
related:
  - entity-openg2p-registry-gen2-ui-widgets
  - entity-openg2p-registry-gen2-staff-portal-ui
  - source-gitbook-products-registry-registry-features-dynamic-ui-rendering
  - source-gitbook-products-registry-registry-design-ui-engineering-design-registry-ui-widget-library
  - source-gitbook-products-registry-registry-design-ui-engineering-design-widget-reference
  - source-gitbook-products-registry-registry-features-registry-intake
  - source-gitbook-products-registry-registry-design-dynamic-languages
  - concept-metadata-driven-extensibility
  - concept-change-management
  - comparison-registry-gen2-architecture
  - comparison-registry-api-surfaces
tags: [ui, widgets, dynamic-forms, json-schema, react, registry, frontend]
created: 2026-05-02
updated: 2026-05-02
confidence: high
---

## Definition

The OpenG2P Registry platform generates UI forms at runtime by reading JSON schema configurations from the `g2p_register_schemas` metadata table, rather than shipping hardcoded screens per register type. The `@openg2p/registry-widgets` TypeScript/React library — published from [[entity-openg2p-registry-gen2-ui-widgets]] — is the execution engine: it resolves a widget name from an extensible Widget Registry, renders the matching React component from a `WidgetConfig` JSON object, manages per-widget Redux state (value, errors, touched, loading), enforces Zod validation, and applies conditional show/hide or enable/disable rules. The schema hierarchy is `SectionConfig → PanelConfig[] → WidgetConfig[]`. A dual-panel `SectionBuilder` component lets form designers author or edit these schemas visually without hand-writing JSON. Host applications supply only the schema; no widget library code changes are required to support new form layouts or new registers.

## Where it appears

- [[entity-openg2p-registry-gen2-ui-widgets]] — the `@openg2p/registry-widgets` npm package (v1.1.0-dev.2, MPL-2.0): 20 pre-built widgets, `WidgetProvider` context, `WidgetRenderer` resolver, `SectionBuilder` authoring tool, `JSONEditorPanel`, `useBaseWidget` hook, `createWidgetStore` Redux factory. Published as CommonJS + ESM + TypeScript declarations.
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — the Registry Staff Portal UI (Next.js 16 / React 19) is the primary host application. It depends on `@openg2p/registry-widgets` v1.1.0-dev.2 for all registry intake and record management forms, and the `SectionBuilder` for schema authoring.
- [[source-gitbook-products-registry-registry-features-dynamic-ui-rendering]] — describes the platform capability: UI components interpret schema definitions, grouping rules, and column spans to generate forms without custom screens per register.
- [[source-gitbook-products-registry-registry-design-ui-engineering-design-registry-ui-widget-library]] — documents the layered architecture (Application → Widget Registry → Widget Components → Core Hooks → Redux State → Utilities) and the plugin-driven extension model.
- [[source-gitbook-products-registry-registry-design-ui-engineering-design-widget-reference]] — comprehensive developer reference for all 20 widget config keys, data-source shapes, conditional expression syntax, and format options.
- [[source-gitbook-products-registry-registry-features-registry-intake]] — specifies Registry Intake as the primary workflow that uses dynamic forms for record creation and onboarding.
- [[source-gitbook-products-registry-registry-design-dynamic-languages]] — specifies how admins can add UI languages and upload translation files post-deployment without rebuilding the Docker image.

## Variants and decisions

- **Custom widget registration**: The Widget Registry accepts programmatic registration of new widget components by name, enabling host applications to extend the library without forking it. Custom widgets must implement the `useBaseWidget` hook contract to participate in the Redux state slice. The tradeoff is flexibility vs. the risk of widget implementations that diverge from the platform's state model.
- **SectionBuilder vs programmatic schema generation**: The `SectionBuilder` visual tool is suited for form designers and operators working on individual registers. For deployments with many registers or migration from a spreadsheet-based spec, programmatic JSON schema generation will be more efficient than the visual builder.
- **Geo-hierarchy cascading dropdowns**: The library ships built-in support for geo-hierarchy cascading dropdowns (country → region → district). Implementations with non-standard or asymmetric administrative hierarchies must configure the data source shape carefully, as the built-in widget assumes a specific tree structure.
- **Peer dependency pinning**: The library requires exact peer dependency version ranges (`react` ^19.2.3, `@reduxjs/toolkit` ^2.11.2, `zod` ^4.3.6, `i18next` ^25.6.2). Host applications must align or face runtime conflicts. The use of React 19 and Tailwind CSS v4 by the Staff Portal UI implies these are the intended minimum environment.

## Related concepts

- [[concept-metadata-driven-extensibility]] — form schemas stored in `g2p_register_schemas` are the metadata that this rendering engine interprets; the two concepts are inseparable in practice.
- [[concept-change-management]] — form submissions from the Staff Portal UI are submitted as change requests or intake form submissions, entering the change management lifecycle after the form state is serialised and sent to the Staff Portal API.
