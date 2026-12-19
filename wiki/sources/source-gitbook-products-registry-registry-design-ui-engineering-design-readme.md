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
  - widget-library
  - schema-driven
  - nextjs
  - react
  - bff
  - rbac
  - theming
  - i18n
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 9073fab2be58f362aef1536f8e0ab2552f162c5f9f3ec68b614bd130eb5a921f
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/ui-engineering-design
---
## Origin

GitBook page at `products/registry/registry/design/ui-engineering-design/README.md` in the OpenG2P documentation repository.

## Summary

The OpenG2P Registry staff portal UI is a single, config-driven Next.js 16 application (`openg2p-registry-staff-ui`) that serves all domain registries (Farmer Registry, Social Registry, etc.) through the same codebase, differentiated only by register metadata, UI schemas, themes, and language configuration. It is composed of two packages: the Staff Portal itself (application shell, routing, auth, RBAC, BFF proxies, branding) and `@openg2p/registry-widgets` (a schema renderer that maps a JSON hierarchy of Section → Panel → Widget into React UI). All backend calls from the browser go through a Next.js Backend-For-Frontend (BFF) layer, keeping bearer tokens in HTTP-only cookies. Section edits are never written directly to master data; they produce change-request payloads that enter the registry change management workflow.

## Key claims

- One Staff Portal Docker image (`openg2p/openg2p-registry-staff-ui`) serves all domain registries; customization is through metadata and UI schemas, not forks.
- The widget library renders a three-level JSON schema (`Section → Panel → Widget`) returned by the backend per register section (`section_ui_schema`).
- Three render modes share the same widget library: RegistryView (live record + change-request save), CRView (read-only OLD/NEW comparison), and IntakeForm (multi-section registration accordion).
- All browser-to-backend calls are relative `/api/…` routes handled by Next.js BFF route handlers; bearer tokens are stored in HTTP-only cookies and never exposed to client JS.
- RBAC uses `feature:action` permission strings loaded from IAM at session start; `useRbac()` / `<RequireAction>` provide declarative and imperative checks in the UI; backend APIs remain authoritative for enforcement.
- Branding (colours, theme tokens) and language catalogues are loaded at runtime from registry configuration — no image rebuild required for theme or language changes.
- 22 built-in widget types are registered via a string-keyed `widgetRegistry`; custom widgets extend the registry with `widgetRegistry.register(...)` and should call `useBaseWidget` to participate in binding, validation, and conditional logic.
- Domain registries that need page-level customization pin the Staff Portal image and overlay replacement files (`overrides/`) — Farmer Registry is the reference implementation; this is not a fork.
- Section saves compute a `SectionChanges` payload (old vs new `records` + optional `section_files`) passed to the host, which creates a change request rather than patching the master record.
- The `WidgetEventBus` provides loosely coupled cross-widget communication (change, blur, focus, reload, clear events), enabling dependent-field patterns such as geo-hierarchy cascades.
- React Compiler is enabled in the Next.js config for the Staff Portal build.
- Widget data sources are resolved by a host-supplied `dataSourceRequestHandler`, keeping widgets portable and CORS/auth in the BFF.
- `section_ui_schema` authoring is supported by a Section Builder (visual + JSONC editor) shipped inside the widget library package.

## Terminology introduced

- **Staff Portal** — the Next.js application shell that serves as the browser UI for all domain registries.
- **`@openg2p/registry-widgets`** — the npm package containing the schema renderer, widget registry, and built-in widgets.
- **Section / Panel / Widget** — the three-level JSON UI schema hierarchy returned by the backend and rendered by the widget library.
- **BFF (Backend-For-Frontend)** — the Next.js route handlers layer that proxies browser requests to backend APIs while managing auth tokens in HTTP-only cookies.
- **RegistryView / CRView / IntakeForm** — the three host render modes of `SectionsContainer`.
- **`widgetRegistry`** — the string-keyed plugin map that resolves `config.widget` type keys to React components.
- **`useBaseWidget`** — the hook that provides shared value binding, validation, visibility, data-source loading, and formatting for all widget components.
- **`SectionChanges`** — the structured payload (old/new records + files) computed at section save and passed to the host for change-request creation.
- **`WidgetEventBus`** — the cross-widget event bus for loosely coupled field communication.
- **`RegistryWidgetProvider`** — the Staff Portal wrapper that maps registry branding to `WidgetTheme` and wires next-intl translations into `WidgetProvider`.
- **`brandingToWidgetTheme`** — utility that converts registry brand config into the widget library's `WidgetTheme` shape.
- **File overlay** — the domain customization mechanism where a domain image pins Staff Portal and replaces individual pages or components without forking.
- **`APPLICATION_MNEMONIC`** — the runtime env key that identifies which IAM application's permissions to load (typically `registry-staff-portal`).
- **Section Builder** — the visual + JSONC authoring tool for `section_ui_schema`, shipped in the widget library.

## Cross-references

- Registry staff portal UI Docker image (`openg2p-registry-staff-ui`)
- Registry widgets npm package (`@openg2p/registry-widgets`)
- `registry-platform` repository (`ui/staff-ui`, `ui/ui-widgets`)
- OpenG2P IAM / Keycloak (authentication and permission provider)
- Farmer Registry (reference domain overlay implementation)
- Social Registry (domain registry sharing the same Staff Portal)
- Dynamic UI rendering feature (overlapping schema-driven rendering concept)
- Registry Themes (backend-driven CSS variable branding)
- Dynamic Languages (backend-driven i18n catalogues)
- Change management (the workflow that receives `SectionChanges` payloads)
- Registrant Authentication OIDC widget (separate intake-time auth flow)
- Intake Forms (multi-section registration flow using IntakeForm mode)
- Novu (`@novu/js`) — in-app notification service
- Inji SDK / SD-JWT — verifiable credentials support
- next-intl — i18n routing and message loading library

## Notes for synthesis

- The document lists exact Next.js route paths, env variable names, and source file paths. The entity page should characterise the routing and config surface and point at `.env.example` rather than enumerating every route or variable.
- The 22 built-in widget type keys are enumerated here; the entity page may list them briefly as a count-and-characterisation rather than a full table, unless the widget-reference child page warrants its own source page with the full detail.
- The BFF pattern (browser → relative `/api/…` → backend) is a cross-cutting security design decision worth capturing prominently in an entity page.
- The file-overlay customization mechanism (pin + `overrides/`) is distinct from the more common metadata/schema customization path and should be flagged as the escape hatch for page-level changes.
- The document references child pages (`registry-ui-widget-library.md`, `widget-reference.md`, `ui-extendability.md`, `role-based-screen.md`) that likely warrant separate source pages once ingested.
- React Compiler enablement is a notable build-time decision that affects how the portal handles re-renders; worth noting in a rationale section.
