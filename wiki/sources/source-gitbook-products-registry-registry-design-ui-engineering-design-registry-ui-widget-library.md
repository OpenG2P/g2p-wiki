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
  - widget-library
  - frontend
  - react
  - forms
  - schema-driven
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: 210d95c24546e87b70c4527dd38e01b3f3dd6b4b4fd46e786482c431ac3d1747
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/ui-engineering-design/registry-ui-widget-library
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/ui-engineering-design/registry-ui-widget-library.md`, documenting the `@openg2p/registry-widgets` React component library for the OpenG2P registry.

## Summary

`@openg2p/registry-widgets` is a TypeScript/React 19/Redux Toolkit library that transforms JSON-based UI schemas into fully functional form UIs for the OpenG2P registry ecosystem. It is structured around a three-level layout hierarchy (Section → Panel → Widget) and supports three distinct render modes: `RegistryView` (editable record view with auditable change sets), `CRView` (read-only change-request review with old/new comparison), and `IntakeForm` (accordion multi-section intake with draft/locked state). The library ships 22 built-in widgets across input, selection/lookup, display, table, and domain categories, and exposes a plugin registry for custom widgets. Host applications remain in control of auth and backend access via a `dataSourceRequestHandler` callback and optional `hostContext` map, which lookup widgets merge into API requests. Conditional logic (show/hide/enable/disable/require), multi-path data binding, section-level supporting documents, geo-hierarchy cascades, and integrated change-set capture (`records` + `section_files`) are first-class features designed around registry governance requirements.

## Key claims

- The package name is `@openg2p/registry-widgets` and is built with TypeScript, React 19, and Redux Toolkit.
- Layout follows a strict **Section → Panel → Widget** hierarchy; sections are independently editable containers.
- Three render modes exist: `RegistryView`, `CRView`, and `IntakeForm`, each with distinct edit/save and validation semantics.
- `widget-data-path` supports both single dot-notation paths and a map of logical keys to store paths (multi-path binding).
- Host applications supply a `dataSourceRequestHandler` and optional `hostContext`; the library never manages auth or CORS itself.
- 22 default widgets are registered at import time; custom widgets register through `widgetRegistry` without modifying core code.
- Conditional logic supports `show`, `hide`, `enable`, `disable`, and `require` actions with operators including `equals`, `notEquals`, `notEmpty`, `empty`, `greaterThan`, `lessThan`, `contains`, `notContains`.
- Section saves produce structured `SectionChanges` objects containing `records` (old/new field values) and optional `section_files` (tagged uploads).
- Supporting documents are defined at the section config level (`section-supporting-documents`) and are skipped during `IntakeForm` validation and file collection.
- A `WidgetEventBus` + `useWidgetCascade` hook enables cross-widget reload/clear without direct component coupling.
- `SectionBuilder`, `VisualBuilderPanel`, `JSONEditorPanel`, `SectionTree`, and `PropertyEditor` are provided as authoring/dev tooling for UI schemas.
- Internationalization is host-owned: the host passes a `t` function; `translateUISchema` / `translateWidgetConfig` / `translatePanelConfig` utilities resolve label/placeholder/help-text keys before render.
- Zod is a peer dependency used for schema validation via `widget-data-validation.zodSchema`.
- The `geo-hierarchy` widget uses a split multi-path: `value` (write path for deepest selected level id) and `hierarchy` (read path for hydrating cascading selects).
- The `id-authentication` widget initiates OIDC/provider auth and displays status, expiry, and foundational ID.

## Terminology introduced

- **`@openg2p/registry-widgets`** — the npm package name for the Registry UI Widget Library.
- **`RegistryView`** — render mode for viewing and section-level editing of a registry record, producing auditable old/new change sets.
- **`CRView`** — render mode for read-only review of a change request, with old/new value comparison and audit trail.
- **`IntakeForm`** — render mode for multi-section accordion intake of a new registrant, with draft/locked state and structured submit payloads.
- **`SectionsContainer` / `SectionRenderer`** — top-level React components that accept a UI schema and render in one of the three modes.
- **`widget-data-path`** — schema field specifying either a single dot-notation store path or a map of logical keys to store paths (multi-path binding).
- **`widget-cascade`** — event-bus mechanism for clearing/reloading child option widgets when a parent widget value changes.
- **`dataSourceRequestHandler`** — host-supplied callback that the library calls for all API-backed option/lookup fetches; host controls auth and CORS.
- **`hostContext`** — string key/value map passed on `WidgetProvider`; lookup widgets merge it into request params.
- **`SectionChanges`** — structured payload from section save: `records` (old/new field values) and optional `section_files` (tagged document uploads).
- **`section_files`** — tagged upload container within `SectionChanges`; tagged as `_profile`, `_supporting_docs`, or `_direct_file`.
- **`section-supporting-documents`** — section-level config slot defining document upload fields rendered as synthetic `file` widgets.
- **`StoredDocumentRef`** — reference type used by the `file` widget to hydrate already-stored documents.
- **`widgetRegistry`** — plugin registry mapping widget name strings to React components; custom widgets register here without modifying core.
- **`WidgetEventBus` / `useWidgetCascade`** — event bus and hook for cross-widget cascade (reload/clear).
- **`WidgetProvider`** — React context provider wrapping a form; accepts `dataSourceRequestHandler`, `schemaData`, `t`, `theme`, `hostContext`.
- **`WidgetTheme`** — TypeScript type for CSS-variable-based theming passed through `WidgetProvider`.
- **`translateUISchema` / `translateWidgetConfig` / `translatePanelConfig`** — utilities that resolve i18n keys in a schema before render using the host-supplied `t` function.
- **`SectionBuilder` / `VisualBuilderPanel` / `JSONEditorPanel` / `SectionTree` / `PropertyEditor`** — dev tooling components for authoring UI schemas visually or as JSON.
- **`parent-lookup`** — widget for paginated parent-record selection in a section hierarchy; merges `hostContext` into API params.
- **`register-lookup`** — widget for paginated search of a linked register; stores the linked record id.
- **`geo-hierarchy`** — widget providing cascading geographic level selects; uses split multi-path for write (`value`) vs read (`hierarchy`).
- **`id-authentication`** — widget that initiates foundational ID authentication (OIDC/provider) and displays status and expiry.
- **`header-section`** — display widget composing record image, name, functional ID, status, scores, and audit stamps via multi-path binding.
- **`scores-display`** — display widget listing computed scores sorted by type, value, time, and triggering change request.
- **`useBaseWidget`** — core hook encapsulating state, validation, conditions, data sources, and formatting for any widget.

## Cross-references

- OpenG2P Registry staff portal (consumer of the widget library for registry, change-request, and intake flows)
- Registry change-request and approval workflows (integrated with `CRView` and section-save CR pipeline)
- OpenG2P geo hierarchy / location services (consumed by `geo-hierarchy` widget via `levelsEndpoint` + `valuesEndpoint`)
- Foundational ID / MOSIP or other OIDC providers (consumed by `id-authentication` widget)
- Registry intake forms and beneficiary data capture (powered by `IntakeForm` mode)
- Miro architecture diagram referenced for visual architecture overview

## Notes for synthesis

- The source references a Miro board URL for the architecture diagram but the diagram content is not reproduced in the text; the synthesis pass cannot extract structural detail from it.
- The source does not identify which npm registry or repository hosts `@openg2p/registry-widgets`, nor does it cite a version number or release status; these should be resolved from the repos source.
- The source is entirely self-contained documentation of the widget library; it does not describe the backend APIs that the host `dataSourceRequestHandler` must call — those contracts live elsewhere in the registry spec.
- `widget-cascade` and `useWidgetCascade` are described functionally but the exact event schema (event names, payload shape) is not specified in this source.
- The source states React 19 is used, which is an unusually recent version; worth flagging for the entity page in case this has compatibility implications for host applications.
