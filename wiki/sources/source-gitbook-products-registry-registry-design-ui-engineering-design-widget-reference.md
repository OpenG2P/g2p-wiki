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
  - react
  - json-forms
  - frontend
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: e862fce78db9774ffd7ac309932ad7de3a6aa9a0778449f26b4fb890182f2da2
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/ui-engineering-design/widget-reference
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/ui-engineering-design/widget-reference.md`, part of the Registry UI Engineering Design documentation.

## Summary

This document is a comprehensive developer reference for `@openg2p/registry-widgets`, a React component library that renders dynamic forms from JSON configurations. The library ships 20 pre-built widgets (input, selection, layout, display, and table types), uses Redux for centralised form state, and binds widget values to data paths using dot-notation. Widgets are configured entirely via JSON objects (`BaseWidgetConfig`), with built-in support for validation rules (including Zod schemas), conditional show/hide and enable/disable logic, static and API-driven data sources, and input formatting (dates, numbers, currency, phone, text masking). The library is extensible: custom widgets are registered via a plugin registry and consume the `useBaseWidget` hook. Forms are structured as sections containing panels containing widgets, rendered through `SectionsContainer`, `RegistryView`, `CRView`, or `IntakeForm` host components.

## Key claims

- The library installs as `@openg2p/registry-widgets` and requires peer dependencies: `react`, `react-dom`, `@reduxjs/toolkit`, `react-redux`, `zod`, `i18next`, and `react-i18next`.
- Every widget is described by a `BaseWidgetConfig` JSON object with mandatory fields `widget` (type name), `widget-id` (unique identifier), and optionally `widget-type` (`input` | `layout` | `table` | `group`).
- Data binding uses `widget-data-path` as either a dot-notation string (single path) or an object of key-to-path pairs (multi-path binding).
- The `useBaseWidget` hook is the foundation for every widget; it exposes `value`, `formattedValue`, `error`, `touched`, `loading`, `isVisible`, `isEnabled`, `onChange`, `onBlur`, `setError`, `getFieldValue`, `dataSourceOptions`, and `config`.
- Widgets are registered in a plugin registry via `widgetRegistry.register({ widget, component })`; all default widgets are registered automatically on import.
- Validation supports built-in rules (`required`, `minLength`, `maxLength`, `min`, `max`, `pattern`, `validationType`), predefined types (`email`, `phone`, `url`), and arbitrary Zod schemas via `widget-data-validation.zodSchema`.
- Conditional logic is expressed in `widget-data-options` with an `action` (`show` | `hide` | `enable` | `disable`) and a `condition` object (`field`, `operator`, `value`); supported operators are `equals`, `notEquals`, `notEmpty`, `empty`, `greaterThan`, `lessThan`, `contains`, `notContains`.
- Data sources (`widget-data-source`) support three types: `static` (inline options array), `api` (calls a host-provided `dataSourceRequestHandler` with `service`, `endpoint`, `method`, `params`), and `schema` (references data passed to `WidgetProvider` via `schemaData`).
- API data sources support a `dependsOn` field (data-path or widget-id) to reload options when another field changes.
- The complete list of 20 pre-built widgets includes: `text`, `textarea`, `number`, `currency`, `phone`, `date`, `datetime`, `file`, `select`, `radio`, `checkbox`, `boolean`, `array-widget`, `iterable-accordion`, `display`, `profile`, `table`, `simple-table`, `header-section`, and `scores-display`.
- Forms use a sections-and-panels structure; `SectionsContainer` accepts a `sections` array prop (not a `schema` prop).
- The library supports i18n by automatically discovering translation JSON files from standard `locales/` paths in the host project; no configuration is required if files are placed at one of the documented paths.
- Custom widgets are created by implementing a React component that calls `useBaseWidget`, then registering it; the `useWidgetTranslation` hook gives custom widgets access to i18n.
- Redux store state (`WidgetRootState`) exposes `state.widget.errors` and `state.widget.values` for host applications to access form state at submit time.

## Terminology introduced

- **`@openg2p/registry-widgets`** — the npm package providing the registry UI widget library.
- **`BaseWidgetConfig`** — the TypeScript interface that every widget configuration object must satisfy.
- **`useBaseWidget`** — the React hook that all widgets (including custom ones) call to connect to form state, validation, visibility, and data binding.
- **`widgetRegistry`** — the plugin registry that maps widget name strings to React components.
- **`WidgetProvider`** — the React context provider that wraps the application; requires a Redux store and optionally accepts `schemaData` and `dataSourceRequestHandler`.
- **`SectionsContainer`** — the top-level form layout component that renders a sections-and-panels hierarchy; accepts a `sections` array.
- **`WidgetRenderer`** — lower-level component that renders a single widget or layout tree from a config object.
- **`widget-data-path`** — the dot-notation field that binds a widget to a location in the form data object; can be a string (single) or an object of key-to-path entries (multi-path).
- **`widget-data-source`** — the field specifying where a selection widget (select, radio, checkbox) loads its options from (`static`, `api`, or `schema`).
- **`widget-data-options`** — the field carrying conditional logic (show/hide/enable/disable rules) and widget-specific options like `minDate`/`maxDate`.
- **`dataSourceRequestHandler`** — a host-supplied async callback passed to `WidgetProvider` that fulfils API data-source requests; receives `(service, endpoint, method, params, options)`.
- **`createWidgetStore`** — factory function that creates the Redux store required by `WidgetProvider`.
- **`initI18n`** — optional function to initialise i18n with explicit language resources before rendering widgets.
- **`iterable-accordion`** — a group widget that renders repeated complex objects in a collapsible accordion UI.
- **`array-widget`** — a group widget that renders repeated simple values as an editable list.
- **`header-section`** — one of the 20 pre-built widgets (display category); details not expanded in this document.
- **`scores-display`** — one of the 20 pre-built widgets (display category); details not expanded in this document.

## Cross-references

- Registry UI (the host application that consumes `@openg2p/registry-widgets`)
- RegistryView, CRView, IntakeForm — Registry UI rendering modes that host `SectionsContainer`
- OpenG2P Social Registry — the registry product that owns this UI engineering design
- Master-data service — referenced as an example `service` value for API data sources

## Notes for synthesis

- The document is truncated at the Internationalization override-methods section; the full i18n override API and any content after it (Best Practices, Troubleshooting) is not captured in this source.
- The `SectionsContainer` usage note ("expects `sections` (array), not `schema`") appears in a code comment and contradicts an earlier usage example that passes `schema={{ sections: [...] }}`; this API inconsistency should be flagged when synthesising an entity page for the widget library.
- The document names `header-section` and `scores-display` as two of the 20 widgets in the introduction but does not include dedicated reference sections for them; their configuration interface is unknown from this source alone.
- No version number is given for the package; confidence in API stability is medium until a versioned source is found.
- The `profile` widget section has minimal documentation (no configuration detail beyond the generic pattern); further source material would be needed for a complete entity page.
