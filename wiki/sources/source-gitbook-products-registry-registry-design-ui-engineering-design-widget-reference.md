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
  - forms
  - frontend
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: 04d5dea1ff88e4b959aa418d25151ab6a0b253ee128936a262f087f740031bb6
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/ui-engineering-design/widget-reference
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/ui-engineering-design/widget-reference.md` — the authoritative widget-by-widget reference for the `@openg2p/registry-widgets` npm package.

## Summary

This document is the complete developer reference for `@openg2p/registry-widgets`, a React library that renders dynamic forms from JSON widget configurations. It covers 22 pre-built widget types spanning text inputs, selection controls, geo hierarchy, file upload, table-based editing, and domain-specific widgets (ID authentication, register/parent lookup, header display). All widgets share a `BaseWidgetConfig` schema and are backed by Redux Toolkit state; the host application provides API connectivity via a `dataSourceRequestHandler` callback and optional `hostContext`. Three section rendering modes — `RegistryView`, `CRView`, and `IntakeForm` — control editability, change-request comparison, and form submission behaviour. Theming is applied via CSS variables on `WidgetProvider`; i18n is host-provided with no built-in init.

## Key claims

- The library ships exactly 22 default widgets: `text`, `textarea`, `number`, `boolean`, `date`, `datetime`, `select`, `multi-select`, `radio`, `checkbox`, `file`, `phone`, `display`, `profile`, `table`, `dialog-table`, `header-section`, `scores-display`, `id-authentication`, `register-lookup`, `parent-lookup`, `geo-hierarchy`.
- The peer stack is React 19, Redux Toolkit, and Zod; the host application must supply these as peer dependencies.
- `WidgetProvider` wraps the entire widget tree and receives `store`, `dataSourceRequestHandler`, optional `t` (i18n function), `theme`, and `hostContext`; the last is merged into `parent-lookup` API params.
- Every widget follows `BaseWidgetConfig` with required fields `widget` (registered name) and `widget-id` (unique within the form); all other properties are optional.
- `widget-data-path` accepts either a string (single path) or a keyed map of paths; multi-path maps are used by `profile`, `header-section`, `id-authentication`, and `geo-hierarchy`.
- Conditional logic supports five actions (`show`, `hide`, `enable`, `disable`, `require`) driven by eight operators; multiple actions per widget are expressed as an `actions` array.
- Data sources support four types: `static` (inline options), `api` (via `dataSourceRequestHandler`), `dependsOn` (parent-driven reload), and `schema` (read from `schemaData`); `geo-hierarchy` requires a special `levelsEndpoint` / `valuesEndpoint` variant.
- Section supporting documents are **not** a standalone widget type; they are configured on the section via `section-supporting-documents` and rendered as synthetic `file` widgets; they are hidden and excluded from validation/collection in `IntakeForm` mode.
- `widget-cascade` allows a child widget to clear and/or reload its API data source when specified parent widgets change, with debounce support.
- In `IntakeForm` mode, `SectionsContainer` exposes a form handle with `validate()`, `validateAndGetData()`, `getFormData()`, and `getStructuredData()` methods.
- `onSectionSave` receives `SectionChanges` containing `records` (field values, file blobs stripped) and `section_files` (fresh uploads tagged `_profile`, `_supporting_docs`, or `_direct_file`).
- Custom widgets are registered via `widgetRegistry.register({ widget, component })` and should use `useBaseWidget` to inherit validation, conditional logic, data sources, and Redux state management.
- `array-widget`, `iterable-accordion`, and `simple-table` are explicitly documented as **not registered** in the current library version.
- There is no built-in i18n init; the host passes its own `t` function into `WidgetProvider`, and `translateUISchema` / `translateWidgetConfig` / `translatePanelConfig` helpers handle schema translation.
- `parent-lookup` fetch runs only when both `hostContext` and schema `params` have non-empty values.

## Terminology introduced

- **`@openg2p/registry-widgets`** — the npm package name for the OpenG2P Registry UI widget library.
- **`BaseWidgetConfig`** — the shared JSON schema all widgets conform to; the base contract for widget configuration.
- **`useBaseWidget`** — the React hook that provides value, error, touched, visibility, enabled, required, onChange, onBlur, and data-source state to any widget component.
- **`widgetRegistry`** — the in-process registry mapping widget name strings to React components; extended via `widgetRegistry.register()`.
- **`WidgetProvider`** — the React context provider wrapping the widget tree; supplies store, API handler, theme, i18n, and hostContext.
- **`SectionsContainer`** — the top-level component rendering sections/panels of widgets in one of three modes.
- **`RegistryView`** — section mode for viewing registry records with optional per-section inline edit.
- **`CRView`** — section mode for change-request review showing NEW/OLD value comparison.
- **`IntakeForm`** — section mode for accordion-style data collection; supporting documents excluded.
- **`SectionChanges`** — the structured output of `onSectionSave`; contains `records` (field values) and `section_files` (fresh uploads).
- **`SectionsFormHandle`** — the handle object provided via `onFormReady` in `IntakeForm` mode for programmatic validation and data extraction.
- **`dataSourceRequestHandler`** — host-provided async callback that receives service/endpoint/method/params and performs the actual API call.
- **`hostContext`** — key/value map passed to `WidgetProvider` and merged into `parent-lookup` API request params.
- **`widget-cascade`** — widget-level config enabling child widgets to clear/reload their data source when parent widgets emit change events.
- **`section-supporting-documents`** — section-level array configuring fixed document upload slots, rendered as `file` widgets by `SupportingDocuments`.
- **`StoredDocumentRef`** — the hydration shape for previously-stored file values (as opposed to fresh `File` blobs).
- **`SectionBuilder`** / **`VisualBuilderPanel`** / **`JSONEditorPanel`** — development tooling for authoring widget schemas interactively.
- **`translateUISchema`** — helper that walks a UI schema and passes string values through the host `t` function.
- **`geo-hierarchy`** — a widget rendering cascading location selects; persists only the deepest selected level value alongside an optional hierarchy JSON blob.
- **`dialog-table`** — a table widget variant where rows are edited inside a modal dialog rather than inline.

## Cross-references

- Registry Staff Portal (the primary consumer of this widget library in registry workflows)
- Master Data Service (provides geo-level and attribute value lookups via `dataSourceRequestHandler`)
- OpenG2P Registry (the backend that `register-lookup` and `parent-lookup` widgets query for record search)
- eSignet / MOSIP ID authentication (the identity provider integrated via the `id-authentication` widget)
- Redux Toolkit (required peer dependency for widget state management)
- Zod (required peer dependency for schema validation)
- React 19 (required peer dependency)

## Notes for synthesis

- The document explicitly lists `array-widget`, `iterable-accordion`, and `simple-table` as **absent** from the current library — worth flagging in the entity page if any other source references them as available.
- The 22-widget count is authoritative per this document; any other source citing a different count warrants a contradiction flag.
- The `parent-lookup` fetch guard (both `hostContext` and schema `params` must be non-empty) is a non-obvious integration constraint that implementors frequently miss; worth surfacing in the entity page or a playbook.
- i18n being entirely host-provided with no built-in init distinguishes this library from typical i18n-included component libraries — relevant for any integration guide.
- The distinction between `section-supporting-documents` (section-level fixed slots) and the standalone `file` widget (ad-hoc in-panel upload) is a common point of confusion; the document calls this out explicitly.
- `IntakeForm` mode's exclusion of supporting documents from validation and `section_files` is a behavioural difference worth capturing in the section-mode comparison.
