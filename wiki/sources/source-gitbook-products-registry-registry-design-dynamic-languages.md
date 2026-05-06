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
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 721569ba2d62321d55829898f268db5c9a0d3e8d12b70518aa4ab2f6ce5be946
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/dynamic-languages
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/dynamic-languages.md`, describing a proposed frontend design for runtime-configurable language support in the Registry UI.

## Summary

This design document specifies how the Registry frontend should be extended to allow admins to add languages and upload translation files entirely after deployment — without rebuilding the Docker image, changing environment variables, or restarting pods. The approach designates the backend as the primary source of truth for both language metadata (code, label, flag, enabled state) and translation bundles, with bundled `/locales/*.json` files retained solely as a cold-boot and dev-mode fallback. Two new backend resource endpoints (`/configuration/languages` and `/configuration/languages/{code}/messages`) are required, mirroring the existing `registry-config`/`registry-theme` pattern. A Next.js server-side cache with tag-based invalidation (`revalidateTag('languages')`) is the mechanism that makes admin uploads take effect immediately. A three-phase rollout is specified: backend foundations, wiring into rendering, then admin UI.

## Key claims

- Admins can add a new locale and upload its translation JSON entirely from the UI after deployment; no container rebuild or restart is required.
- The backend is the sole primary source for language metadata and translation bundles; `/locales/*.json` files are a fallback only, never edited by admins.
- Two backend REST resources must be created: `GET/POST/PUT/DELETE /configuration/languages` (metadata) and `GET/PUT /configuration/languages/{code}/messages` (translation blob).
- A new server-side module `src/i18n/language-registry.ts` wraps `unstable_cache` with a `languages` tag; every mutation API route must call `revalidateTag('languages')` to make changes live immediately.
- `next-intl` middleware (`src/proxy.ts`) must be rewritten as an async function that fetches the enabled locale list from the cache at request time, falling back to bootstrap locales (`en`, `es`, `fr`) when the backend is unreachable.
- `LanguageSwitcher.tsx` must be made data-driven by reading languages from `RuntimeConfigContext` instead of the hardcoded `LANGUAGE_CONFIG` map.
- The admin UI upload flow must validate an uploaded translation file's key tree against the `en` keyset and warn on missing or extra keys before saving.
- Each language record should carry a `direction: 'ltr' | 'rtl'` field, and `layout.tsx` should apply it to `<html dir>`.
- No changes are required to `next.config.ts`, `package.json`, the `next-intl` version, or `tailwind.config.ts`.
- The cold-boot window — during which only bootstrap locales URL-match — is described as milliseconds in practice.

## Terminology introduced

- **Dynamic languages** — languages and their translation files configured at runtime via the admin UI, without any rebuild or deployment change.
- **Bootstrap locales** — the hardcoded set (`en`, `es`, `fr`) derived from bundled `/locales/*.json` filenames, used only when the backend is unreachable at cold boot.
- **Language metadata** — the structured record for a locale: `code`, `label`, `flag_url`, `is_default`, `enabled`, and optionally `direction`.
- **Translation bundle** — the JSON blob (same shape as `en.json`) stored per locale at `/configuration/languages/{code}/messages`.
- **`language-registry.ts`** — the proposed new server-only module that encapsulates the cache and backend fetch logic for languages and messages.
- **`revalidateTag('languages')`** — the Next.js cache-invalidation call that every mutation API route must make to propagate admin changes to live requests immediately.
- **`ClientSafeConfig`** — existing server-side config payload (in `src/app/api/_lib/client-safe-config.ts`) to be extended with a `languages` array for consumption by `LanguageSwitcher`.

## Cross-references

- Registry frontend (the product this design targets)
- `registry-config` and `registry-theme` configuration endpoints (cited as the existing pattern to mirror)
- `RuntimeConfigContext` (existing context consumed in `app/[locale]/layout.tsx`)
- `next-intl` library (routing and middleware)
- Registry backend (must implement the two new `/configuration/languages` endpoints)
- Admin UI configuration section (existing `registers/` and `data-models/` feature folders cited as structural models)

## Notes for synthesis

- This is a **design document**, not a record of shipped code. The feature is unimplemented as of the document; no evidence that the backend endpoints exist yet. Confidence in any entity page derived from this should note "proposed / not yet implemented."
- The document acknowledges that without the two backend endpoints there is no path to "upload after deployment" — the backend work is a hard prerequisite and may be tracked separately.
- The rollout plan is three-phased; the admin UI (Phase 3) is explicitly the last deliverable, meaning partial implementations may exist mid-rollout.
- RTL language support (`direction` field) is described as "cheap to add up front" but is not listed in the required backend schema, creating a potential omission if the backend is implemented without it.
- The document does not specify RBAC roles for the new `configuration/languages` routes — only that they should mirror existing configuration-domain permissions.
