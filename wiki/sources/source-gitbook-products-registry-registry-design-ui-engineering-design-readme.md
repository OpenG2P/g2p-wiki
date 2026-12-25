---
title: UI Engineering Design — OpenG2P Registry Staff Portal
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
  - next-js
  - rbac
  - theming
  - i18n
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: 8213ba0a302d13b8d73edb94119caffacfaf6a8d0c11f90e48f22d29ab41aa79
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/design/ui-engineering-design
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/ui-engineering-design/README.md`, part of the OpenG2P Registry product docs under the Design section.

## Summary

The OpenG2P Registry Staff Portal is a single, config-driven Next.js 16 application (React 19, Tailwind CSS 4) shared across all domain registries (Farmer Registry, Social Registry, etc.). Domain registries customise behaviour through register metadata, UI schemas, themes, language packs, and environment configuration rather than forking the codebase. The portal is backed by a widget library (`@openg2p/registry-widgets`) that renders a three-level JSON schema hierarchy — Section → Panel → Widget — into live forms for record view, change-request review, and intake forms. A Backend-for-Frontend (BFF) layer built into the Next.js route handlers keeps bearer tokens in HTTP-only cookies, proxies to backend APIs, and enforces CSP. RBAC uses `feature:action` permission strings supplied by OpenG2P IAM/Keycloak at runtime. All branding, language catalogues, and UI schemas are served from the backend, enabling runtime customisation without rebuilding the UI image.

## Key claims

- One Staff Portal Docker image (`openg2p/openg2p-registry-staff-ui`) serves all domain registries; domain differences come from metadata and UI schemas, not from a different React app.
- The UI schema hierarchy is Section → Panel → Widget; the backend returns a `section_ui_schema` per register section which the widget library renders.
- `SectionsContainer` supports three render modes: `RegistryView` (live record + change-request save), `CRView` (read-only NEW/OLD comparison), and `IntakeForm` (multi-section registration accordion).
- Editing a section produces `SectionChanges` (old/new records + optional `section_files`) that the portal submits as a change request; master data is never silently patched from the UI.
- Browser code calls only relative `/api/...` BFF routes; the BFF attaches `Authorization: Bearer` from HTTP-only cookies and proxies to `BACKEND_API_URL` or `MASTERDATA_BACKEND_API_URL`.
- Authentication is OIDC via Keycloak; tokens are stored as cookies (`X-Access-Token`, `X-ID-Token`); the `/api/login` → `/api/me` → `/api/logout` flow is entirely BFF-managed.
- Permissions are loaded from `/api/permissions` as `feature:action` strings (e.g. `changeRequest:view`, `changeRequest:approve`) for the application mnemonic `registry-staff-portal`.
- Brand colours (CSS variables: `--color-primary-first`, `--color-secondary-*`, etc.) are fetched from `/registry-config/get_registry_configuration` at runtime; Tailwind maps them via utility classes.
- The widget library ships 22 built-in widget types; new types are registered with `widgetRegistry.register({ widget: 'my-widget', component: MyWidget })`.
- `useBaseWidget` is the shared hook that provides value binding, validation, conditional visibility, data-source loading, and formatting to all widget components.
- Widget data sources are resolved through a host-supplied `dataSourceRequestHandler(service, endpoint, method, params)`, keeping widgets auth-agnostic and portable.
- The widget library is published as `@openg2p/registry-widgets` (npm, built with Rollup); the Staff Portal is published as a standalone Next.js Docker container on port 3000.
- File overlays allow domain images to pin Staff Portal and replace individual pages or components (reference: Farmer Registry) without forking.
- Redux Toolkit is scoped exclusively to the widget subsystem; application shell state uses React Context.
- React Compiler is enabled in the Next.js config for the Staff Portal build.
- The Section Builder (visual + JSONC editor) is bundled in `@openg2p/registry-widgets` for schema authoring without hand-writing JSON.

## Terminology introduced

- **Staff Portal** — the config-driven Next.js application providing the registry operator UI, shared across all domain registries.
- **`@openg2p/registry-widgets`** — the npm widget library that renders JSON UI schemas into React forms.
- **Section / Panel / Widget** — the three-level UI schema hierarchy (`section_ui_schema`) used to describe register screens.
- **`section_ui_schema`** — JSON schema returned by the backend that fully specifies the layout and widget configuration for one register section.
- **SectionsContainer** — widget-library component that orchestrates multi-section render across RegistryView, CRView, and IntakeForm modes.
- **SectionChanges** — the data payload computed by the widget library on section save: `{ records: { old, new }, section_files? }`.
- **RegistryWidgetProvider** — Staff Portal wrapper that injects branding theme, next-intl `t`, and a shared `dataSourceRequestHandler` into `WidgetProvider`.
- **BFF (Backend-for-Frontend)** — Next.js route handlers that proxy authenticated requests from the browser to backend APIs.
- **`proxyToBackend`** — BFF utility that attaches bearer tokens and wraps OpenG2P request/response envelopes.
- **`useBaseWidget`** — hook providing the shared binding, validation, visibility, and data-source pipeline for all widget implementations.
- **`widgetRegistry`** — plugin registry mapping widget type strings to React components.
- **`WidgetEventBus`** — cross-widget event bus supporting `change`, `blur`, `focus`, `reload`, `clear` events for dependent-field coordination.
- **`brandingToWidgetTheme`** — Staff Portal function mapping registry branding configuration to a `WidgetTheme` for the widget library.
- **`APPLICATION_MNEMONIC`** — environment variable (typically `registry-staff-portal`) identifying the application to IAM for permission lookups.
- **Section Builder** — bundled visual and JSONC schema authoring tool for `section_ui_schema` without hand-writing JSON.
- **File overlay / `overrides/`** — domain-registry mechanism to replace individual Staff Portal pages or components in a pinned image without forking.
- **`hostContext`** — optional object passed to `WidgetProvider` that injects host-level values (e.g. register/record ids) into widgets such as `parent-lookup`.
- **`dataSourceRequestHandler`** — host-supplied callback that resolves widget data-source requests to authenticated BFF routes.
- **`geo-hierarchy` widget** — built-in widget type for geographic hierarchy selection with cascade helpers.

## Cross-references

- Registry Platform repository (`registry-platform`) — contains both `ui/staff-ui` and `ui/ui-widgets`
- Farmer Registry — reference implementation for file-overlay domain customisation
- Social Registry — domain registry sharing the Staff Portal
- OpenG2P IAM / Keycloak — identity provider for OIDC authentication and permission resolution
- Dynamic UI rendering feature (sibling GitBook page)
- Registry Themes (sibling GitBook page)
- Dynamic Languages (sibling GitBook page)
- Change Management (sibling GitBook page)
- Registrant Authentication OIDC widget (sibling GitBook section)
- Intake Forms (sibling GitBook section)
- Widget Library detail page (`registry-ui-widget-library.md`)
- Widget Reference page (`widget-reference.md`)
- UI Extendability page (`ui-extendability.md`)
- Role-Based Screen page (`role-based-screen.md`)
- Staff Portal developer install guide (developer-zone)

## Notes for synthesis

- This page is the top-level design overview; child pages (`registry-ui-widget-library.md`, `widget-reference.md`, `ui-extendability.md`, `role-based-screen.md`) carry detail on specific subsystems and should be ingested to complete the entity picture.
- The document states Next.js 16 and React 19 — these are forward-looking versions relative to the current ecosystem; synthesis should note version numbers as claimed in docs without asserting they represent released software.
- The change-request-centric save model (section edits → `SectionChanges` → change request rather than direct master-data patch) is a core architectural constraint that cross-cuts UI, API, and change-management subsystems and warrants a concept or cross-layer flow page.
- The `dataSourceRequestHandler` indirection is architecturally significant: it means the widget library has zero direct HTTP dependencies, all auth and routing is host-delegated — worth capturing in an entity page for the widget library.
- The document does not describe which specific backend endpoints supply `section_ui_schema` beyond mentioning "get-sections"; the Staff Portal API OpenAPI spec (`openapi-staff-portal.json`, referenced elsewhere) is the authoritative source for exact paths.
- File overlay / `overrides/` mechanism for domain customisation is briefly described here but covered in depth in `ui-extendability.md` — synthesis should defer detail there.

## Links in the source

- [ui/staff-ui/.env.example](https://github.com/OpenG2P/registry-platform/blob/develop/ui/staff-ui/.env.example)
