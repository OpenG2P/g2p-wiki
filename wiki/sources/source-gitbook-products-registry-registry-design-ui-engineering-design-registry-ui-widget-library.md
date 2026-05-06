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
  - frontend
  - react
  - forms
  - widget-library
  - change-request
  - typescript
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 021482ae4419b01219b04b287656c28fe115f8f410b9d474b797152bc5b26218
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/ui-engineering-design/registry-ui-widget-library
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/ui-engineering-design/registry-ui-widget-library.md`, describing the `@openg2p/registry-widgets` React component library.

## Summary

The Registry UI Widget Library (`@openg2p/registry-widgets`) is a TypeScript/React component system that transforms JSON-based UI schemas into functional forms and data-entry interfaces for OpenG2P registry applications. Its architecture follows a Section → Panel → Widget hierarchy with Redux-based centralized state management, a plugin-based widget registry, and a core hooks layer that encapsulates validation, formatting, conditional logic, and data-source loading. A defining architectural constraint is the change-request-based design: the library treats all registry edits as change requests with audit trails, approval metadata, and CRView mode for read-only review. It ships 19+ pre-built widgets and supports multi-path data binding, Zod-based validation, schema-driven i18n, CSS-grid layout, and dependency-aware API data sources. The library is intentionally unstyled to allow Tailwind CSS or custom styling.

## Key claims

- The library is published as `@openg2p/registry-widgets` and is built with TypeScript and Redux.
- UI schemas are JSON documents that the Application Layer parses into a Section → Panel → Widget hierarchy.
- A plugin-based Widget Registry allows runtime widget lookup and registration of custom widgets without modifying core library code.
- The `useBaseWidget` React hook is the central logic unit: it handles state management, validation, conditional logic, data-source loading, and formatting for every widget.
- Redux state holds all widget values, errors, touched states, loading states, and data-source options, providing a single source of truth.
- Multi-path data binding lets a single widget read from and write to multiple dot-notation paths simultaneously.
- Change request workflow support is described as a core architectural feature: sections track old and new values, CRView mode displays audit metadata (`createdBy`, `createdDate`, `approvedBy`, `approvedDate`), and the library is designed to integrate with backend approval workflows.
- Conditional logic supports show, hide, enable, and disable actions with operators including equals, notEquals, notEmpty, empty, greaterThan, lessThan, contains, and notContains.
- Three data-source types are supported: static (schema-hardcoded), API (REST with dependency-based loading and response transformation), and schema reference data.
- The built-in validation system supports required, pattern, min/max length, min/max value, Zod schemas, and pre-configured validators for email, phone, and URL.
- 19 pre-built widget types are included, covering text, number, date/datetime, phone, currency, file, table (simple and editable), array, accordion, profile, boolean, and display widgets.
- Internationalization is schema-driven: the `translateUISchema` utility recursively translates labels, placeholders, help text, and tooltips using translation keys, with auto-loading from common project directory structures.
- The library provides an unstyled base with no CSS framework dependency, designed for use with Tailwind CSS.
- An architecture diagram is embedded from Miro (`https://miro.com/app/board/uXjVGPIon0M=`).

## Terminology introduced

- **Registry UI Widget Library / `@openg2p/registry-widgets`** — the npm package name for the OpenG2P registry React component system.
- **UISchema** — a JSON document that declaratively describes the layout and behaviour of a registry form or view.
- **Section** — top-level container in the widget hierarchy; can be independently editable or read-only.
- **Panel** — nested container within a section; supports horizontal and vertical orientations.
- **Widget Registry** — the plugin catalogue that maps widget type names to React components at runtime.
- **`useBaseWidget`** — the core React hook that provides all business logic (state, validation, conditional logic, formatting) to widget components.
- **Multi-path data binding** — a binding mode where a single widget maps to multiple dot-notation data paths simultaneously.
- **CRView mode** — a special read-only viewing mode for change requests that surfaces audit-trail metadata.
- **Change request workflow** — the pattern requiring that registry data modifications be submitted as change requests, reviewed, and approved before being applied.
- **`translateUISchema`** — utility function that recursively translates an entire UISchema using i18n translation keys.

## Cross-references

- OpenG2P Registry (the product this library serves)
- Change request / change management workflow in registry operations
- Redux (external state management library)
- Zod (external schema validation library)
- Tailwind CSS (referenced as the intended styling companion)
- Miro (architecture diagram hosted externally)

## Notes for synthesis

- The document is entirely descriptive/aspirational documentation; it does not reference specific source file paths, package versions, or a GitHub repository URL for `@openg2p/registry-widgets`. The entity synthesis pass should locate the actual npm package or GitHub repo to confirm the widget count and API surface.
- The 19-widget count is stated but only ~16 distinct widget types are enumerated in the text; synthesis should verify the actual count from source code.
- The Miro board link embeds an architecture diagram that is not reproducible in text form; the entity page should note this as an external reference.
- No versioning information is provided; it is unclear whether this library is stable, in active development, or at what release stage.
