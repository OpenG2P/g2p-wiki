---
title: OpenG2P Registry Gen2 UI Widgets
type: entity
slug: entity-openg2p-registry-gen2-ui-widgets
commit_sha: 5d73b90b841d9a658b8534d4f3fe582bc9ff8c34
sources:
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/package.json
  - raw/repos/openg2p-registry-gen2-ui-widgets/docs/section-builder-design.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/docs/jsoneditor-usage.md
  - >-
    raw/repos/openg2p-registry-gen2-ui-widgets/docs/section-builder-host-integration.md
related:
  - entity-openg2p-registry-gen2-staff-portal-ui
tags:
  - frontend
  - react
  - widget-library
  - registry-gen2
  - form-rendering
  - ui
created: 2026-05-05T00:00:00.000Z
updated: 2026-05-05T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-ui-widgets/blob/5d73b90b841d9a658b8534d4f3fe582bc9ff8c34/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-ui-widgets/blob/5d73b90b841d9a658b8534d4f3fe582bc9ff8c34/package.json
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-ui-widgets/blob/5d73b90b841d9a658b8534d4f3fe582bc9ff8c34/docs/section-builder-design.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-ui-widgets/blob/5d73b90b841d9a658b8534d4f3fe582bc9ff8c34/docs/jsoneditor-usage.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-ui-widgets/blob/5d73b90b841d9a658b8534d4f3fe582bc9ff8c34/docs/section-builder-host-integration.md
---
## Purpose

`@openg2p/registry-widgets` is a declarative React component library that renders dynamic forms from JSON UI schemas. It is the shared frontend rendering layer for the OpenG2P Registry Gen2 system — consumed by the Staff Portal UI and potentially other Registry Gen2 frontends. Rather than encoding form layouts in code, host applications define sections and widgets as JSON configurations; this library interprets those configurations and renders the appropriate React components, handling state management, validation, conditional visibility, data binding, and formatting entirely within the library boundary. It is distributed as an npm package (MPL-2.0), not deployed as a standalone service.

## Public surface

This is a component library, not a REST API. Its surface is the set of React components, hooks, and TypeScript types it exports. Key exports:

- `WidgetProvider` / `createWidgetStore` — Redux context setup; host applications wrap their app once.
- `WidgetRenderer` — renders a single widget from a config object; the atomic unit.
- `SectionBuilder` — dual-panel design-time tool for authoring `SectionConfig` JSON (visual tree editor + raw JSON editor).
- `JSONEditorPanel` — the JSON-editor half of SectionBuilder, usable standalone.
- `useBaseWidget` — the core React hook; provides value, error, touched, isVisible, isEnabled, onChange, onBlur, dataSourceOptions, and formattedValue to any widget component.
- `SectionConfig` and related TypeScript types — the schema contract between stored configurations and the renderer.

The widget configuration contract (`widget`, `widget-type`, `widget-id`, `widget-data-path`, `widget-required`, validation sub-object, format sub-object, conditional sub-objects, data-source sub-object) is the primary API surface an integrator must understand. Full type definitions are in `dist/index.d.ts`.

## Data model

There is no database — all state is transient Redux store and the JSON configuration that host applications persist. The key structures are:

- **UISchema / SectionConfig** — a JSON document describing a hierarchy of Sections → Panels → Widgets. Panels can nest (recursive). This is the format stored by the staff portal backend and fed to the renderer.
- **Widget config object** — leaf-level descriptor: widget type name, ID, data-binding path (dot-notation, single or multi-path), validation rules, format rules, conditional logic, and data source reference.
- **Redux widget store** — runtime state for a rendered form: widget values keyed by `widget-id`, error arrays, touched flags, loading states for async data sources, and resolved option lists for select widgets. Created per `WidgetProvider` instance; does not persist across page navigations unless the host persists it explicitly.

The data-binding path (`widget-data-path`) is the join key between a widget and the registry beneficiary data object — it uses dot-notation to read and write nested fields (e.g., `person.address.city`). Multi-path bindings are also supported via a record mapping named keys to paths.

## Rationale

The JSON-schema-driven rendering model decouples form layout from application code: a registry administrator can change which fields appear in a section — and in what order, with what validation — by editing a stored JSON document rather than deploying frontend code. This is the central architectural bet. It requires the library to be expressive enough to capture all field types the Registry Gen2 use case needs, which drove the 20-widget catalog and the rich configuration contract.

