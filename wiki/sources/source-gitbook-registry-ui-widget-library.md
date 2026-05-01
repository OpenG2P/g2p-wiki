---
title: Registry UI Widget Library
type: source
slug: source-gitbook-registry-ui-widget-library
sources: [gitbook/products/registry/registry/design/ui-engineering-design/registry-ui-widget-library.md]
related: []
tags: [registry, ui, widgets, react, forms, change-request, typescript, redux]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/ui-engineering-design/registry-ui-widget-library.md`, part of the OpenG2P registry UI engineering design section.

## Summary

The Registry UI Widget Library (`@openg2p/registry-widgets`) is a React component system for building dynamic, schema-driven forms and UIs in the OpenG2P registry ecosystem. It is built with TypeScript and Redux and follows a plugin-based, layered architecture spanning Application → Widget Registry → Widget Components → Core Hooks → State Management → Utility layers. The library's central architectural commitment is to the change request workflow pattern: all registry data modifications are designed to flow through audit-tracked, approval-gated change requests rather than direct edits. It ships 19+ pre-built widgets and supports multi-path data binding, JSON-schema-based i18n, advanced conditional logic, section-level editing, and extensible widget registration — all without imposing CSS styling on host applications.

## Key claims

- The package is published as `@openg2p/registry-widgets`.
- The library uses a hierarchical Section → Panel → Widget layout model with CSS Grid integration.
- Multi-path data binding allows a single widget to read from and write to multiple dot-notation data paths simultaneously, configured declaratively in JSON.
- The change request workflow is described as "fundamental" to the library's architecture, not an optional add-on; every section-level save is designed to produce a change request for backend approval.
- CRView mode is a special read-only display mode that surfaces audit metadata (`createdBy`, `createdDate`, `approvedBy`, `approvedDate`) from either schema data or the Redux store.
- The library includes 19 pre-built widget types covering: text input (with masking, case control), number input, date/datetime input, phone input, currency input, file input (with preview and base64 serialisation), simple display table, editable CRUD table, array, iterable accordion, profile, boolean (checkbox/radio/toggle), and read-only display.
- Validation supports built-in rules (required, regex, min/max), Zod schema integration, pre-configured validators for email/phone/URL, and custom validator functions; validation fires on blur and on change.
- The `useBaseWidget` hook encapsulates state management, validation, conditional logic, data source loading, and formatting; widget components do not interact with Redux directly.
- The `translateUISchema` utility recursively translates entire UI schemas using translation key strings, enabling multi-language support without code changes.
- Conditional logic supports show, hide, enable, and disable actions with operators: equals, notEquals, notEmpty, empty, greaterThan, lessThan, contains, notContains.
- Data sources for option-based widgets can be static (inline schema), API-fetched (with dependency-based loading and response key mapping), or schema-reference-based.
- The library provides unstyled base components with no CSS framework dependency; it is designed for use with Tailwind CSS.
- Redux DevTools are supported for debugging widget state.

## Terminology introduced

- **@openg2p/registry-widgets** — the npm package name for the Registry UI Widget Library.
- **CRView mode** — a read-only viewing mode for change requests that displays audit trail metadata automatically.
- **Change request workflow** — the architectural pattern requiring registry data modifications to be submitted as change requests for approval rather than applied directly.
- **UISchema** — the JSON configuration document that the library parses to render sections, panels, and widgets.
- **Widget Registry** — the plugin system that maps widget-type names to React component implementations at runtime.
- **Widget Slice** — the Redux slice that owns all widget values, errors, touched states, loading states, and data source options.
- **useBaseWidget** — the core React hook providing state, validation, conditional logic, formatting, and data source loading to widget components.
- **useWidgetTranslation** — the React hook providing i18n support to widget components.
- **translateUISchema** — the utility function that recursively substitutes translation keys throughout a UISchema.
- **Multi-path data binding** — the ability of a single widget to bind to multiple named data paths simultaneously via a path-map configuration object.
- **Section-level editing** — the pattern of allowing individual sections to toggle between view and edit modes with independent save callbacks and change tracking.
- **Iterable Accordion** — the widget type for repeating data structures rendered as expand/collapse accordion items.
- **Profile widget** — the widget type for displaying beneficiary/user identity by composing image, name, and ID from multiple data paths.

## Cross-references

- OpenG2P Registry (the primary consumer of this library)
- Change request approval workflows (backend system that receives section-level change submissions)
- Redux and Redux DevTools (state management dependency)
- Zod (optional validation schema dependency)
- TypeScript (language the library is authored in)
- Tailwind CSS (recommended styling integration)
- Miro (external architecture diagram referenced but not captured in raw/)

## Notes for synthesis

- The source enumerates "19 pre-built widgets" by count but the inline list groups them into roughly 11–12 categories; the exact widget-type count cannot be independently verified from this document alone.
- No package version, semantic version range, npm registry URL, or GitHub repository link is provided; the entity synthesis pass should locate the source repository separately.
- The architecture diagram is hosted externally on Miro (`miro.com/app/board/uXjVGPIon0M`) and is not mirrored in `raw/`; the diagram's content is partially described in prose but the full diagram is inaccessible from this source.
- The document states the library integrates with "backend change request approval workflows" but does not name or describe the backend service; the cross-repo synthesis pass should resolve which OpenG2P backend module handles change request approval.
- The source describes the `useBaseWidget` hook as handling formatting but does not specify whether formatting is applied to stored values or only to display values; this distinction matters for data integrity and should be flagged if a deeper entity page is produced.
