---
title: 'Widget Reference: @openg2p/registry-widgets'
type: source
slug: >-
  source-gitbook-products-registry-registry-design-ui-engineering-design-widget-reference
sources:
  - >-
    gitbook/products/registry/registry/design/ui-engineering-design/widget-reference.md
related:
  - entity-openg2p-staff-portal-ui
tags:
  - registry
  - ui
  - widgets
  - forms
  - react
  - frontend
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: e8eeefcb9ef9ac04a67925e0d11b204632e878bf6e3e18acff813105bfebdcb2
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/ui-engineering-design/widget-reference
---
## Origin

GitBook page at `products/registry/registry/design/ui-engineering-design/widget-reference.md` — the authoritative developer reference for the `@openg2p/registry-widgets` npm package.

## Summary

The document is a comprehensive developer reference for `@openg2p/registry-widgets`, a React component library that renders dynamic forms from JSON configuration objects. The library ships 20 pre-built widgets (input, selection, layout, display, and table categories), a Redux store for centralised form state, dot-notation data binding, built-in and Zod-based validation, conditional show/hide and enable/disable logic, static and API data sources, and i18n support. Forms are expressed entirely as JSON widget configs (no imperative React code required for standard cases), and the library exposes a plugin registry so host applications can register custom widgets. The reference also documents how the library integrates into host applications via `WidgetProvider` and a `dataSourceRequestHandler` callback, and how forms are laid out using sections and panels rendered by `SectionsContainer`.

## Key claims

- The package name is `@openg2p/registry-widgets` and it is installed via npm; peer dependencies include React, Redux Toolkit, react-redux, Zod, i18next, and react-i18next.
- Every widget is configured by a JSON object with at minimum `widget` (type name), `widget-id` (unique ID), and `widget-type` (`"input"`, `"layout"`, `"table"`, or `"group"`).
- Data binding uses `widget-data-path`: either a dot-notation string for single-value binding or a keyed object for multi-value binding (e.g., `{ firstName: "person.fname", lastName: "person.lname" }`).
- The `useBaseWidget` hook provides every widget with `value`, `formattedValue`, `error`, `touched`, `loading`, `isVisible`, `isEnabled`, `onChange`, `onBlur`, `setError`, `getFieldValue`, `dataSourceOptions`, and `config`.
- The widget registry is a plugin system (`widgetRegistry.register(...)`) that maps widget name strings to React components; all default widgets are auto-registered on import.
- Built-in validation supports: `required`, `minLength`, `maxLength`, `min`, `max`, regex `pattern`, predefined `validationType` (`email`, `phone`, `url`), and arbitrary Zod schemas.
- Conditional logic is configured via `widget-data-options.action` (`show`/`hide`/`enable`/`disable`) with a `condition` object specifying `field`, `operator`, and `value`. Eight operators are supported: `equals`, `notEquals`, `notEmpty`, `empty`, `greaterThan`, `lessThan`, `contains`, `notContains`.
- Data sources for selection widgets (select, radio, checkbox) can be `static` (inline options array), `api` (via `service`/`endpoint`/`method` and a host-provided `dataSourceRequestHandler`), or `schema` (from data passed to `WidgetProvider`).
- API data sources support a `dependsOn` field (data-path or widget-id) that triggers reload when another field changes.
- The 20 widgets span: text, textarea, number, currency, phone, date, datetime, file (input); select, radio, checkbox, boolean (selection); array-widget, iterable-accordion (repeating/group); display, profile (display); table, simple-table (table); plus `header-section` and `scores-display` (named but not fully documented in this reference).
- Forms are composed with sections (`section-id`, `section-title`) and panels (`panel-id`, `panel-orientation`), rendered by `SectionsContainer` which accepts a `sections` array directly (not a `schema` object wrapper).
- Translations are loaded automatically from standard locale file paths (`/public/locales/{language}.json`, etc.); no explicit i18n init is required for auto-discovery, though `initI18n` is available for manual override.
- Custom widgets are created by implementing a React component that calls `useBaseWidget` and registering it via `widgetRegistry.register`.
- The `WidgetProvider` wraps the app with the Redux store and accepts optional `schemaData` (for schema-type data sources) and `dataSourceRequestHandler` (for API data sources).

## Terminology introduced

- **widget** — a JSON-configured React form element; the atomic unit of the library
- **widget-id** — unique string identifier for a widget instance within a form
- **widget-type** — category bucket: `input`, `layout`, `table`, `group`
- **widget-data-path** — dot-notation string or keyed object binding a widget to the Redux form state tree
- **widget-data-source** — configuration block that supplies options to selection widgets; types: `static`, `api`, `schema`
- **widget-data-options** — block for conditional show/hide/enable/disable logic (also used for file-widget upload options)
- **widget-data-format** — block that controls presentation (date formats, numeric precision, character type, masking, etc.)
- **widget-data-validation** — block that configures field validation rules including Zod schemas
- **useBaseWidget** — the shared React hook all widgets (including custom ones) must call to receive state and handlers from the Redux store
- **widgetRegistry** — the plugin registry that maps widget name strings to React components
- **WidgetProvider** — the Redux Provider wrapper required at the app root
- **SectionsContainer** — the top-level layout component that renders sections → panels → widgets from a sections array
- **WidgetRenderer** — component that renders a single widget config
- **dataSourceRequestHandler** — host-supplied async callback that resolves `api`-type data source requests by mapping `(service, endpoint, method, params, options)` to actual HTTP calls
- **header-section** — a named widget type (display category; not detailed in this reference)
- **scores-display** — a named widget type (display category; not detailed in this reference)
- **iterable-accordion** — accordion-style widget for repeating complex nested objects

## Cross-references

- OpenG2P Registry Gen2 staff portal UI (the primary consumer of this widget library)
- OpenG2P Registry Gen2 intake form (uses `IntakeForm` render mode alongside `RegistryView` and `CRView`)
- OpenG2P Registry Gen2 change-request flow (CRView render mode)
- Master data service (referenced as the `service` string `"master-data"` in API data source examples)
- MOSIP / IAM layer (implicitly: data paths like `person.maritalStatus`, `user.isActive` reflect the registry data model)

## Notes for synthesis

- The document mentions three rendering modes — `RegistryView`, `CRView`, and `IntakeForm` — in the introduction but does not document how to switch between them or what differs per mode; synthesis of the UI entity should flag this gap.
- `SectionsContainer` is called inconsistently in the document: some examples pass `schema={{ sections: [...] }}` (object wrapper) while the inline code notes and a comment explicitly state it expects `sections` (array) directly. The correct API is `sections` array — the `schema` prop form appears to be a documentation error.
- `header-section` and `scores-display` are counted among the 20 pre-built widgets in the introduction but have no dedicated reference entries; their configuration contracts are unknown from this source alone.
- The truncated i18n section ("All methods below are ove...") was cut off; the override/manual configuration methods for i18n are not fully captured in the ingested content.
- The `dataSourceRequestHandler` contract is described only via an example; no formal TypeScript signature or error-handling contract is documented, which may matter for entity-level accuracy.
