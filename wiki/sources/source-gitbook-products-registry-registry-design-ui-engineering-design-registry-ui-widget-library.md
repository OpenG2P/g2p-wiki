---
title: Registry UI Widget Library
type: source
slug: >-
  source-gitbook-products-registry-registry-design-ui-engineering-design-registry-ui-widget-library
sources:
  - >-
    gitbook/products/registry/registry/design/ui-engineering-design/registry-ui-widget-library.md
related: []
tags:
  - registry
  - ui
  - frontend
  - react
  - widgets
  - forms
  - schema-driven
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 5fb7970c456bebd60c73f57e4390e4583e54f7888f6c6ad4b1b47bb038c4387c
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/ui-engineering-design/registry-ui-widget-library
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/ui-engineering-design/registry-ui-widget-library.md`, part of the OpenG2P Registry product documentation under UI engineering design.

## Summary

The Registry UI Widget Library (`@openg2p/registry-widgets`) is a TypeScript/React 19/Redux Toolkit package that transforms JSON UI schemas into fully functional registry forms. It provides a three-layer Section → Panel → Widget layout model with three render modes: `RegistryView` (per-section edit with old/new change sets), `CRView` (read-only change-request review with audit trail), and `IntakeForm` (multi-section accordion intake with draft/locked state). The library ships 22 built-in widgets covering standard inputs, geo hierarchy, document slots, register lookup, ID authentication, scores, and header display, with a plugin registry for custom additions. Host applications supply their own API handler, translation function, and theme; the library manages Redux state, event-bus cascade, conditional logic, and validation internally.

## Key claims

- Package name is `@openg2p/registry-widgets`; built with TypeScript, React 19, and Redux Toolkit.
- Schema layout hierarchy is Section → Panel → Widget; sections are independently editable containers with optional supporting documents and column span.
- Three render modes exist on `SectionsContainer` / `SectionRenderer`: `RegistryView`, `CRView`, and `IntakeForm`.
- `widget-data-path` supports both a single dot-notation path and a map of logical keys to store paths (multi-path binding); widgets like `geo-hierarchy`, `profile`, `header-section`, and `id-authentication` use multi-path.
- The geo-hierarchy widget separates write path (`value` → deepest level ID) from read path (`hierarchy` → hydration JSON) via multi-path binding.
- Option widgets load data from static schema options, host API via `dataSourceRequestHandler`, or internal `schemaData` references; dependent loading uses `dependsOn` and `widget-cascade` event bus.
- Internationalization is host-owned: a `t` function is passed to `WidgetProvider`; `translateUISchema` / `translateWidgetConfig` / `translatePanelConfig` resolve label and option keys before render.
- Conditional logic (`widget-data-options`) supports `show`, `hide`, `enable`, `disable`, and `require` actions with operators including `equals`, `notEquals`, `notEmpty`, `empty`, `greaterThan`, `lessThan`, `contains`, `notContains`.
- 22 default widgets across input, selection/lookup, display/identity, table, and domain categories.
- Validation supports built-in rules (required, pattern, min/max), `validationType` (email, phone, url), and Zod schemas via `widget-data-validation.zodSchema`.
- Section save callbacks receive structured old/new value snapshots; dirty tracking and cancel/revert are built in.
- `SectionBuilder`, `VisualBuilderPanel`, `JSONEditorPanel`, `SectionTree`, and `PropertyEditor` are provided for schema authoring during development.
- Redux store is the single source of truth for form values, errors, touched state, loading, and data-source options.
- Architecture Miro board is referenced for visual overview (not reproduced here).

## Terminology introduced

- **`@openg2p/registry-widgets`** — the npm package name for the Registry UI Widget Library.
- **Section → Panel → Widget** — the three-level layout hierarchy used by the library.
- **`RegistryView`** — render mode for viewing registry records with per-section edit and save producing old/new change sets.
- **`CRView`** — render mode for read-only change-request review with audit trail (createdBy, approvedBy, dates).
- **`IntakeForm`** — render mode for multi-section accordion intake with draft/locked state and structured submit payloads.
- **`widget-data-path`** — schema field that binds a widget to one or more Redux store paths; supports single dot-notation or a logical-key map.
- **multi-path binding** — a binding mode where a widget maps multiple logical keys to distinct store paths, used by `profile`, `geo-hierarchy`, `header-section`, and `id-authentication`.
- **`widget-cascade`** — event bus mechanism that clears or reloads child option widgets when a parent widget value changes.
- **`widget-data-options`** — schema field that encodes conditional show/hide/enable/disable/require logic.
- **`dataSourceRequestHandler`** — host-provided callback that the library calls for all API-backed option loading; keeps auth and CORS in the host app.
- **`widgetRegistry`** — plugin map from widget name strings to React components; extensible without changing core code.
- **`useBaseWidget`** — core hook encapsulating state, validation, conditions, data sources, and formatting for all widgets.
- **`SectionBuilder`** — development-time tooling for visually authoring UI schemas.
- **`scores-display`** — widget showing sorted computed scores (type, value, time, triggering CR) for a registry record.
- **`id-authentication`** — widget that initiates OIDC/provider authentication and displays status, expiry, and foundational ID.
- **`register-lookup`** — widget for paginated search of another register to store a linked record ID.
- **`geo-hierarchy`** — widget providing cascading geographic-level selects with optional multi-column layout.

## Cross-references

- OpenG2P Registry staff portal (consumer of the widget library for intake, change-request, and register-view flows)
- OpenG2P Registry change-request and approval flows (CRView integrates with these backend workflows)
- Redux Toolkit (state management dependency)
- React 19 (UI framework dependency)
- Zod (peer dependency for schema-based validation)
- react-i18next (example i18n provider compatible with the host `t` pattern)
- MOSIP / foundational ID provider (referenced implicitly via `id-authentication` widget's OIDC auth flow)
- Geo hierarchy / administrative division data API (consumed by the `geo-hierarchy` widget via host `dataSourceRequestHandler`)

## Notes for synthesis

- The library is described entirely in documentation prose; no package.json, source files, or OpenAPI spec is present in this source. Confidence in specific widget names and schema fields is high (directly stated), but internal implementation details are only visible from the code itself.
- The Miro board URL is embedded but not accessible from `raw/`; the architecture section summarises the diagram textually, so no information is lost.
- The source references "register-specific beneficiary data" and "program-specific schemas" without specifying which programs or registers — the entity synthesis pass should note this as an open area.
- `id-authentication` uses "OIDC/provider auth" — the specific OIDC provider (MOSIP e-Signet or similar) is not named here; cross-referencing with MOSIP integration docs would clarify.
- The distinction between `RegistryView` section-level saves (producing old/new change sets) and the backend CR pipeline is noted as an "integration point" but not fully specified — a flow page would be needed to document the full path.
