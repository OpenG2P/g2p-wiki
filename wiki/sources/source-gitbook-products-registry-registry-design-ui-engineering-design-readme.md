---
title: UI Engineering Design — Registry Staff Portal
type: source
slug: source-gitbook-products-registry-registry-design-ui-engineering-design-readme
sources:
  - gitbook/products/registry/registry/design/ui-engineering-design/README.md
related: []
tags:
  - registry
  - ui
  - staff-portal
  - schema-driven
  - widget-library
  - frontend
  - nextjs
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 00d221118da87888c200f149da6940152d6b3e0e7bac655f7e83bd5ab54bbd68
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/ui-engineering-design
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/ui-engineering-design/README.md`, describing the engineering design of the OpenG2P Registry staff portal UI and its schema-driven widget system.

## Summary

The OpenG2P Registry staff portal is a single, config-driven Next.js 16 application served from the `registry-platform` repository under `ui/`. Domain registries (Farmer Registry, National Social Registry, etc.) do not ship separate frontend applications — they share one Staff Portal binary and customise behaviour through register metadata, UI schemas, themes, languages, and environment configuration. The UI is split into two packages: the Staff Portal (`openg2p-registry-staff-portal-ui` Docker image) and the widget library (`@openg2p/registry-widgets` npm package). Screen layouts are governed by a JSON UI schema hierarchy (Section → Panel → Widget), and all section edits produce change-request payloads rather than silently patching master data. The portal uses a Backend-for-Frontend (BFF) pattern where the browser calls Next.js route handlers that proxy to backend APIs, keeping bearer tokens in HTTP-only cookies. Runtime customisation of themes, languages, and feature flags comes from backend configuration without rebuilding the UI image.

## Key claims

- All domain registries share a single Staff Portal binary; differentiation is achieved entirely through data, metadata, and configuration — not code forks.
- The UI schema hierarchy is: **Section** (edit unit, feeds change-request workflow) → **Panel** (layout container) → **Widget** (leaf field or composite control).
- `SectionsContainer` supports three render modes: `RegistryView` (record view with section-level edit → change request), `CRView` (change-request / audit review), and `IntakeForm` (multi-section registration accordion).
- Widgets do not call backend services directly; the host supplies a `dataSourceRequestHandler` that maps data-source descriptors to authenticated BFF routes.
- Section saves compute `SectionChanges` (old vs new) and pass them to the host, which packages them as change requests — live master data is never silently patched from the UI.
- The BFF (`proxyToBackend`) attaches `Authorization: Bearer` from cookies; browser JS never holds bearer tokens for normal API calls.
- RBAC uses `feature:action` permission strings (e.g. `changeRequest:view`, `changeRequest:create`, `changeRequest:approve`); UI checks are a convenience layer — backend APIs remain authoritative.
- Brand colours are applied at runtime as CSS variables from registry configuration (`/registry-config/get_registry_configuration`); no image rebuild is required.
- Language catalogues are loaded primarily from backend language configuration, with bundled English as fallback.
- Custom widget types are registered via `widgetRegistry.register({ widget: 'key', component: MyWidget })` and gain binding, validation, and conditional logic by calling `useBaseWidget`.
- The Section Builder (visual + JSON) allows authors to create `section_ui_schema` without hand-writing JSON.
- React Compiler is enabled in the Staff Portal Next.js config.
- Technology stack: Next.js 16 App Router, React 19, Tailwind CSS 4, Redux Toolkit (widget subsystem), React Context (app shell), Zod + built-in widget rules for validation, next-intl for portal i18n, i18next inside the widget package.
- Staff Portal is published as a Docker image (`openg2p/openg2p-registry-staff-portal-ui`) running as user `nextjs` on port 3000.
- Widget library is published to npm as `@openg2p/registry-widgets` and built with Rollup.

## Terminology introduced

- **Staff Portal** — the single shared Next.js frontend for all OpenG2P domain registries.
- **Widget library / `@openg2p/registry-widgets`** — the npm package that contains the schema renderer, widget registry, and default widget set.
- **UI schema / `section_ui_schema`** — JSON structure (Section → Panel → Widget) returned by the backend that drives form rendering.
- **`WidgetProvider`** — root component that supplies Redux store, theme CSS variables, data-source handler, translate function, and event bus to all widgets.
- **`SectionsContainer`** — orchestrates multi-section rendering and selects the active mode (RegistryView, CRView, IntakeForm).
- **`useBaseWidget`** — shared React hook providing value binding, validation, visibility conditions, data-source loading, and formatting for all widgets.
- **`WidgetEventBus`** — cross-widget event mechanism for `change`, `blur`, `focus`, `reload`, and `clear` events.
- **Section Builder** — visual and JSON dual-mode schema authoring tool bundled in the widget library.
- **BFF (Backend-for-Frontend)** — Next.js route handlers that proxy browser requests to backend APIs and manage authentication cookies.
- **`proxyToBackend`** — BFF utility that attaches bearer tokens and wraps OpenG2P request/response envelopes.
- **`APPLICATION_MNEMONIC`** — environment variable identifying the portal application to IAM (typically `registry-staff-portal`).
- **`dataSourceRequestHandler`** — host-supplied callback that resolves widget data-source requests to authenticated BFF routes.
- **SectionChanges** — the delta payload computed by the widget library on section save, handed to the host to package as a change request.
- **`WidgetTheme`** — default OpenG2P colour tokens (gold, orange, purple, navy) applied under `.openg2p-widget-theme-root`.

## Cross-references

- Registry staff portal API (Staff Portal API / `BACKEND_API_URL`)
- Masterdata API (`MASTERDATA_BACKEND_API_URL`)
- OpenG2P IAM / Keycloak (identity provider and OIDC)
- Dynamic UI rendering (feature page)
- Registry themes (design topic)
- Dynamic languages (design topic)
- Change management (design topic)
- Registrant Auth — OIDC widget (separate flow for foundational-ID authentication during intake)
- Intake forms (design topic)
- Widget Library child page (`registry-ui-widget-library.md`)
- Widget Reference child page (`widget-reference.md`)
- Farmer Registry (domain registry sharing the Staff Portal)
- National Social Registry (domain registry sharing the Staff Portal)
- Novu (`@novu/js`) — in-app notification service
- Inji SDK / SD-JWT — verifiable credentials support
- `registry-platform` repository (monorepo containing portal and widget library)

## Notes for synthesis

- The source is thorough and internally consistent. The entity page for the Registry staff portal should characterise the BFF pattern, schema-driven rendering, and change-request-centric save model as the defining architectural choices — not mirror the technology stack table or the full routing table.
- The three render modes (RegistryView, CRView, IntakeForm) sharing one widget library is a non-obvious design decision worth surfacing in the entity page.
- The source explicitly states UI RBAC checks are a convenience layer and backend remains authoritative — worth noting in the entity rationale to avoid misleading implementers.
- Child pages (`registry-ui-widget-library.md`, `widget-reference.md`) are referenced but not included; a separate source page per child is expected.
- Key source file paths listed in the document (under `ui/staff-portal-ui/src/` and `ui/ui-widgets/src/`) are relative to `registry-platform` repo, not under `raw/` directly — the entity page's "Where to read deeper" should note this dependency on the repos ingest.
