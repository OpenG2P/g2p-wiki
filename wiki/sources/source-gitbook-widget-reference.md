---
title: "Widget Reference: @openg2p/registry-widgets"
type: source
slug: source-gitbook-widget-reference
sources:
  - gitbook/products/registry/registry/design/ui-engineering-design/widget-reference.md
related: []
tags:
  - registry
  - ui
  - frontend
  - react
  - forms
  - widgets
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/design/ui-engineering-design/widget-reference.md`, part of the OpenG2P Registry UI Engineering Design documentation.

## Summary

This document is the authoritative reference for `@openg2p/registry-widgets`, a React component library that renders dynamic forms from JSON configuration objects. It covers the full lifecycle of a widget: installation and Redux store setup, the `BaseWidgetConfig` interface that every widget implements, data binding via dot-notation `widget-data-path` (single string or multi-path object), built-in and Zod-based validation, conditional show/hide/enable/disable logic driven by field-value operators, three data source types (static, API, schema), formatting options per widget type (date, number, currency, text, phone), a catalogue of 20 pre-built widgets across input/selection/layout/display/table categories, a plugin registration mechanism for custom widgets, i18n with automatic locale-file discovery, and multi-step form patterns.

## Key claims

- The library provides 20 pre-built widgets; state is managed via Redux (`@reduxjs/toolkit`); the entry point is `WidgetProvider` wrapping the application with a `createWidgetStore()` store.
- Every widget is configured by a JSON object conforming to `BaseWidgetConfig`; the three mandatory fields are `widget` (type name), `widget-id` (unique identifier), and `widget-type` (`"input"` | `"layout"` | `"table"` | `"group"`).
- `widget-data-path` accepts either a plain string (single path) or a keyed object (multi-path); the `useBaseWidget` hook resolves the path(s) against Redux state and returns `value`, `formattedValue`, `error`, `touched`, `loading`, `isVisible`, `isEnabled`, `onChange`, `onBlur`, and helpers.
- Validation supports built-in rules (`required`, `minLength`, `maxLength`, `min`, `max`, `pattern`), predefined types (`email`, `phone`, `url`), and arbitrary Zod schemas via `widget-data-validation.zodSchema`.
- Conditional logic is expressed in `widget-data-options` with an `action` (`show` | `hide` | `enable` | `disable`) and a `condition` object (`field`, `operator`, `value`); supported operators are `equals`, `notEquals`, `notEmpty`, `empty`, `greaterThan`, `lessThan`, `contains`, `notContains`.
- Data sources for selection widgets are declared in `widget-data-source` with `type` of `static` (inline options array), `api` (service + endpoint, delegated to a host-provided `dataSourceRequestHandler`), or `schema` (path into `WidgetProvider.schemaData`); API sources support `dependsOn` to reload on another field's change.
- The API data source model is a delegation pattern: widgets call a host-injected `dataSourceRequestHandler(service, endpoint, method, params, options)` function; the host is responsible for mapping `service`/`endpoint` to actual URLs.
- Layout is composed via sections → panels → widgets; `SectionsContainer` accepts a `sections` array (not a `schema` wrapper object) and is the primary container for multi-panel forms.
- Custom widgets are registered via `widgetRegistry.register({ widget: 'name', component: ReactComponent })`; all registered widgets are available to `WidgetRenderer`.
- The i18n system auto-discovers locale files from paths such as `/public/locales/{language}.json` and falls back to built-in English strings; no explicit configuration is required if files are in a standard location.
- `SectionsContainer` in the multi-step and validation-on-submit examples takes a `sections` prop (array), not a `schema` prop — an inline note flags this as corrected developer guidance.
- `RegistryView`, `CRView`, and `IntakeForm` are named as rendering contexts for section/panel layouts (referenced in the document introduction but not fully detailed in the visible content).

## Terminology introduced

- **`@openg2p/registry-widgets`** — the npm package containing the OpenG2P Registry UI widget library.
- **`BaseWidgetConfig`** — the TypeScript interface every widget configuration object must implement.
- **`widget-data-path`** — the dot-notation path (or keyed object of paths) that binds a widget to Redux form state.
- **`useBaseWidget`** — the React hook that all widgets call to receive value, error, visibility, and change handlers from Redux.
- **`widgetRegistry`** — the plugin registry that maps widget name strings to React components; custom widgets must be registered here before use.
- **`WidgetProvider`** — the React context provider that supplies the Redux store and optional `schemaData`/`dataSourceRequestHandler` to all descendant widgets.
- **`WidgetRenderer`** — the component that resolves a widget name from the registry and renders the matching component.
- **`SectionsContainer`** — the layout component that renders an array of section objects, each containing panels of widgets.
- **`dataSourceRequestHandler`** — a host-injected async function that fulfils API data source requests on behalf of widgets.
- **`widget-data-options`** — the config field used to express conditional show/hide/enable/disable logic.
- **`widget-data-source`** — the config field that declares where a selection widget's options come from (static, api, or schema).
- **`widget-data-format`** — the config field controlling display and input formatting (dates, numbers, currency, text masks, etc.).
- **`iterable-accordion`** — a group widget that renders a repeating set of complex objects in collapsible accordion panels.
- **`array-widget`** — a group widget that renders a dynamic list of simple repeated values.
- **`RegistryView` / `CRView` / `IntakeForm`** — named rendering modes for section/panel containers in the Registry UI.
- **`scores-display`** — one of the 20 pre-built widgets, listed alongside `header-section` as non-obvious named widgets.

## Cross-references

- OpenG2P Registry module (the consumer of this widget library)
- Social Registry UI (implied consumer of `RegistryView` and `IntakeForm` rendering modes)
- Redux / `@reduxjs/toolkit` (external peer dependency for state management)
- Zod (external peer dependency for schema-based validation)
- i18next / react-i18next (external peer dependencies for internationalization)

## Notes for synthesis

- The document introduction names `RegistryView`, `CRView`, and `IntakeForm` as distinct rendering contexts but does not elaborate on them in the visible content; an entity page for the Registry UI should investigate these three contexts further.
- A minor API inconsistency is flagged inline: `SectionsContainer` expects a `sections` array prop directly, but the multi-step form code example passes `schema={{ sections: [...] }}` before a corrective note. Synthesis should treat the `sections` prop as canonical.
- The `dataSourceRequestHandler` delegation pattern is architecturally significant: the widget library is intentionally decoupled from HTTP transport, relying on the host application to provide all API wiring. This should be captured in any entity page for the Registry UI.
- The document is truncated at the Internationalization override methods section; the full i18n API surface (manual `initI18n` options, namespace configuration, etc.) may be incomplete.
- No version number for `@openg2p/registry-widgets` is cited; the entity page should look for this in `raw/repos/` package metadata.
