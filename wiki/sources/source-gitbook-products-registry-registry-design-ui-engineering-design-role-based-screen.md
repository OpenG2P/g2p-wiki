---
title: Role-based Screen — Staff Portal UI Engineering Design
type: source
slug: >-
  source-gitbook-products-registry-registry-design-ui-engineering-design-role-based-screen
sources:
  - >-
    gitbook/products/registry/registry/design/ui-engineering-design/role-based-screen.md
related: []
tags:
  - registry
  - staff-portal
  - ui
  - role-based-access
  - homepage
  - widgets
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 07d8b3b96b2d20700b72d96552cc9fe96599029f7f8922748edc85822e8cc764
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/ui-engineering-design/role-based-screen
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/ui-engineering-design/role-based-screen.md`, part of the Registry UI Engineering Design section.

## Summary

The document specifies how the Staff Portal assigns and renders one role-specific homepage per signed-in staff user. The backend (`POST /homepage/get_primary_screen`) determines the screen, enforces permissions, and returns a Screen JSON payload; the browser renders it using the `@openg2p/dashboard-widgets` component library. Eleven defined roles map to six named screen types (Intake, Locate, Queue, Command, Messages, Operations), each a composition of up to fourteen widget types. Users may personalise their own layout via `GET`/`PUT`/`DELETE /homepage/layout`, but hidden widgets remain hidden — permission enforcement runs on both client (display-only) and server (authoritative). A `data.source` key (not a URL) in each widget declaration drives the BFF-proxied data calls, and a `drill.route` drives click-through navigation.

## Key claims

- After sign-in the backend picks exactly one primary screen per user; multiple roles resolve to one screen by configured precedence.
- `POST /homepage/get_primary_screen` returns the full Screen JSON; the browser applies a display-only permission filter, then the API re-enforces permissions on every data call.
- An unknown widget `type` is silently skipped; a forbidden deep-link shows nothing.
- Eleven roles are defined, mapping to six screen types: Intake Officer → Intake; Intake Validator and Data Validator → Queue; Data Editor → Locate; Data Supervisor and Operations Administrator → Command; Integration Manager → Messages; Schema Designer, Integration Specialist, Reference Data Specialist, and Technical Administrator → Operations.
- Fourteen widget types are defined (`identity`, `context_bar`, `search`, `metric`, `action_bar`, `attention`, `chart`, `data_table`, `quality`, `activity`, `portfolio`, `operations`, `drafts`, `recent_records`, plus `config_shortcuts` for Operations only).
- `data.source` is a named key (e.g., `intake.pending`), not a URL; the host maps it to one of the eight homepage data-call endpoints and always passes `register`, `geography`, `time_window`, and `comparison` parameters.
- A widget's `scope` declaration controls whether it follows the context bar; the context bar choice is saved per screen.
- User layout customisation is personal: `PUT /homepage/layout` saves positions; `DELETE /homepage/layout` resets to the role default; it never changes another user's view.
- The browser calls `/api/homepage/*`; the BFF proxies all those calls to the Staff Portal API.
- The homepage permission set is a named subset of the full IAM permission catalog; `register:view` gates search, portfolio, recent records, and register metrics.
- The widget grid uses a 12-column model with `row`, `col`, `span`, and `rowSpan` position fields.

## Terminology introduced

- **Screen JSON** — the structured payload returned by `POST /homepage/get_primary_screen`, carrying widget descriptors with `id`, `type`, `position`, `config`, `permission`, `scope`, `data.source`, and `drill`.
- **`data.source`** — a named key (e.g., `intake.pending`) that the homepage host resolves to a BFF data call; explicitly not a URL.
- **Dashboard Widget registry** — the client-side registry that maps widget `type` strings to rendered React components via `@openg2p/dashboard-widgets`.
- **BFF (Backend for Frontend)** — the Staff Portal's server-side proxy layer at `src/app/api/homepage/` that forwards browser homepage requests to the Staff Portal API.
- **`drill.route`** — the route field in a widget's `drill` descriptor that a click follows; absent means the figure is not clickable.
- **scope** — a per-widget flag object (`{ "register": true, "time": true }`, etc.) that declares whether the widget reacts to context-bar changes.
- **Primary screen** — the single role-assigned default homepage; the starting point that personal layout customisation is layered on top of.
- **`filterScreenByPermission`** — the client-side utility in `@openg2p/dashboard-widgets` that performs display-only permission filtering before rendering.

## Cross-references

- Staff Portal UI (`ui/staff-ui`) — the Next.js application hosting the homepage route and BFF
- `@openg2p/dashboard-widgets` — the shared widget component library providing `ScreenRenderer`, `filterScreenByPermission`, and all built-in widget implementations
- Staff Portal API — the backend service that owns roles, screens, permissions, and all homepage data endpoints
- Registry IAM / permission catalog — the broader permission system of which the homepage permission set is a declared subset

## Notes for synthesis

- The document is a design specification; whether all eleven roles and six screen types are fully implemented in the current codebase is not stated and should be verified against `ui/staff-ui` source.
- The two-layer permission model (client hides, server enforces) is an explicit design decision worth carrying into the entity page for Staff Portal; the client filter is described as display-only and the API as authoritative.
- The separation of `data.source` as a key (not a URL) is a notable indirection layer — the host's key-to-call mapping is not documented in this source and may be a gap worth tracking.
- The `config_shortcuts` widget is described as "Operations only" and links to configuration pages; its exact scope within the permission catalog is not fully specified here.
