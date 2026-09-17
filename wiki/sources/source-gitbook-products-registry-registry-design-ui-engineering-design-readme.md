---
title: Registry UI Engineering Design — Staff Portal and Widget System Overview
type: source
slug: source-gitbook-products-registry-registry-design-ui-engineering-design-readme
sources:
  - gitbook/products/registry/registry/design/ui-engineering-design/README.md
related: []
tags:
  - registry
  - ui
  - frontend
  - staff-portal
  - widget-library
  - schema-driven
  - next-js
  - react
  - change-request
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: 0bc4ffe64bebfbd241be7dedb064b87c73bea21ebb0704330632cc7f83142eca
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/ui-engineering-design
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/ui-engineering-design/README.md`, part of the OpenG2P Registry design documentation.

## Summary

The OpenG2P Registry staff portal is a single shared Next.js 16 / React 19 application (`openg2p-registry-staff-ui`) that serves all domain registries — Farmer Registry, National Social Registry, and others — through configuration and metadata rather than separate frontend codebases. A companion npm package, `@openg2p/registry-widgets`, implements the schema-driven widget engine that renders register detail screens, change-request review, and intake forms from a `Section → Panel → Widget` JSON hierarchy returned by the backend per section (`section_ui_schema`). Section saves never patch master data directly; instead the library computes `SectionChanges` that the portal submits as a change request. Browser code never holds bearer tokens in application JS: a Next.js BFF layer (route handlers) proxies all backend calls and stores tokens in HTTP-only cookies. Runtime branding, languages, and feature behaviour come from backend configuration, so domain registries differ only in data and metadata, not in code.

## Key claims

- All domain registry deployments share one Staff Portal Docker image (`openg2p/openg2p-registry-staff-ui`); customization is done through register metadata, `section_ui_schema`, themes, language packs, and environment variables — no forking.
- The UI schema hierarchy is **Section → Panel → Widget**; the backend returns `section_ui_schema` per section, and the widget library renders it without hard-coded field layouts.
- Section edits produce `SectionChanges` (old/new `records` + optional `section_files`) submitted as change requests; master data is never silently patched from the UI.
- The Next.js BFF (`proxyToBackend` + `requireAuth` route handlers) proxies all authenticated calls; access and ID tokens live in HTTP-only cookies (`X-Access-Token`, `X-ID-Token`), not in client-side JS.
- `@openg2p/registry-widgets` ships 22 built-in widget types keyed by string (`text`, `textarea`, `number`, `boolean`, `date`, `datetime`, `select`, `multi-select`, `radio`, `checkbox`, `file`, `phone`, `display`, `profile`, `table`, `dialog-table`, `header-section`, `scores-display`, `id-authentication`, `register-lookup`, `parent-lookup`, `geo-hierarchy`).
- `SectionsContainer` supports three render modes from the same library: **RegistryView** (live record + change-request save), **CRView** (read-only old/new comparison), and **IntakeForm** (multi-section registration accordion).
- Widgets do not call backend services directly; the host supplies a `dataSourceRequestHandler` that maps `(service, endpoint, method, params)` to authenticated BFF routes — keeping auth and CORS out of the widget library.
- RBAC uses `feature:action` permission strings (e.g., `changeRequest:approve`) loaded from IAM via `get_application_permissions_for_user` for the `APPLICATION_MNEMONIC` (typically `registry-staff-portal`); UI checks are convenience only — backend APIs are authoritative.
- Runtime branding is applied as CSS variables from registry configuration; `brandingToWidgetTheme` propagates the same theme to the widget library so widget chrome matches the active registry theme.
- Custom widgets can be added via `widgetRegistry.register({ widget: 'key', component: MyWidget })` without forking the portal; they participate in full binding/validation/conditional logic by calling `useBaseWidget`.
- A **Section Builder** (visual + JSONC editor) is included in the widget library for authoring `section_ui_schema` without hand-writing JSON.
- React Compiler is enabled in the Staff Portal Next.js config.

## Terminology introduced

- **Staff Portal** — the single shared UI Docker image and Next.js application for all OpenG2P Registry deployments.
- **`@openg2p/registry-widgets`** — the npm widget library package containing the schema renderer and all built-in widgets.
- **`section_ui_schema`** — backend-returned JSON schema describing a section's UI layout as a `Section → Panel → Widget` hierarchy.
- **Section / Panel / Widget** — the three-level nesting model for UI schema: Section is the save-and-edit unit; Panel is a layout container; Widget is a leaf field or composite control.
- **`SectionsContainer`** — widget library component that orchestrates multi-section rendering and selects the active mode.
- **RegistryView / CRView / IntakeForm** — the three render modes of `SectionsContainer`.
- **`RegistryWidgetProvider`** — Staff Portal host wrapper that maps branding and next-intl `t` into the widget library.
- **`WidgetProvider`** — widget library root: Redux store, theme CSS variables, data-source handler, `hostContext`, event bus.
- **`useBaseWidget`** — shared React hook providing value binding, validation, visibility conditions, and data-source loading for all widgets.
- **`widgetRegistry`** — plugin map from string type keys to React widget components; registers default widgets on package import.
- **`SectionChanges`** — the computed diff (old vs new `records` + `section_files`) produced when a section is saved, submitted to the change-request workflow.
- **`dataSourceRequestHandler`** — host-supplied adapter function that widgets call to fetch option lists via the BFF; keeps backend auth out of the widget library.
- **`hostContext`** — optional context object injected into `WidgetProvider` to supply host values (register id, record id) for lookup widgets.
- **`WidgetEventBus`** — cross-widget event system supporting `change`, `blur`, `focus`, `reload`, `clear` events for dependent-field cascades.
- **BFF (Backend for Frontend)** — Next.js route handler layer that proxies API calls and holds session tokens in HTTP-only cookies.
- **`APPLICATION_MNEMONIC`** — environment variable scoping RBAC permissions to a named portal instance (default: `registry-staff-portal`).
- **Section Builder** — dual visual/JSONC schema authoring tool included in the widget library.

## Cross-references

- OpenG2P Registry (product — the system this UI belongs to)
- registry-platform repository (monorepo containing `ui/staff-ui` and `ui/ui-widgets`)
- Registry Staff Portal API (backend target at `BACKEND_API_URL`)
- Masterdata API (secondary backend at `MASTERDATA_BACKEND_API_URL`)
- OpenG2P IAM / Keycloak (OIDC authentication provider)
- Change management / change-request workflow (the downstream consumer of `SectionChanges`)
- Dynamic UI rendering (feature page covering the same Section/Panel/Widget model)
- Registry themes (admin configuration of branding tokens)
- Dynamic languages (admin configuration of i18n message catalogues)
- Registrant Auth — OIDC widget (separate authentication widget for intake flows, not the staff session auth)
- Intake forms (feature using the IntakeForm render mode)
- Farmer Registry (example domain registry deployment)
- National Social Registry (example domain registry deployment)
- Novu (notification service integrated via `@novu/js`)
- Inji SDK (verifiable credentials / SD-JWT integration)

## Notes for synthesis

- This page is the parent overview for two child GitBook pages — `registry-ui-widget-library.md` and `widget-reference.md` — which cover widget-library internals and per-widget configuration in more detail. Those source pages should be synthesized separately and cross-linked.
- The 22 built-in widget type keys are enumerated here; the widget reference child page likely provides per-widget configuration detail that should be captured in its own source page.
- The BFF pattern (tokens in cookies, relative `/api/*` routes, `proxyToBackend`) is an architectural decision worth surfacing in an entity page for the registry-platform UI.
- Technology stack versions are explicit (Next.js 16, React 19, Tailwind CSS 4, Redux Toolkit) — useful for an entity page but may age quickly.
- The source confirms that UI-layer RBAC checks are for UX only; backend enforcement is authoritative — this is a security-relevant claim worth noting in any entity or concept page on authorization.
- No contradictions with other known sources detected; all claims are internally consistent with the Change management and Dynamic UI rendering pages referenced.
