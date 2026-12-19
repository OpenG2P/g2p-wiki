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
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: b122b4751fda3954041188ea62721bfdf50e6f981a94c49d9796906633480597
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/ui-engineering-design/widget-reference
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/ui-engineering-design/widget-reference.md`, part of the OpenG2P Registry UI Engineering Design section.

## Summary

This document is the complete developer reference for `@openg2p/registry-widgets`, the schema-driven form library used by the OpenG2P Registry staff portal and intake forms. The library ships 22 pre-built widgets configured entirely via JSON, with Redux Toolkit state management, Zod validation, conditional show/hide/enable/disable/require logic, host-delegated API data sources, section-level document uploads, multi-calendar date support, theming via CSS variables, and host-provided i18n. Widgets render inside `SectionsContainer` in one of three modes — `RegistryView`, `CRView`, or `IntakeForm` — which govern editability, supporting-document visibility, and change-request comparison behaviour. Custom widgets are added by implementing `useBaseWidget` and calling `widgetRegistry.register`. The library's peer stack is React 19, Redux Toolkit, and Zod.

## Key claims

- The library ships exactly 22 default widgets: `text`, `textarea`, `number`, `boolean`, `date`, `datetime`, `select`, `multi-select`, `radio`, `checkbox`, `file`, `phone`, `display`, `profile`, `table`, `dialog-table`, `header-section`, `scores-display`, `id-authentication`, `register-lookup`, `parent-lookup`, `geo-hierarchy`.
- Widget configuration is pure JSON following `BaseWidgetConfig`; every widget requires `widget` (registered name) and `widget-id` (unique within the form).
- Data binding uses `widget-data-path` as a dot-notation string (single-path) or a key→path map (multi-path); multi-path is used by `profile`, `header-section`, `id-authentication`, and `geo-hierarchy`.
- Conditional logic actions are `show`, `hide`, `enable`, `disable`, `require`; conditions support operators `equals`, `notEquals`, `notEmpty`, `empty`, `greaterThan`, `lessThan`, `contains`, `notContains`.
- API data sources are entirely host-delegated: the host provides `dataSourceRequestHandler` on `WidgetProvider`; the library never makes direct HTTP calls.
- `SectionsContainer` renders sections in `RegistryView` (default, view + optional per-section edit), `CRView` (change-request review with NEW/OLD comparison), or `IntakeForm` (accordion, full-form validate/submit via form handle).
- Supporting documents are configured on the **section** via `section-supporting-documents`; there is no standalone `docs` widget — the section renders each slot as a synthetic `file` widget.
- In `IntakeForm` mode, supporting documents are not rendered and are excluded from validation and `section_files` collection.
- `section_files` from `onSectionSave` tags fresh uploads as `_profile`, `_supporting_docs`, or `_direct_file`; already-stored files hydrate via `StoredDocumentRef`.
- The `geo-hierarchy` widget uses a dedicated `levelsEndpoint` / `valuesEndpoint` API source shape, not a plain options list; it persists only the deepest selected level value and optionally a hierarchy JSON for hydration.
- The `date` widget supports non-Gregorian calendars (Ethiopian, Islamic, Persian, Nepali, Buddhist, etc.) via the `calendar` field in `widget-data-format`, using `@dhis2/multi-calendar-dates` for conversion; the stored and API value remains Gregorian `YYYY-MM-DD`.
- `parent-lookup` merges `hostContext` (from `WidgetProvider`) with schema `params`, with schema params winning on collision; it fetches only when both sources have non-empty values.
- Widget cascade (`widget-cascade`) triggers clear and/or reload of a child data source when parent widgets fire events (`widget:change`, `widget:blur`, `widget:focus`, `widget:reload`, `widget:clear`), with optional debounce.
- Zod schema validation is supported via `zodSchema` in `widget-data-validation`; it requires a real Zod schema instance, not JSON.
- i18n is fully host-provided; the library has no built-in `initI18n`; the host passes a `t` function to `WidgetProvider` and may call `translateUISchema` / `translateWidgetConfig` / `translatePanelConfig` helpers.
- Layout widgets `array-widget`, `iterable-accordion`, and `simple-table` are **not** registered in the current library; `table` and `dialog-table` are the available repeating-row widgets.
- `dialog-table` conditional `actions` evaluate against the **row** context, not the whole form.

## Terminology introduced

- **`@openg2p/registry-widgets`** — the npm package name for the OpenG2P Registry UI widget library.
- **`BaseWidgetConfig`** — the TypeScript type every widget config extends; requires `widget` and `widget-id`.
- **`widget-data-path`** — dot-notation path (or key→path map) binding a widget to a Redux store value.
- **`useBaseWidget`** — the React hook that is the foundation for all widgets; provides value, error, touched, loading, visibility, enabled, required, onChange, onBlur, getFieldValue, dataSourceOptions, and config.
- **`widgetRegistry`** — the in-memory registry of widget-name→component mappings; extended via `widgetRegistry.register`.
- **`WidgetProvider`** — the React context provider that initialises the Redux store, theme, `dataSourceRequestHandler`, `t`, and `hostContext`.
- **`SectionsContainer`** — the top-level component for rendering a schema of sections and panels; accepts `mode`, `onSectionSave`, `isDraft`, and form-handle callbacks.
- **`RegistryView`** — `SectionsContainer` mode for viewing and optionally editing a registry record one section at a time.
- **`CRView`** — `SectionsContainer` mode for change-request review with NEW/OLD field comparison.
- **`IntakeForm`** — `SectionsContainer` mode for accordion-style intake with full-form validation and submission.
- **`section-supporting-documents`** — section-level config array that declares file-upload slots rendered as synthetic `file` widgets; not a widget type.
- **`dataSourceRequestHandler`** — host-provided async function that the library calls to fulfil all API data-source requests; the library never makes direct HTTP calls.
- **`hostContext`** — an object passed to `WidgetProvider` that is merged into `parent-lookup` and other lookup API params at request time.
- **`widget-cascade`** — widget config key that declares parent/child data-source dependency with clear/reload events and optional debounce.
- **`SectionChanges`** — the structured output of `onSectionSave`; contains `section_id`, `records` (field values), and `section_files` (fresh uploads by tag).
- **`StoredDocumentRef`** — the type used to hydrate already-stored file documents back into the form state.
- **`SectionBuilder`** / **`VisualBuilderPanel`** / **`JSONEditorPanel`** — development-time tooling for editing widget schemas visually and as JSONC.
- **`geo-hierarchy`** — widget for cascading geographic location selects; uses `levelsEndpoint` / `valuesEndpoint` rather than a plain option list.
- **`id-authentication`** — widget that initiates an ID provider login (popup or optional iframe) and stores the resulting authentication token and status fields.
- **`register-lookup`** — widget that searches another register and stores the selected record id.
- **`parent-lookup`** — widget that picks an allowed parent record from a section hierarchy (e.g. household for a member record).
- **`dialog-table`** — table widget where rows are edited in a modal dialog; supports `column-group` for field grouping and row-context conditional logic.
- **`@dhis2/multi-calendar-dates`** — the open-source DHIS2 library used for non-Gregorian calendar conversions in the `date` widget.

## Cross-references

- OpenG2P Registry (staff portal and intake form UI consume this library)
- DHIS2 `@dhis2/multi-calendar-dates` (used for multi-calendar date support)
- Redux Toolkit (state management peer dependency)
- Zod (validation peer dependency)
- React 19 (peer dependency)
- eSignet / MOSIP (referenced as an example ID authentication provider in `id-authentication` widget config)
- OpenG2P master-data service (referenced as an example API service for geo hierarchy and attributes)
- OpenG2P attributes service (referenced as an example API service for select/gender data sources)

## Notes for synthesis

- The 22 widget count and exact catalog are explicitly stated; the entity page for the Registry UI should reflect this as a stable fact.
- The absence of `array-widget`, `iterable-accordion`, and `simple-table` from the registered catalog is a notable gap worth surfacing to operators who may expect them from earlier versions or design docs.
- Supporting documents are entirely section-level, not a standalone widget type — this is a non-obvious design decision that frequently trips up developers; worth calling out in an entity page.
- The host-delegation model for API calls (`dataSourceRequestHandler`) is architecturally significant: the widget library has no HTTP client, making it environment-agnostic but requiring the host app to implement auth, service routing, and response shaping.
- Multi-calendar support via `@dhis2/multi-calendar-dates` is a country-specific feature (Ethiopian calendar is the documented example); synthesis of a country-configuration concept page should note this.
- `IntakeForm` mode silently excludes supporting documents from both rendering and validation — this behavioural difference between modes should be surfaced in any flow or playbook covering intake.
- The source does not describe the Redux store schema or how `createWidgetStore` initialises state; this is a gap for entity synthesis.
