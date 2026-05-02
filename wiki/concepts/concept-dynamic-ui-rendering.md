---
title: Dynamic UI Rendering
type: concept
slug: concept-dynamic-ui-rendering
sources:
  - raw/gitbook/products/registry/registry-features/dynamic-ui-rendering.md
  - raw/gitbook/products/registry/registry-design/ui-engineering-design/registry-ui-widget-library.md
  - raw/gitbook/products/registry/registry-design/ui-engineering-design/widget-reference.md
  - raw/gitbook/products/registry/registry-features/registry-intake.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/docs/section-builder-design.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/package.json
related:
  - entity-openg2p-registry-gen2-ui-widgets
  - entity-openg2p-registry-gen2-staff-portal-ui
  - source-gitbook-products-registry-registry-features-dynamic-ui-rendering
  - source-gitbook-products-registry-registry-design-ui-engineering-design-registry-ui-widget-library
  - source-gitbook-products-registry-registry-design-ui-engineering-design-widget-reference
  - source-gitbook-products-registry-registry-features-registry-intake
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisteruitab
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregistersection
  - concept-metadata-driven-extensibility
  - concept-change-management
  - comparison-registry-gen2-platform-architecture
tags:
  - dynamic-ui
  - json-schema
  - forms
  - widgets
  - react
  - registry-frontend
created: 2026-05-02
updated: 2026-05-02
confidence: high
---

## Definition

The OpenG2P Registry generates data-entry and display forms at runtime by reading JSON schema configurations stored in platform metadata tables, rather than requiring custom screens per register type. UI components — implemented as a TypeScript React library (`@openg2p/registry-widgets`) — interpret `SectionConfig`, `PanelConfig`, and `WidgetConfig` objects to assemble forms dynamically. Staff Portal operators see rendered forms that reflect the current schema without any code deployment; form structure changes are made by editing JSON configuration in the database or via the SectionBuilder authoring tool. The library ships 20 pre-built widget types covering input, selection, layout, display, and tab scenarios, and exposes a plugin registration mechanism for custom widgets.

## Where it appears

- [[entity-openg2p-registry-gen2-ui-widgets]] — the `@openg2p/registry-widgets` npm package (v1.1.0-dev.2); defines the `SectionConfig` / `PanelConfig` / `WidgetConfig` TypeScript schema hierarchy, renders 20 pre-built widgets, manages Redux state per widget, provides the `SectionBuilder` visual authoring tool and `JSONEditorPanel`
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — the Next.js 16 / React 19 Staff Portal UI; consumes `@openg2p/registry-widgets` as a dependency; all registry form views are rendered through the widget library
- [[source-gitbook-products-registry-registry-features-dynamic-ui-rendering]] — feature documentation: forms generated at runtime from JSON schema, no custom screens required per register
- [[source-gitbook-products-registry-registry-design-ui-engineering-design-registry-ui-widget-library]] — architecture description: layered plugin-driven design (Application → Widget Registry → Widget Components → Core Hooks → Redux → Utilities), dual-panel SectionBuilder, Zod validation, i18next internationalisation
- [[source-gitbook-products-registry-registry-design-ui-engineering-design-widget-reference]] — developer reference: all 20 widget types, full `WidgetConfig` key contract, data-source patterns, conditional visibility expressions
- [[source-gitbook-products-registry-registry-features-registry-intake]] — intake forms use the same JSON-configured widget system to dynamically assemble data-entry forms at runtime without hardcoded form definitions
- [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisteruitab]] — the `G2PRegisterUITab` model that stores tab definitions; the Staff Portal UI reads these to construct the tab bar
- [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregistersection]] — the `G2PRegisterSection` model that stores section definitions; sections are the primary unit of modification in change requests

## Variants and decisions

**Built-in widget set vs. custom widget registration** — The library provides 20 pre-built widgets covering the most common field types. Host applications can register additional widget components by name via the Widget Registry without forking the library. The tradeoff is that custom widgets must be maintained separately and upgraded in lockstep with the library's peer dependency requirements (React 19, Redux Toolkit 2.x, Zod 4.x).

**Visual authoring vs. direct JSON editing** — Form schemas can be authored visually using the dual-panel SectionBuilder tool (which provides a live-updating JSON editor on one side and a tree-and-property editor on the other), or edited directly as raw JSON through the `JSONEditorPanel` standalone component. Both paths produce and consume identical `SectionConfig` objects; no information is lost between paths.

**Conditional visibility and enablement** — `widget-condition` config entries allow show/hide or enable/disable expressions that reference other field values. This enables complex form logic (e.g., "show livestock section only if farm type includes livestock") without custom code. The expression syntax and evaluation engine are not fully specified in available sources; implementers should verify capabilities against the widget reference.

**Data source binding** — Widget data sources can be static arrays, REST API endpoint URLs, or schema references. This allows dropdowns and pickers to pull from live reference-data APIs (configured via `widget-data-source` in the `WidgetConfig`) without rebuilding the form schema. The master data service (`MASTERDATA_BACKEND_API_URL`) is the primary source for live reference data in the Staff Portal UI.

**State management contract** — The library owns Redux state for each rendered widget (value, errors, touched flag, loading flag, data-source options). Host applications must wrap widget subtrees in `WidgetProvider` with a store created by `createWidgetStore()`. This is a mandatory integration constraint — forms will not function correctly outside a `WidgetProvider` context.

## Related concepts

- [[concept-metadata-driven-extensibility]] — the JSON schemas that drive form rendering are stored in platform metadata tables seeded at install time
- [[concept-change-management]] — sections rendered by the widget library are the primary unit of change request modification; the `G2PRegisterSection` classification determines which sections appear in which tabs
