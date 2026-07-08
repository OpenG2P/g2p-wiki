---
title: 'Source: Registry UI Widget Library (GitBook)'
type: source
slug: >-
  source-gitbook-products-registry-registry-design-ui-engineering-design-registry-ui-widget-library
sources:
  - >-
    gitbook/products/registry/registry/design/ui-engineering-design/registry-ui-widget-library.md
related:
  - entity-openg2p-staff-portal-ui
  - entity-registry-platform
tags:
  - registry
  - ui
  - widgets
  - react
  - frontend
  - change-request
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 4b6f0a1cf26d8ecd15c9175a00106505dc753f8bf7af30221d3df3ba7d0a92b0
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/ui-engineering-design/registry-ui-widget-library
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/ui-engineering-design/registry-ui-widget-library.md`, describing the `@openg2p/registry-widgets` React component library.

## Summary

The Registry UI Widget Library (`@openg2p/registry-widgets`) is a TypeScript-first React component system that transforms JSON-based UI schemas into fully functional forms for OpenG2P registry interfaces. Its central architectural principle is the **change request workflow pattern**: every modification to registry data is channelled through a create-view-approve cycle with audit trails, rather than applied directly. The library is structured in five layers (Application → Widget Registry → Widget Components → Core Hooks → State Management + Utilities) with Redux handling centralised state. It ships 19+ pre-built widgets covering text, number, date, phone, currency, file, table, array/accordion, profile, and boolean inputs, all governed by a plugin-based registry that allows custom widgets to be added without touching core code. Schema-driven i18n, multi-path data binding, and rich conditional logic (show/hide/enable/disable based on cross-field conditions) are first-class features.

## Key claims

- The library is published as `@openg2p/registry-widgets` and built with TypeScript, React, and Redux.
- Architecture is hierarchical: Section → Panel → Widget, with CSS Grid for layout alignment.
- Change request workflow is a core architectural constraint, not an add-on: sections track old/new values, CRView mode displays audit metadata (`createdBy`, `createdDate`, `approvedBy`, `approvedDate`), and edits are packaged as change requests for backend approval.
- Multi-path data binding allows a single widget to read from and write to multiple dot-notation paths simultaneously.
- Three data source types are supported for option-based widgets: static (schema-defined), API (REST with dependency-based loading), and schema-reference.
- Validation supports built-in rules (required, pattern, min/max), Zod schemas, and custom functions; runs on blur and value change.
- The `useBaseWidget` hook centralises state management, validation, conditional logic, data source loading, and formatting for all widget components.
- i18n is schema-driven: `translateUISchema` utility auto-translates labels, placeholders, help text, and tooltips from translation key strings.
- The library ships unstyled (no CSS framework dependency) and is designed to compose with Tailwind CSS.
- 19 pre-built widget types are listed; custom widgets are registered at runtime via the widget registry.

## Terminology introduced

- **Registry UI Widget Library** / `@openg2p/registry-widgets` — the OpenG2P-specific React form component library described in this document.
- **CRView mode** — a special read-only viewing mode within the widget library for displaying change requests, showing audit trail metadata automatically.
- **Change request workflow pattern** — the design pattern where all registry data modifications are submitted as change requests and must be approved before being applied to the master registry.
- **Section-level editing** — the ability to mark individual sections of a form as independently editable, with their own save callbacks and change tracking.
- **Multi-path data binding** — a widget configuration feature where a single widget reads from and writes to multiple named data paths simultaneously.
- **Widget registry** — the plugin system within the library that maps widget type names to React components, enabling custom widget registration.
- **`useBaseWidget`** — the core React hook providing state, validation, conditional logic, and formatting to individual widget components.
- **`translateUISchema`** — utility function that recursively replaces translation keys in a UI schema with localised strings.

## Cross-references

- OpenG2P Registry (Gen2) — the registry platform this widget library is built to serve.
- Change request approval workflow — backend workflow that the library's CRView mode and section-level editing are designed to integrate with.
- OpenG2P staff portal UI — likely the primary consumer of this widget library.
- Redux — external state management dependency used by the library.
- Zod — external validation library integrated into the widget validation system.
- Tailwind CSS — the CSS framework the library is designed to compose with (though it ships unstyled).

## Notes for synthesis

- The Miro architecture diagram linked in the source (`https://miro.com/app/board/uXjVGPIon0M=`) is external and not captured in `raw/`; the five-layer description in the text should be treated as authoritative for now.
- The claim of "19 pre-built widgets" is stated in two places; the enumerated list in the widget registry section covers slightly more than 19 named types — synthesis passes should not over-index on the exact count.
- The source does not specify the npm package version, repository location, or which registry application(s) currently consume this library in production — these are gaps worth tracking.
- The source is entirely forward-looking documentation (design intent); it does not confirm which features are shipped vs. planned. Confidence is set high because claims are internally consistent and detailed, but a code-level verification against the actual repo would be warranted before citing specific feature availability.
