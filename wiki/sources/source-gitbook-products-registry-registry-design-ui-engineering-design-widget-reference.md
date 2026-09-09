---
title: 'Widget Reference: @openg2p/registry-widgets'
type: source
slug: >-
  source-gitbook-products-registry-registry-design-ui-engineering-design-widget-reference
sources:
  - >-
    gitbook/products/registry/registry/design/ui-engineering-design/widget-reference.md
related: []
tags:
  - registry
  - ui
  - widgets
  - frontend
  - forms
  - schema-driven
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: a776d4651f604a5ac487f52b17356b249a317e5faa6996382ca8ca126e5f26cd
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/ui-engineering-design/widget-reference
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/ui-engineering-design/widget-reference.md`, part of the OpenG2P Registry UI engineering design documentation.

## Summary

This document is the complete developer reference for `@openg2p/registry-widgets`, a React library that renders dynamic forms from JSON configurations for the OpenG2P Registry UI. The library ships 22 pre-built widgets covering text inputs, selection controls, date/time, file upload, geographic hierarchy, document slots, identity display, and table-based repeating rows. All widgets are driven by a shared `BaseWidgetConfig` JSON schema and a `useBaseWidget` hook that wires each widget into a Redux store for state (values, errors, touched, loading, data sources). Three section rendering modes — `RegistryView`, `CRView`, and `IntakeForm` — control editability, audit display, and form-level validation behaviour. API data sources, theming, and i18n are all host-provided; the library supplies the schema contract and extension points.

## Key claims

- The package name is `@openg2p/registry-widgets`; peer dependencies are **React 19**, **Redux Toolkit**, and **Zod 4**.
- There are exactly **22 default widgets**: `text`, `textarea`, `number`, `boolean`, `date`, `datetime`, `select`, `multi-select`, `radio`, `checkbox`, `file`, `phone`, `display`, `profile`, `table`, `dialog-table`, `header-section`, `scores-display`, `id-authentication`, `register-lookup`, `geo-hierarchy`, `docs`.
- The `widget` and `widget-id` properties are the only two required fields in every widget configuration object.
- `widget-data-path` accepts either a dot-notation string (single binding) or a key→path map (multi-path binding for composite widgets such as `profile`, `geo-hierarchy`, `id-authentication`, and `header-section`).
- API data sources are resolved through a **host-provided** `dataSourceRequestHandler` function injected into `WidgetProvider`; the library does not implement HTTP calls itself.
- `SectionsContainer` renders sections in three modes: `RegistryView` (view + optional per-section edit/save), `CRView` (change-request review with audit footer), and `IntakeForm` (accordion with full-form validate/submit handle).
- Conditional logic supports five actions — `show`, `hide`, `enable`, `disable`, `require` — and eight operators: `equals`, `notEquals`, `notEmpty`, `empty`, `greaterThan`, `lessThan`, `contains`, `notContains`.
- `widget-cascade` drives clear-on-change / reload-on-change for parent/child select relationships, with debounce support and a set of standard events (`widget:change`, `widget:blur`, `widget:focus`, `widget:reload`, `widget:clear`).
- `geo-hierarchy` requires `levelsEndpoint` and `valuesEndpoint` in its API data source config; it is not a plain options list. It stores the lowest-level selected value and optionally a full hierarchy JSON.
- `id-authentication` opens a provider login popup (or optional iframe overlay) and is wired via `widget-auth-config` with fields for `service`, `providerId`, `registerId`, `authenticateEndpoint`, `authenticateMethod`, and `useIframeOverlay`.
- Validation supports built-in rules (`required`, `minLength`, `maxLength`, `min`, `max`, `pattern`), predefined types (`email`, `phone`, `url`), and inline Zod schema instances.
- i18n is **host-provided**; the library supplies `translateUISchema`, `translateWidgetConfig`, and `translatePanelConfig` helpers that pass string values through the host `t` function.
- Theme tokens are applied as CSS variables on the `WidgetProvider` root; `defaultTheme` is exported for extension.
- `layout` widgets `array-widget`, `iterable-accordion`, and `simple-table` are explicitly noted as **not registered** in the current library; `table` / `dialog-table` are the supported repeating-row widgets.
- Custom widgets are registered via `widgetRegistry.register({ widget: '<name>', component: MyComponent })`; the library recommends using `useBaseWidget` inside custom widgets to stay consistent with Redux state, validation, and conditional logic.
- `SectionBuilder` / `VisualBuilderPanel` / `JSONEditorPanel` are development-time tools for authoring schemas.
- `dialog-table` conditional logic for column visibility/require evaluates against **row context**, not the top-level form store.

## Terminology introduced

- **`@openg2p/registry-widgets`** — the npm package providing the OpenG2P Registry form widget library.
- **`BaseWidgetConfig`** — the shared JSON schema type that every widget configuration must conform to.
- **`useBaseWidget`** — the foundational React hook that connects a widget to the Redux store (value, error, touched, loading, visibility, enablement, onChange, onBlur, data source options, getFieldValue).
- **`widgetRegistry`** — the singleton registry that maps widget name strings to React components; supports `register()` for custom widgets.
- **`WidgetProvider`** — the React context provider that supplies the Redux store, `dataSourceRequestHandler`, `t` function, and theme to all descendant widgets.
- **`SectionsContainer`** — the primary container component that renders section/panel/widget trees in one of three `mode` values.
- **`RegistryView`** — section mode for viewing registry records, with optional per-section edit/save.
- **`CRView`** — section mode for change-request review, including audit footer.
- **`IntakeForm`** — section mode for intake data collection; uses accordion layout and exposes a form handle.
- **`widget-data-path`** — the configuration key that binds a widget to one or more paths in the Redux widget store.
- **`dataSourceRequestHandler`** — host-implemented async function injected at the provider level to resolve API data source requests.
- **`widget-cascade`** — configuration block that declares parent widget listeners and drives clear/reload behaviour for child data sources.
- **`SectionBuilder`** — a development-time tooling component for visually authoring and editing widget schemas.
- **`geo-hierarchy`** — a widget type implementing cascading geographic location selects using `levelsEndpoint` and `valuesEndpoint` APIs.
- **`id-authentication`** — a widget type that initiates foundational ID provider authentication (e.g. eSignet) and displays authentication status fields.
- **`register-lookup`** — a widget type that searches another OpenG2P register and stores the selected record's internal ID.
- **`dialog-table`** — a table widget variant where rows are edited in a modal dialog, with optional `column-group` for dialog field grouping.
- **`header-section`** — a composite display widget showing record summary (image, name, functional ID, status, scores, audit stamps).
- **`scores-display`** — a read-only widget that renders a list of computed score records (type, value, timestamp, triggering CR ID).
- **`docs`** — a widget type providing fixed named document upload slots in a three-column layout.
- **`profile`** — an identity strip composite widget binding image, name, and ID via multi-path `widget-data-path`.
- **`translateUISchema`** / **`translateWidgetConfig`** / **`translatePanelConfig`** — library helpers that pass widget schema string values through a host-provided `t` function for i18n.

## Cross-references

- OpenG2P Registry (the module this widget library serves)
- Registry Staff Portal (the UI application consuming these widgets)
- eSignet / MOSIP (referenced as identity authentication provider in `id-authentication` widget config)
- Change Request (CRView mode and `dialog-table` row change markers are designed for CR review workflows)
- Completion Score / PMT Score (referenced in `header-section` and `scores-display` widget data paths)
- Geo hierarchy / master-data service (the API service powering `geo-hierarchy` widget)
- Supporting Documents (section-level document upload and `docs` widget)

## Notes for synthesis

- The document explicitly notes that `array-widget`, `iterable-accordion`, and `simple-table` are **not** in the current library despite possibly being referenced elsewhere in documentation; entity/concept pages about Registry UI should not assume these are available.
- The `widget-data-path` namespace prefix `register-id` appears throughout examples (e.g. `register-id.full_name`, `register-id.geo_lowest_level_value_id`) but is not explained as a concept in this document; its role in scoping values within the Redux store warrants clarification in an entity or concept page.
- The host-owned `dataSourceRequestHandler` abstraction is a significant architectural boundary: the library is deliberately decoupled from auth and HTTP specifics. Entity pages for the Registry Staff Portal should document how it implements this handler.
- The `id-authentication` widget's event-based handshake (browser events / `postMessage`, default event type `openg2p:oidc:success`) is a non-obvious integration pattern not explained in depth here; a flow page covering the authentication handshake would be valuable.
- No version number for the package is stated in the document body; the package.json in the repo is the authoritative source for the current version.
