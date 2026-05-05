---
title: "JSON-Schema-Driven UI Rendering"
type: concept
slug: concept-json-schema-driven-ui
sources:
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/package.json
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/.env.example
related:
  - entity-openg2p-registry-gen2-ui-widgets
  - entity-openg2p-registry-gen2-staff-portal-ui
  - comparison-registry-gen2-architecture
  - concept-change-request-workflow
  - source-gitbook-products-registry-registry-design-ui-engineering-design-registry-ui-widget-library
  - source-gitbook-products-registry-registry-design-ui-engineering-design-widget-reference
  - source-gitbook-products-registry-registry-design-dynamic-languages
tags:
  - registry
  - ui
  - frontend
  - widgets
  - json-schema
  - gen2
  - react
created: 2026-05-05
updated: 2026-05-05
confidence: high
---

## Definition

JSON-Schema-Driven UI Rendering is the frontend architecture pattern used across OpenG2P Registry Gen2 portals. Instead of hard-coding form layouts in React component trees, form structures are stored as JSON configuration documents (`SectionConfig`) in the backend database. At runtime, the `@openg2p/registry-widgets` library reads these configurations and renders the appropriate React components — applying validation, conditional field visibility, and data binding entirely within the library boundary. A registry administrator can add, remove, or reorder form fields by editing a stored JSON document; the change takes effect without rebuilding or redeploying the frontend. This pattern is implemented by [[entity-openg2p-registry-gen2-ui-widgets]] and consumed primarily by [[entity-openg2p-registry-gen2-staff-portal-ui]]. It is documented in [[source-gitbook-products-registry-registry-design-ui-engineering-design-registry-ui-widget-library]] and [[source-gitbook-products-registry-registry-design-ui-engineering-design-widget-reference]].

## Where it appears

- [[entity-openg2p-registry-gen2-ui-widgets]] — the library implementing the rendering contract. Key exports: `WidgetRenderer` (renders a single widget from a config object), `SectionBuilder` (dual-panel design-time tool for authoring `SectionConfig` JSON — ships inside the library so any host application can embed in-place schema editing), `useBaseWidget` (core React hook providing value, error, touched, isVisible, isEnabled, onChange, data source options, and formatted value to any widget component). Ships 20 pre-built widget types across input, selection, layout, display, and tab categories. Distributed as an npm package (`@openg2p/registry-widgets`, MPL-2.0); not deployed as a standalone service.
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — the primary deployed consumer. Fetches `SectionConfig` JSON from the Gen2 backend API, passes it to the widget library, and submits resulting form payloads to the Staff Portal API. The partner import feature hard-wires `?data_model=dcivc` on submit, indicating DCI-VC is the current canonical ingest model for staff-triggered partner imports.
- [[source-gitbook-products-registry-registry-design-dynamic-languages]] — related design document specifying how administrators can add languages and upload translation files after deployment without rebuilding images, extending the same operator-configurable-without-deployment principle from form layout to localisation.

## Variants and decisions

**JSON config stored in backend vs. bundled in frontend build.** `SectionConfig` documents are fetched from the registry backend at runtime, not baked into the frontend bundle. This is the central architectural bet: form layout becomes an operator-configurable datum rather than a developer artefact. The trade-off is that malformed config JSON produces runtime rendering failures rather than build-time type errors, and form rendering requires a backend round-trip on page load.

**Redux for state management vs. component-local state.** Redux is used explicitly because multi-section forms require cross-section coordination — the Form Handle API must validate and aggregate dirty state across all sections simultaneously, and the dirty-tracking flag must span all mounted sections at once. Component-local state cannot satisfy either requirement. `WidgetProvider` / `createWidgetStore` scope a Redux store per form instance, so multiple independent forms on the same page do not share state.

**Custom widgets via name-based registration.** Host applications register custom widget components by name into the Widget Registry. Custom widgets consume the same `useBaseWidget` hook, receiving state management and validation for free without touching library internals. This allows domain-specific widgets (e.g., a land-parcel picker for Farmer Registry) to integrate into the rendered form without modifying the library.

**`SectionBuilder` shipped inside the library vs. as a separate tool.** The dual-panel schema authoring tool is embedded in the npm package rather than maintained as a separate application. Any host application that imports the library can embed in-place schema editing, enabling non-engineer system configurators to author layouts without access to a separate deployment.

**Two package names in transition.** Both `@openg2p/registry-widgets` (scoped) and `registry-widgets` (unscoped) appear in the Staff Portal UI's `package.json`, signalling a migration from the unscoped to the npm-scoped naming convention that is in progress. Some parts of the portal may still reference the unscoped version.

## Related concepts

- [[concept-change-request-workflow]] — form submissions from the Staff Portal UI feed into the intake form and change request lifecycle as their downstream persistence mechanism; the widget library's Form Handle API drives the client-side validation step before that submission.
