---
title: Registry UI Widget Library
type: source
slug: >-
  source-gitbook-products-registry-registry-design-ui-engineering-design-registry-ui-widg
sources:
  - >-
    gitbook/products/registry/registry/design/ui-engineering-design/registry-ui-widget-library.md
related: []
tags:
  - registry
  - ui
  - frontend
  - react
  - widgets
  - change-request
  - forms
  - typescript
  - redux
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 021482ae4419b01219b04b287656c28fe115f8f410b9d474b797152bc5b26218
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/ui-engineering-design/registry-ui-widget-library.md`, documenting the `@openg2p/registry-widgets` React component library for OpenG2P registry UIs.

## Summary

The Registry UI Widget Library (`@openg2p/registry-widgets`) is a TypeScript/React component system that transforms JSON-based UI schemas into functional forms and registry interfaces. It uses a hierarchical Section → Panel → Widget structure with Redux for centralized state management. The library is architecturally centered on a change request workflow pattern, separating data viewing from proposing modifications and providing built-in audit trail, approval workflow, and change tracking support. It ships 19+ pre-built widgets covering text, number, date, phone, currency, file, table, array, accordion, profile, and boolean inputs, all extensible via a plugin-based widget registry. The library also provides multi-path data binding, schema-driven i18n, advanced conditional logic (show/hide/enable/disable), multiple data source types (static, API, schema reference), and a Zod-compatible validation system.

## Key claims

- Package name is `@openg2p/registry-widgets`; built with TypeScript, React, and Redux.
- Architecture is layered: Application Layer → Widget Registry Layer → Widget Components Layer → Core Hooks Layer → State Management Layer → Utility Layer.
- Data flow is top-down for rendering (UISchema → registry → components → hooks → Redux → utilities) and bottom-up for updates (user interaction → hook onChange → Redux dispatch → re-render).
- The change request (CR) workflow is a first-class architectural concern: a `CRView` mode displays audit metadata (`createdBy`, `createdDate`, `approvedBy`, `approvedDate`) and enforces read-only review.
- Section-level editing allows independent save callbacks per section, with old/new value tracking specifically designed to package changes as change requests.
- Multi-path data binding lets a single widget read from and write to multiple Redux store paths simultaneously (e.g., `{"firstName": "person.fname", "lastName": "person.lname"}`).
- Internationalization is schema-driven: the `translateUISchema` utility recursively translates entire UI schemas using translation key strings; translations auto-load from conventional project directory structures.
- Conditional logic supports eight operators (equals, notEquals, notEmpty, empty, greaterThan, lessThan, contains, notContains) and four actions (show, hide, enable, disable), evaluated reactively on value change.
- Data sources for option-based widgets can be static (schema-defined), API-driven (with dependency-based loading and response transformation), or schema-reference.
- Validation integrates Zod schemas alongside built-in validators (required, pattern, min/max length, min/max value) and pre-configured validators for email, phone, and URL.
- The library is intentionally unstyled (no CSS framework dependency) and is described as Tailwind-ready.
- Architecture diagram hosted externally on Miro (`miro.com/app/board/uXjVGPIon0M`).

## Terminology introduced

- **Registry UI Widget Library / `@openg2p/registry-widgets`** — the React component library for OpenG2P registry UIs.
- **UISchema** — a JSON configuration document that declaratively defines a form or registry view; rendered by the Application Layer.
- **Section / Panel / Widget** — the three-level hierarchy of layout containers in the library (Section is top-level and independently editable; Panel is a nested container with orientation; Widget is the leaf UI element).
- **CRView mode** — a special read-only rendering mode for change request review that automatically surfaces audit trail metadata.
- **Change request workflow** — the pattern where registry data modifications are proposed, tracked (old/new values), and approved before being applied; the library is designed around this pattern.
- **Widget Registry** — the plugin catalog that maps widget type names to React components, enabling dynamic lookup and extensibility without modifying core code.
- **`useBaseWidget`** — the core React hook that encapsulates state management, validation, conditional logic, data source loading, and formatting for all widgets.
- **`useWidgetTranslation`** — the React hook providing i18n support to widgets.
- **`translateUISchema`** — the utility function that recursively translates a UI schema using provided translation keys.
- **Multi-path data binding** — the ability to map a single widget to multiple Redux store paths for reading and writing.
- **Iterable Accordion** — a widget type providing an accordion-based UI for repeating (array) data structures.
- **Profile widget** — a specialized widget combining image, name, and ID display for beneficiary/user identity, using multi-path binding.

## Cross-references

- OpenG2P Social Registry (the registry module these widgets are designed to power)
- OpenG2P change request / approval workflow (backend process this library integrates with)
- Redux (state management dependency)
- Zod (validation schema dependency)
- Tailwind CSS (styling framework the library is designed to complement)
- MOSIP / eSignet (identity providers whose data may be displayed via profile widgets)
- React (UI framework)
- TypeScript (language)

## Notes for synthesis

- The Miro architecture diagram URL is embedded in the source but is an external resource and not captured in `raw/`; entity synthesis should note this as an external reference only.
- The source is comprehensive and self-consistent; no internal contradictions detected.
- The library's npm package name (`@openg2p/registry-widgets`) and its repository location are not stated in this document; entity synthesis should cross-reference repo sources to locate the canonical repository.
- The 19+ pre-built widget count is stated but the exact enumeration in the source lists slightly more than 19 categories — synthesis should treat "19+" as approximate.
- No versioning, release history, or changelog information is present in this source.