The six-layer stack (Application → Widget Registry → Components → Core Hooks → State → Utilities) is a deliberate extensibility boundary: host applications register custom widget components by name into the Widget Registry, and those custom widgets consume the same `useBaseWidget` hook, getting state management and validation for free without touching library internals.

Redux is used rather than local component state because multi-section forms need cross-section coordination: the Form Handle API lets the host drive validation and submission across sections, and Dirty Tracking must aggregate unsaved-state across all sections simultaneously. Neither is tractable with component-local state.

The `SectionBuilder` dual-panel tool (JSON editor + visual tree) exists so that non-engineer staff or system configurators can author and preview `SectionConfig` JSON without writing code, then paste or save the result. It is an authoring tool shipped inside the library rather than as a separate application, enabling any host application that embeds it to offer in-place schema editing.

## State and lifecycle

At runtime the Redux store holds the live form state for each section. The library models widget lifecycle as:

- **Uninitialized** → widget mounted, no value
- **Pristine** → value present (possibly default), not yet touched
- **Touched** → user has blurred the field; validation errors may be shown
- **Dirty** → value differs from the persisted/loaded value; section-level dirty flag raised
- **Submitting** → host calls Form Handle API; library runs all validators synchronously, returns error map; on clean, host proceeds with submission
- **Loading** (select/dropdown only) → data source fetch in flight; widget disabled until resolved

Conditional logic evaluates on every Redux state update: field values are checked against condition rules, and `isVisible` / `isEnabled` are recomputed; widgets that become hidden are not included in submission payloads.

## Dependencies

**Internal (OpenG2P):**
- Consumed by the Registry Gen2 Staff Portal UI; no inbound dependency from other OpenG2P libraries is visible in the sources.

**External:**
- `react` / `react-dom` ^19 — peer dependency
- `@reduxjs/toolkit` ^2.11 / `react-redux` ^9.2 — peer; state management
- `zod` ^4.3 — peer; typed validation schemas
- `i18next` / `react-i18next` — peer; internationalization
- `json-edit-react` ^1.29 — bundled (not peer); powers the JSON editor inside SectionBuilder

Build toolchain: TypeScript 5.3, Rollup 4 (produces CJS + ESM bundles + type declarations).

## Cross-layer flows

No flow pages exist yet for this entity. Candidate flows to create:

- Form rendering flow: Staff Portal loads a `SectionConfig` from the backend → `SectionRenderer` instantiates `WidgetProvider` and walks the section tree → `WidgetRenderer` dispatches to the widget registry → components mount and hydrate values from the registry beneficiary record.
- Section Builder authoring flow: configurator edits JSON or visual tree in `SectionBuilder` → two-way sync keeps both panels consistent → host saves the resulting `SectionConfig` JSON to the backend.
- Form submission / validation flow: host calls Form Handle API → library runs Zod and rule-based validators across all widget states → returns error map; host consumes clean payload.

## Deployment shape

Distributed as an npm package (`@openg2p/registry-widgets`, current version `1.1.0-dev.2`). No server process, no container, no helm chart. The build produces three artefacts: `dist/index.js` (CJS), `dist/index.esm.js` (ESM), `dist/index.d.ts` (type declarations). Host applications bundle it at their own build time. The library itself is stateless at rest; all runtime state lives in the host application's Redux store instance.

The `.env.example` in the repository root appears to belong to a task-management scaffold (it references Anthropic, OpenAI, and GitHub API keys unrelated to a widget library) — its presence is unexplained by the available structural sources and may be a tooling artefact.

## Where to read deeper

- `raw/repos/openg2p-registry-gen2-ui-widgets/README.md` — architecture diagram, layer descriptions, data-flow summary, `useBaseWidget` API, widget configuration schema
- `raw/repos/openg2p-registry-gen2-ui-widgets/package.json` — peer dependency versions, build script, published entry points
- `raw/repos/openg2p-registry-gen2-ui-widgets/docs/section-builder-design.md` — SectionBuilder component structure, JSON schema generation, visual builder panel layout, two-way sync design
- `raw/repos/openg2p-registry-gen2-ui-widgets/docs/section-builder-host-integration.md` — height-adaptation patterns, flex layout contract between SectionBuilder and host
- `raw/repos/openg2p-registry-gen2-ui-widgets/docs/jsoneditor-usage.md` — `JSONEditorPanel` standalone usage, props contract, validation behaviour
