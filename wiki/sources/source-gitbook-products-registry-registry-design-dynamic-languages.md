---
title: Dynamic Languages — Registry Frontend Design
type: source
slug: source-gitbook-products-registry-registry-design-dynamic-languages
sources:
  - gitbook/products/registry/registry/design/dynamic-languages.md
related: []
tags:
  - registry
  - i18n
  - frontend
  - design
  - configuration
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 721569ba2d62321d55829898f268db5c9a0d3e8d12b70518aa4ab2f6ce5be946
---
## Origin

GitBook design document at `gitbook/products/registry/registry/design/dynamic-languages.md`, describing the architecture for post-deployment language management in the OpenG2P Registry frontend.

## Summary

This document specifies a design for allowing registry admins to add new languages and upload translation files entirely after deployment — with no container rebuild, no environment-variable change, and no restart. The backend becomes the canonical source of truth for both language metadata and translation bundles; the bundled `/locales/*.json` files are retained only as a bootstrap fallback for local dev, cold-boot windows, and missing translations. A Next.js server-side cache keyed on a `languages` tag, invalidated on every admin mutation, is the mechanism that makes "upload now, live now" work. The design is described in three rollout phases: backend endpoints and seeding, wiring into the rendering pipeline, then the admin UI.

## Key claims

- Current locale hardcoding lives in four places: `src/i18n/routing.ts` (literal `['en', 'es', 'fr']`), `src/i18n/request.ts` (static `import()`), `src/components/layout/LanguageSwitcher.tsx` (hardcoded `LANGUAGE_CONFIG`), and `/locales/en.json|es.json|fr.json`.
- Two new backend resources are required: `GET/POST/PUT/DELETE /configuration/languages` (language metadata with `code`, `label`, `flag_url`, `is_default`, `enabled`) and `GET/PUT /configuration/languages/{code}/messages` (translation JSON blob).
- Backend is the primary source; `/locales/*.json` are fallback only and are never shown to admins as editable records.
- One-time migration seeds the backend from the existing `en.json`, `es.json`, `fr.json` bundled files.
- A new server-only module `src/i18n/language-registry.ts` wraps backend fetches in `unstable_cache` with a `languages` tag and a 300-second TTL.
- Every Next.js API proxy route under `src/app/api/configuration/languages/` must call `revalidateTag('languages')` on mutation success — this is what propagates changes immediately.
- `src/proxy.ts` (middleware) is rewritten to build `next-intl` routing dynamically from `getLanguages()` with a bootstrap fallback of the bundled locale filenames; the bootstrap is never used again after the first successful backend fetch.
- `LanguageSwitcher.tsx` stops hardcoding `LANGUAGE_CONFIG` and reads `languages` from `RuntimeConfigContext`, which is extended with one extra fetch in `clientSafeConfig`; no new client-side fetch is needed.
- Translation upload UI must validate the uploaded JSON key tree against `en`'s keyset; missing keys warn and fall back to `en` at render time.
- A `direction: 'ltr' | 'rtl'` field should be added to the language record and applied as `<html dir>` in `layout.tsx` for RTL support.
- The new `configuration/languages` admin routes must be gated behind the same RBAC checks as other configuration domains.
- No changes are needed to `next.config.ts`, `package.json`, the `next-intl` version, or `tailwind.config.ts`.

## Terminology introduced

- **Dynamic languages** — languages added or updated post-deployment entirely through the admin UI, without any rebuild or restart.
- **Language registry** — the new server-side module (`src/i18n/language-registry.ts`) that caches language metadata and translation bundles fetched from the backend.
- **Bootstrap locales** — the hardcoded fallback locale list (`['en', 'es', 'fr']`) used during cold boot or when the backend is unreachable; derived from the filenames present in `/locales/`.
- **Translation bundle** — a JSON blob with the same key shape as today's `en.json`, stored per language code in the backend and retrieved via `GET /configuration/languages/{code}/messages`.
- **`revalidateTag('languages')`** — the Next.js ISR cache invalidation call made on every mutation, which is the mechanism turning an admin upload into an immediately live change.

## Cross-references

- Registry frontend (Next.js application being modified)
- OpenG2P Registry backend (must implement the two new `/configuration/languages` endpoint families)
- next-intl (routing and i18n middleware framework in use)
- `ClientSafeConfig` / `RuntimeConfigContext` (existing per-request config-fetching pattern the new design extends)
- `registry-config` and `registry-theme` (existing backend configuration resources used as the direct design pattern)
- `proxyToBackend` utility (used by all Next.js API proxy routes including the new language routes)
- `registers/` and `data-models/` feature folders (cited as layout templates for the new `configuration/languages/` admin feature)

## Notes for synthesis

- This is a forward-looking design document, not a description of existing functionality. The backend endpoints (`/configuration/languages`) do not yet exist; the three-phase rollout plan makes clear the implementation is planned but not complete.
- The document explicitly states the backend endpoints are the one unavoidable prerequisite — entity pages for the registry backend should note these endpoints as pending.
- The pattern of `unstable_cache` + `revalidateTag` for configuration data is already established in the codebase (registry-config, registry-theme); the languages design is an extension of that pattern, not a new architectural decision.
- Cold-boot latency (milliseconds before first backend fetch) is acknowledged and accepted; only bootstrap locales match URLs during that window.
