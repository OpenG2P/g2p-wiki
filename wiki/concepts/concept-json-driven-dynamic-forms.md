---
title: "JSON-Driven Dynamic Forms"
type: concept
slug: concept-json-driven-dynamic-forms
sources:
  - raw/repos/openg2p-registry-gen2-ui-widgets/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/package.json
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/.env.example
related:
  - entity-openg2p-registry-gen2-ui-widgets
  - entity-openg2p-registry-gen2-staff-portal-ui
  - entity-openg2p-registry-gen2-deployment
  - concept-registry-thin-wrapper-pattern
  - concept-registry-ingestion-pipeline
  - comparison-registry-gen2-architecture
tags: [ui, forms, json-schema, widgets, react, concept]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Definition

JSON-driven dynamic forms is the pattern used in the OpenG2P Registry Gen 2 platform where all staff-facing input forms are defined as declarative JSON configurations rather than as hard-coded React component trees. A hierarchical schema — `SectionConfig` containing `PanelConfig` arrays, each containing `WidgetConfig` arrays — fully describes form structure, labels, validation rules, data source binding, conditional visibility, and layout. The `@openg2p/registry-widgets` library resolves widget names from a runtime registry and renders the corresponding input components from those configurations. Redux-backed state management, Zod validation, data-source binding (static arrays, API endpoints, or schema references), dirty tracking, and internationalisation are handled entirely inside the library. The result is that registry operators or system integrators can change any form's structure, labels, validation, and layout by editing JSON returned from the Staff Portal API, without touching application or library code. The `SectionBuilder` tool provides a dual-panel visual authoring interface for creating and editing these schemas.

## Where it appears

- [[entity-openg2p-registry-gen2-ui-widgets]] — The `@openg2p/registry-widgets` npm library (v1.1.0-dev.2) is the canonical implementation: it defines the `SectionConfig` / `PanelConfig` / `WidgetConfig` TypeScript schemas, ships 20 pre-built widgets, exposes `WidgetProvider`, `WidgetRenderer`, `SectionBuilder`, `JSONEditorPanel`, `useBaseWidget`, and `createWidgetStore`, and manages all runtime state via a Redux slice.
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — The Staff Portal UI consumes `@openg2p/registry-widgets` as a declared dependency. All registry management views, intake form screens, change-request workflows, and ingestion-configuration panels are rendered through the dynamic form layer.
- [[entity-openg2p-registry-gen2-deployment]] — The `openg2p-registry` Helm chart deploys the Staff Portal UI as a Kubernetes Deployment; at runtime the Staff Portal API serves `SectionConfig` JSON that the UI feeds to `WidgetRenderer`.

## Variants and decisions

- **Custom widget registration** — The Widget Registry layer accepts programmatic registration of new widget components by name. Host applications that need domain-specific inputs (e.g., a geo-hierarchy picker for a specific programme, or a land-parcel lookup for the Farmer Registry) can register custom widgets without forking the library. The 20 built-in widgets cover text, number, date, select, boolean, table, group, and layout types.
- **Data source binding strategy** — Widget data sources can be static arrays (small fixed lists; no network calls at render time), API endpoint URLs (dynamic lookups from master data or reference tables; requires network calls), or schema references. The choice affects form load latency and whether the form requires connectivity to ancillary services. The Staff Portal UI is configured with a dedicated `MASTERDATA_BACKEND_API_URL` for dynamic data sources.
- **Validation approach** — The library supports both declarative Zod schema strings in `widget-data-validation.zodSchema` and structured rule objects (`required`, `min`, `max`, `regex`). Both can be combined in a single widget config, which can produce redundant or conflicting rules; implementations should pick one approach per widget.
- **Visual authoring vs direct JSON editing** — `SectionBuilder` provides a GUI for tree-and-property editing; `JSONEditorPanel` provides raw JSON tree editing. Both target the identical `SectionConfig` type and can be used interchangeably. Authoring tools are most useful during initial setup; direct JSON editing is faster for small targeted changes.
- **Multi-path binding** — `widget-data-path` accepts either a dot-notation string (single field binding) or a `Record<string, string>` map (multi-path binding for widgets that read or write multiple fields simultaneously, such as an address compound widget). Multi-path binding increases configuration complexity but avoids splitting logically related fields into separate widgets.

## Related concepts

- [[concept-registry-thin-wrapper-pattern]] — All thin-wrapper domain registries (Farmer, NSR) share the same Staff Portal UI and widget library. Domain-specific form schemas — reflecting each domain's SQLAlchemy models and attribute lookups — are served as JSON by the domain's Staff Portal API and rendered through the shared widget layer without any UI code changes.
- [[concept-registry-ingestion-pipeline]] — The Staff Portal API's ingestion-configuration endpoints (key path definitions, semantic pattern rules, template specifications) return data that is rendered as dynamic forms in the Staff Portal UI. Operators configure the entire partner ingestion pipeline through this JSON-driven interface.
