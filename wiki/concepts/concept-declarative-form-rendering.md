---
title: Declarative Form Rendering
type: concept
slug: concept-declarative-form-rendering
sources:
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/repos/openg2p-registry-gen2-ui-widgets/package.json
  - raw/repos/openg2p-registry-gen2-ui-widgets/docs/section-builder-design.md
  - >-
    raw/repos/openg2p-registry-gen2-ui-widgets/docs/section-builder-host-integration.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/package.json
related:
  - entity-openg2p-registry-gen2-ui-widgets
  - entity-openg2p-registry-gen2-staff-portal-ui
  - comparison-registry-gen2-component-cluster
  - >-
    source-gitbook-products-registry-registry-design-ui-engineering-design-registry-ui-widget-library
  - >-
    source-gitbook-products-registry-registry-design-ui-engineering-design-widget-reference
  - >-
    source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregistersection
  - source-gitbook-products-registry-registry-design-intake-forms
tags:
  - registry
  - gen2
  - ui
  - frontend
  - json-schema
  - forms
  - widgets
created: 2026-05-05T00:00:00.000Z
updated: 2026-05-05T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-ui-widgets/blob/5d73b90b841d9a658b8534d4f3fe582bc9ff8c34/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-ui-widgets/blob/5d73b90b841d9a658b8534d4f3fe582bc9ff8c34/package.json
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-ui-widgets/blob/5d73b90b841d9a658b8534d4f3fe582bc9ff8c34/docs/section-builder-design.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-ui-widgets/blob/5d73b90b841d9a658b8534d4f3fe582bc9ff8c34/docs/section-builder-host-integration.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/package.json
---
## Definition

Declarative form rendering is the pattern used by OpenG2P Registry Gen2 to decouple form layout from application code. Sections and widgets are described as `SectionConfig` JSON documents — a hierarchy of Sections → Panels → Widgets — stored in the registry backend and loaded at runtime. The `@openg2p/registry-widgets` library ([[entity-openg2p-registry-gen2-ui-widgets]]) interprets these configurations and renders the appropriate React components, handling Redux state management, validation, conditional visibility, data binding to nested beneficiary record fields, and async data source resolution entirely within the library boundary. Registry administrators modify form structure by editing stored JSON, not by deploying frontend code. The [[entity-openg2p-registry-gen2-staff-portal-ui]] is the primary consumer of this library.

See also: [[source-gitbook-products-registry-registry-design-ui-engineering-design-registry-ui-widget-library]], [[source-gitbook-products-registry-registry-design-ui-engineering-design-widget-reference]].

## Where it appears

- [[entity-openg2p-registry-gen2-ui-widgets]] — the library itself. Defines `SectionConfig` schema, the 20-widget catalogue, `WidgetRenderer`, `SectionBuilder`, and `useBaseWidget` hook.
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — consumes the library as an npm dependency; renders registry management, intake form, and verifiable credential verification screens.
- [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregistersection]] — describes the `g2p_register_sections` table, the server-side storage for section configurations that the widget renderer consumes.
- [[source-gitbook-products-registry-registry-design-intake-forms]] — describes the intake form lifecycle (DRAFT → FINAL → APPROVED/REJECTED) which is driven through form submissions rendered by this library.

## Variants and decisions

**Why Redux over component-local state?** Multi-section forms require cross-section coordination: the Form Handle API must run validation and collect unsaved state across all sections simultaneously. Neither is tractable with React component-local state. Redux allows any section's dirty state to be aggregated at a single store level, and the Form Handle API to trigger validation across all mounted widget components in one call.

**`SectionBuilder` embedded in the library, not a separate tool.** The dual-panel JSON editor + visual tree tool ships inside the library package. Any host application that embeds `SectionBuilder` gains in-place schema editing without a separate admin deployment. This makes configuration authoring a feature of the product portal, not an out-of-band devops workflow.

**Custom widget extension via Widget Registry.** Host applications register custom React components by name (`widgetRegistry.register('my-widget', MyComponent)`). Those custom components receive full state management and validation from `useBaseWidget` without touching library internals. This is the primary extensibility point — teams can add domain-specific input widgets (e.g., a land-parcel map picker) without forking the library.

**Data binding path.** The `widget-data-path` field in a widget config uses dot-notation (e.g., `person.address.city`) to read and write nested fields in the beneficiary record object. Multi-path bindings (keyed record mapping) are also supported. The binding path is the join key between a widget instance and the domain data object — changing a field's path in the stored JSON remaps it to a different data location without code changes.

**Conditional logic evaluated on every Redux update.** Field visibility and enabled-state (`isVisible`, `isEnabled`) are recomputed on every store change. Hidden widgets are excluded from submission payloads. This means conditional field logic (show field B only when field A has value X) is configuration-level, not code-level.

**Package naming transition.** The Staff Portal UI's `package.json` references both `@openg2p/registry-widgets` (scoped, current package name) and `registry-widgets` (unscoped, legacy name). This indicates a package-naming migration is in progress; some UI screens may still reference the unscoped package until the migration completes.

## Related concepts

- [[concept-registry-domain-extension]] — domain registries configure section layouts via `SectionConfig` JSON stored in metadata tables; the widget library renders those configurations without modification.
