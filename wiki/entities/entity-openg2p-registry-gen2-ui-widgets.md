---
title: OpenG2P Registry Gen2 UI Widgets
type: entity
slug: entity-openg2p-registry-gen2-ui-widgets
commit_sha: 5d73b90b841d9a658b8534d4f3fe582bc9ff8c34
sources:
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/package.json
  - raw/repos/openg2p-registry-gen2-ui-widgets/docs/jsoneditor-usage.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/docs/section-builder-design.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/docs/section-builder-host-integration.md
related: []
tags: [ui, frontend, react, typescript, forms, widgets, registry, json-schema]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Purpose

`@openg2p/registry-widgets` (v1.1.0-dev.2) is a TypeScript React library that renders dynamic forms from JSON UI schema configurations for the OpenG2P Registry Gen 2 system. It follows a layered, plugin-driven architecture — Application → Widget Registry → Widget Components → Core Hooks → Redux State Management → Utilities — that separates concerns so host applications can drive all form behaviour declaratively through JSON without modifying library code. The library ships 20 pre-built widgets, full Redux-backed state management, Zod validation, i18next internationalisation, geo-hierarchy cascading dropdowns, dirty tracking, and a dual-panel SectionBuilder tool for visually authoring or editing the JSON schemas that drive those forms.

## Public surface

### React components

| Component | Description |
|---|---|
| `WidgetProvider` | React context provider; wraps any subtree that renders widgets; requires a Redux store created by `createWidgetStore` |
| `WidgetRenderer` | Resolves a widget name from the registry and renders the matching component from a JSON config object |
| `SectionBuilder` | Dual-panel component (JSON editor left, visual tree-and-property editor right) for authoring or editing `SectionConfig` objects; accepts `initialSection`, `onChange`, `onSave` props |
| `JSONEditorPanel` | Standalone JSON-tree editor wrapping `json-edit-react`; exported from `@openg2p/registry-widgets/dist/components/SectionBuilder`; accepts `section: SectionConfig` and `onChange: (section: SectionConfig) => void` |

### Hooks

| Hook | Returns |
|---|---|
| `useBaseWidget({ config })` | `{ widgetId, value, formattedValue, error, touched, loading, isVisible, isEnabled, onChange, onBlur, setError, getFieldValue, dataSourceOptions, config }` |
| `useWidgetTranslation` | i18next-backed translation helper for widget labels and messages |

### Factories and utilities

| Export | Description |
|---|---|
| `createWidgetStore()` | Creates and returns a pre-configured Redux store for use with `WidgetProvider` |

### Widget registry

The Widget Registry layer accepts programmatic registration of new widget components by name, enabling host applications to extend the library without forking it. All 20 built-in widgets are pre-registered at library initialisation.

### Pre-built widgets (20)

Includes at minimum: `text`, `number`, `date`, `select`, `boolean`, and a `HeaderSection` widget; the full list includes table, group, and layout-type widgets. Widget type is declared in config via `'widget-type': 'input' | 'layout' | 'table' | 'group'`.

## Data model

The library defines a hierarchical configuration schema (TypeScript types, no DB migrations — this is a client-side package):

**`SectionConfig`**
- `section-id` (string, required)
- `section-title` (string)
- `section-editable` (boolean)
- `section-column-span` (number)
- `panels` (array of `PanelConfig`, required)

**`PanelConfig`**
- `panel-id` (string, required)
- `panel-orientation`: `'horizontal' | 'vertical'`
- `panel-column-span` (number)
- `panels` (nested array of `PanelConfig` — panels are recursively nestable)
- `widgets` (array of `WidgetConfig`)

**`WidgetConfig`** (minimal required fields)
- `widget` (string — registry key, e.g. `'text'`, `'number'`, `'date'`, `'select'`)
- `'widget-type'`: `'input' | 'layout' | 'table' | 'group'`
- `'widget-id'` (string, unique within a form)
- `'widget-data-path'` (string or `Record<string, string>` for multi-path binding, dot-notation)
- `'widget-label'` (string)
- `'widget-required'` (boolean)
- `'widget-data-validation'` — nested object: `{ validationType?, required?, min?, max?, regex?, zodSchema? }`
- `'widget-data-source'` — static array, API endpoint, or schema reference
- `'widget-format'` — date, currency, phone, number, or text format config
- `'widget-condition'` — show/hide or enable/disable expressions referencing other field values

The Redux slice (Widget Slice) holds runtime state per widget: current value, errors, touched flag, loading flag, and data-source options. The SectionBuilder JSON schema is validated against TypeScript-derived schemas for sections, panels, and widgets; the `JSONEditorPanel` component surfaces validation errors inline.

## Dependencies

**Internal (other OpenG2P entities)**
- None visible in the structural files. The library is consumed by OpenG2P Registry Gen 2 host applications but does not import other OpenG2P packages.

**External (peer dependencies — host must supply)**
- `react` ^19.2.3
- `react-dom` ^19.2.3
- `@reduxjs/toolkit` ^2.11.2
- `react-redux` ^9.2.0
- `zod` ^4.3.6
- `i18next` ^25.6.2
- `react-i18next` ^16.5.0

**Runtime dependency (bundled)**
- `json-edit-react` ^1.29.0 — powers the JSON tree editor inside `SectionBuilder` and `JSONEditorPanel`

## Deployment shape

This is a pure client-side npm package — there is no server process, no Dockerfile, no helm chart, and no backing data store. The build tool is Rollup; the published artefact under `dist/` contains three outputs:

| File | Format |
|---|---|
| `dist/index.js` | CommonJS |
| `dist/index.esm.js` | ESM |
| `dist/index.d.ts` | TypeScript declarations |

Host applications install via `npm install @openg2p/registry-widgets` and must supply the peer dependencies listed above. The package is published to npm with public access under the MPL-2.0 licence. No environment variables are required by the library itself at runtime.

## Where to read deeper

- `raw/repos/openg2p-registry-gen2-ui-widgets/README.md` — full architecture diagram, all widget config keys, `useBaseWidget` return shape, data flow description
- `raw/repos/openg2p-registry-gen2-ui-widgets/docs/section-builder-design.md` — SectionBuilder component tree, JSON schema structure for sections/panels/widgets, two-way sync design, `SectionBuilder/` file layout
- `raw/repos/openg2p-registry-gen2-ui-widgets/docs/jsoneditor-usage.md` — `JSONEditorPanel` prop contract and integration examples
- `raw/repos/openg2p-registry-gen2-ui-widgets/docs/section-builder-host-integration.md` — patterns for embedding `SectionBuilder` in host application layouts
- `raw/repos/openg2p-registry-gen2-ui-widgets/package.json` — exact peer dependency version constraints and build script definitions
