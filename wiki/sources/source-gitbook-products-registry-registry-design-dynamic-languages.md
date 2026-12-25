---
title: Dynamic Languages — Registry Staff Portal Design
type: source
slug: source-gitbook-products-registry-registry-design-dynamic-languages
sources:
  - gitbook/products/registry/registry/design/dynamic-languages.md
related: []
tags:
  - registry
  - i18n
  - localisation
  - staff-portal
  - frontend
  - design
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: 2f61526df2c0704e03f564167060473fa5929872efb08869a24280f2a88922c1
source_urls:
  - 'https://docs.openg2p.org/products/registry/registry/design/dynamic-languages'
---
## Origin

GitBook documentation page under `products/registry/registry/design/dynamic-languages.md`, describing the design for runtime-configurable language support in the OpenG2P Registry Staff Portal frontend.

## Summary

The document specifies a design that removes hardcoded locale lists from the Staff Portal (currently `['en', 'es', 'fr']`) and replaces them with a backend-driven registry, so admins can add languages and upload translation files from the UI without any rebuild, image change, env-var modification, or container restart. The backend becomes the primary source of truth for language metadata and translation bundles; the bundled `/locales/*.json` files are retained only as a bootstrap/fallback for cold-start and backend-unreachable scenarios. Cache invalidation via Next.js `revalidateTag('languages')` on each mutation is what makes uploads take effect immediately. The plan is delivered in three phases: backend foundations, wiring into rendering, then admin UI.

## Key claims

- Today's hardcoded locale list lives in [`src/i18n/routing.ts`](https://github.com/OpenG2P/staff-portal/blob/develop/src/i18n/routing.ts), [`src/i18n/request.ts`](https://github.com/OpenG2P/staff-portal/blob/develop/src/i18n/request.ts), and `LanguageSwitcher.tsx`; translation files live only on the filesystem in `/locales/`.
- The backend must expose two new resource groups: language metadata (`GET/POST/PUT/DELETE /configuration/languages`) and translation bundles (`GET/PUT /configuration/languages/{code}/messages`).
- The Staff Portal already uses a `registry-config` / `registry-theme` pattern (cached via `ClientSafeConfig`, `RuntimeConfigContext`) that the language feature reuses — no new caching infrastructure is needed.
- Primary-plus-fallback is a strict one-way relationship: backend cache is primary, bundled `/locales/*.json` is fallback only; there is no per-request or per-user choice between them.
- `revalidateTag('languages')` called by every mutation API route is the sole mechanism that makes "upload now → live now" work.
- After the first successful backend fetch, bootstrap locales are unused until the next cold boot; the cold-boot window is described as milliseconds in practice.
- No changes are required to `next.config.ts`, `package.json`, `next-intl` version, or `tailwind.config.ts`.
- The `LanguageSwitcher` component should read language list from `RuntimeConfigContext` rather than making a new client-side fetch.
- Translation file uploads must be validated against the `en` keyset: missing keys trigger a warning and fall back to `en` for that key; extra keys are also flagged.
- RTL support should be added cheaply up front by including a `direction: 'ltr' | 'rtl'` field on each language record and setting `<html dir>` in `layout.tsx`.
- The admin UI must not expose the bundled `/locales/*.json` as records; the fallback is invisible to the admin — only backend-sourced records are shown.
- Permissions for the `configuration/languages` routes must be gated behind the same RBAC checks used for other configuration domains.

## Terminology introduced

- **Dynamic languages** — the design pattern where language definitions and translation bundles are stored in the backend and loaded at runtime, with no rebuild required.
- **Bootstrap locales** — the hardcoded fallback locale list (`['en', 'es', 'fr']`) derived from bundled `/locales/*.json` files, used only during cold boot or when the backend is unreachable.
- **Language metadata** — a backend record holding `code`, `label`, `flag_url`, `is_default`, and `enabled` fields for one locale.
- **Translation bundle** — the JSON blob stored per locale in the backend, same shape as the existing `en.json` / `es.json` / `fr.json` files.
- **`language-registry.ts`** — the new server-only module (`src/i18n/language-registry.ts`) responsible for the cached backend fetch and bundled fallback for language data.
- **`revalidateTag('languages')`** — Next.js cache invalidation call issued by every mutation API route to make changes live immediately.
- **`RuntimeConfigContext`** — existing client-side context already populated server-side in `app/[locale]/layout.tsx`; extended to carry the `languages` list so `LanguageSwitcher` needs no additional fetch.
- **`ClientSafeConfig`** — existing server-side config cache (`src/app/api/_lib/client-safe-config.ts`) extended to include the `languages` payload.

## Cross-references

- Registry Staff Portal (frontend, `staff-portal` repository on OpenG2P GitHub)
- `next-intl` (third-party localisation library for Next.js)
- `registry-config` and `registry-theme` configuration patterns already present in the Staff Portal
- `proxyToBackend` utility used by existing Next.js API proxy routes
- OpenG2P Registry backend (must implement `/configuration/languages` and `/configuration/languages/{code}/messages` endpoints)
- RBAC / IAM permission system used to gate configuration routes

## Notes for synthesis

- The design is entirely speculative/forward-looking ("must be built", "new page", rollout phases) — it describes an intended architecture, not a shipped feature. Entity pages for the Staff Portal and Registry backend should distinguish between current state and this planned state.
- The document references specific source file paths in the `staff-portal` GitHub repo ([`src/i18n/routing.ts`](https://github.com/OpenG2P/staff-portal/blob/develop/src/i18n/routing.ts), `src/proxy.ts`, etc.) — useful pointers for a repos-level entity page on the Staff Portal.
- The backend endpoint shape mirrors existing `registry-config` patterns; a cross-reference to whatever entity page covers the Registry backend configuration surface would be valuable.
- No explicit mention of which sprint, milestone, or version targets this design, so it cannot be dated beyond the document ingest date.
- The design has a dependency ordering constraint: backend endpoints must exist before Phase 2 or Phase 3 work can proceed; this is worth capturing in any playbook derived from this document.
