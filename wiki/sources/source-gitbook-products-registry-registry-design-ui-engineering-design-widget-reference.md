---
title: Widget Reference — @openg2p/registry-widgets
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
  - forms
  - frontend
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: e862fce78db9774ffd7ac309932ad7de3a6aa9a0778449f26b4fb890182f2da2
---
## Origin

GitBook page at `products/registry/registry/design/ui-engineering-design/widget-reference.md` in the OpenG2P documentation repository, documenting the `@openg2p/registry-widgets` npm library.

## Summary

The source is a comprehensive developer reference for `@openg2p/registry-widgets`, a React component library that renders dynamic forms from JSON configuration objects. It covers 20 pre-built widgets across input, selection, layout, display, and table categories; a Redux-based centralised form state managed via the `useBaseWidget` hook; dot-notation `widget-data-path` bindings (single or multi-path); built-in validation rules plus Zod schema support; conditional show/hide and enable/disable logic driven by an operator-based condition DSL; static, API, and schema-reference data sources for selection widgets; formatting options for text, number, currency, date/datetime, and phone; a sections-and-panels layout system rendered through `SectionsContainer`; i18n with automatic locale-file discovery; and an extension mechanism for registering custom widgets via `widgetRegistry.register`.

## Key claims

- The library exposes a `WidgetProvider` (wrapping a Redux store created by `createWidgetStore`) as the required root component; all widgets read and write state through Redux.
- Every widget is configured by a JSON object whose required fields are `widget` (type name), `widget-id` (unique identifier within the form), and optionally `widget-type` (`"input"`, `"layout"`, `"table"`, `"group"`).
- `widget-data-path` accepts either a string (single binding) or an object mapping local keys to paths (multi-path binding); dot-notation addresses nested data.
- The `useBaseWidget` hook is the single integration point for all widgets; it returns `value`, `formattedValue`, `error`, `touched`, `loading`, `isVisible`, `isEnabled`, `onChange`, `onBlur`, `setError`, `getFieldValue`, `dataSourceOptions`, and `config`.
- Built-in validation covers `required`, `minLength`/`maxLength`, `min`/`max`, `pattern`/`patternMessage`, `validationType` (`email`, `phone`, `url`), and arbitrary Zod schemas via `zodSchema`.
- Conditional logic is declared in `widget-data-options` with an `action` (`show`/`hide`/`enable`/`disable`) and a `condition` object (`field`, `operator`, `value`); supported operators are `equals`, `notEquals`, `notEmpty`, `empty`, `greaterThan`, `lessThan`, `contains`, `notContains`.
- Data sources for selection widgets (`select`, `radio`, `checkbox`) support three types: `static` (inline options array), `api` (resolved by a host-supplied `dataSourceRequestHandler` called with `service`, `endpoint`, `method`, `params`, `options`), and `schema` (path into data passed to `WidgetProvider`).
- API data sources support a `dependsOn` field (data-path or widget-id) that triggers a reload when the referenced field changes.
- The 20 built-in widget names are: `text`, `textarea`, `number`, `currency`, `phone`, `date`, `datetime`, `file`, `select`, `radio`, `checkbox`, `boolean`, `array-widget`, `iterable-accordion`, `display`, `profile`, `table`, `simple-table`, plus `header-section` and `scores-display`.
- `SectionsContainer` expects a `sections` array (not a `schema` object) as its prop.
- i18n translations are auto-discovered from standard locale paths (`/public/locales/{language}.json`, etc.) without explicit configuration; the library falls back to English defaults.
- Custom widgets are registered with `widgetRegistry.register({ widget: '<name>', component: ReactComponent })` and are then usable in any JSON config by that name.

## Terminology introduced

- **`@openg2p/registry-widgets`** — the npm package providing the widget library for OpenG2P Registry UI forms.
- **`WidgetProvider`** — the required React context/store provider that wraps an application using the library.
- **`createWidgetStore`** — factory function that creates the Redux store required by `WidgetProvider`.
- **`WidgetRenderer`** — component that accepts a single widget config object and renders the appropriate widget.
- **`SectionsContainer`** — component that renders a full sections-and-panels form layout from a `sections` array.
- **`useBaseWidget`** — React hook that all widgets (built-in and custom) must call to connect to Redux state, data binding, validation, and conditional logic.
- **`widget-data-path`** — config key specifying the dot-notation Redux-state path(s) a widget binds to.
- **`widget-data-options`** — config key used for conditional logic (show/hide/enable/disable) and widget-specific options (e.g., `minDate`/`maxDate` for date widgets).
- **`widget-data-source`** — config key specifying a static, API, or schema data source for selection widgets.
- **`dataSourceRequestHandler`** — host-provided async function passed to `WidgetProvider` that resolves API data-source calls.
- **`widgetRegistry`** — singleton plugin registry mapping widget names to React components.
- **`BaseWidgetConfig`** — TypeScript interface defining the shape of a widget configuration object.
- **`initI18n`** — optional library function to explicitly initialise i18next with language resources.

## Cross-references

- OpenG2P Registry (the product this widget library is part of)
- Social Registry (likely consumer of registry-widgets for intake and case-review forms)
- RegistryView, CRView, IntakeForm — named rendering modes mentioned in the document introduction that determine how sections/panels are displayed
- Redux Toolkit (`@reduxjs/toolkit`) and React Redux — peer dependencies
- Zod — peer dependency used for schema-based validation
- i18next / react-i18next — peer dependencies for internationalisation

## Notes for synthesis

- The document is truncated at the internationalization section ("All methods below ar…"); override methods for i18n are not captured.
- There is a self-noted inconsistency in the `SectionsContainer` API: the "Using sections and panels" example passes `sections={uiSchema.sections}` (array), while the advanced patterns section passes `schema={{ sections: [steps[currentStep]] }}` (object with `schema` prop) — the inline note in the code says `SectionsContainer` expects `sections`, suggesting the `schema` prop form in the advanced example may be stale or incorrect.
- The document lists `header-section` and `scores-display` as two of the 20 pre-built widgets in the introduction but provides no dedicated reference sections for them.
- `RegistryView`, `CRView`, and `IntakeForm` rendering modes are mentioned in the intro but not documented in the body; a separate source likely covers them.
- No information is given on the actual npm package version, repository location, or release cadence.
