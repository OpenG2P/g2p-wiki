---
title: Dynamic Languages — Registry Staff Portal Design
type: source
slug: source-gitbook-products-registry-registry-design-dynamic-languages
sources:
  - gitbook/products/registry/registry/design/dynamic-languages.md
related:
  - entity-openg2p-deployment
tags:
  - registry
  - i18n
  - internationalisation
  - staff-portal
  - configuration
  - design
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 721569ba2d62321d55829898f268db5c9a0d3e8d12b70518aa4ab2f6ce5be946
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/dynamic-languages
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/dynamic-languages.md`, part of the Registry product design documentation.

## Summary

This document specifies the design for making the Registry Staff Portal's language configuration fully dynamic — allowing admins to add locales and upload translation files from the admin UI after deployment, with no container rebuild, restart, or environment-variable change required. The approach follows the existing `registry-config` / `registry-theme` pattern: the backend becomes the source of truth for language metadata and translation bundles, the Next.js server caches them with `unstable_cache` and a `languages` tag, and each mutation API route calls `revalidateTag('languages')` to make changes live immediately. Bundled `/locales/*.json` files are demoted to a bootstrap/fallback that only activates during cold boot or when the backend is unreachable. The rollout is split into three phases: backend endpoints and seeding, wiring into the Next.js rendering pipeline, and an admin UI.

## Key claims

- Today the locale list (`['en', 'es', 'fr']`) is hardcoded in `src/i18n/routing.ts`, translation files are filesystem-only under `/locales/`, and `LanguageSwitcher.tsx` has a hardcoded `LANGUAGE_CONFIG` map.
- The backend must expose two new resource groups: `GET/POST/PUT/DELETE /configuration/languages` for language metadata and `GET/PUT /configuration/languages/{code}/messages` for the translation JSON blob.
- The backend is the primary source of truth; `/locales/*.json` is strictly a fallback for cold-boot or unreachable-backend scenarios — never a source admins interact with.
- Cache invalidation via `revalidateTag('languages')` is the mechanism that makes an uploaded translation live immediately without a restart.
- The custom middleware (`src/proxy.ts`) must be rewritten to call `getLanguages()` (cached) to build `next-intl` routing dynamically, falling back to the bootstrap locale list if the backend is unreachable.
- `LanguageSwitcher.tsx` should read from `RuntimeConfigContext` (already populated server-side from `clientSafeConfig`) rather than a hardcoded map — no new client-side fetch required.
- The admin translation-upload flow must validate the uploaded JSON key tree against the `en` keyset before saving, warning on missing or extra keys.
- RTL support (`direction: 'ltr' | 'rtl'`) should be included in the language metadata record and applied via `<html dir>` in `layout.tsx`.
- The new `configuration/languages` admin routes must be gated behind the same RBAC checks used for other configuration domains.
- No changes are required to `next.config.ts`, `package.json`, `next-intl` version, or `tailwind.config.ts`.

## Terminology introduced

- **Dynamic languages** — locale support added/modified entirely from the admin UI post-deployment, without container changes.
- **Bootstrap locales** — the hardcoded fallback list (`['en', 'es', 'fr']`) derived from bundled `/locales/*.json` filenames, used only when the backend is unreachable on cold boot.
- **Language metadata** — a backend record carrying `code`, `label`, `flag_url`, `is_default`, `enabled` for one locale.
- **Translation bundle** — the JSON blob (same shape as today's `en.json`) stored per locale at `/configuration/languages/{code}/messages`.
- **`revalidateTag('languages')`** — Next.js cache-invalidation call that turns a mutation into an immediate live change.
- **`unstable_cache`** — Next.js server-side caching primitive used to cache language list and translation bundles with a `languages` tag.

## Cross-references

- Registry Staff Portal (Next.js UI) — the application being modified.
- Registry backend — must implement the new `/configuration/languages` endpoints.
- `registry-config` and `registry-theme` — existing backend configuration resources whose fetch-and-cache pattern this design replicates.
- `ClientSafeConfig` / `clientSafeConfig` — the existing server-side config payload mechanism being extended to include `languages`.
- `RuntimeConfigContext` — the client-side context that will deliver the language list to `LanguageSwitcher`.
- `next-intl` — the i18n library whose middleware is being made dynamic.

## Notes for synthesis

- This is a design document, not confirmed-shipped code; the backend endpoints (`/configuration/languages`) are described as "must be built" — their existence in production is unverified from this source alone.
- The document does not name which backend service owns the new endpoints; cross-referencing with the Registry Gen2 backend entity is needed to confirm placement.
- The three-phase rollout order matters for synthesis: Phase 1 (backend + seed) must precede Phase 2 (Next.js wiring) which must precede Phase 3 (admin UI). An entity page for the Staff Portal should reflect this phased dependency.
- RTL language support is listed as a "cheap to add up front" gotcha, implying it is not in the core scope but recommended — its actual implementation status is not established by this source.
