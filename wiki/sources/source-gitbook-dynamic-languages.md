---
title: Dynamic Languages — Registry Frontend Design
type: source
slug: source-gitbook-dynamic-languages
sources: [gitbook/products/registry/registry/design/dynamic-languages.md]
related: []
tags: [registry, i18n, languages, frontend, configuration, design]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook design document at `gitbook/products/registry/registry/design/dynamic-languages.md`, describing the planned architecture for post-deployment language management in the OpenG2P Registry frontend.

## Summary

This document specifies how the Registry frontend (a Next.js application) will be redesigned so that administrators can add languages and upload translation files entirely through the UI after deployment — no container rebuild, env-var change, or restart required. The core principle is a strict primary-plus-fallback relationship: the backend is the source of truth for language metadata and translation bundles, while bundled `/locales/*.json` files serve only as a cold-boot and offline fallback. The design introduces two new backend resource groups (`/configuration/languages` for metadata and `/configuration/languages/{code}/messages` for translation blobs), a new server-side `language-registry.ts` cache module using Next.js `unstable_cache` with tag-based invalidation, a rewritten middleware that builds `next-intl` routing from cached backend data, and a new admin UI feature for managing languages. Immediate effect after upload is achieved entirely through `revalidateTag('languages')` called on every mutation API route. The rollout is phased across three stages: backend foundations, rendering integration, and admin UI.

## Key claims

- Current locale list is hardcoded in three places: the literal array in `src/i18n/routing.ts`, the static dynamic import in `src/i18n/request.ts`, and the `LANGUAGE_CONFIG` constant in `src/components/layout/LanguageSwitcher.tsx`.
- The design mirrors the existing `registry-config` / `registry-theme` pattern — backend-fetched, cached in `ClientSafeConfig`, and consumed via `RuntimeConfigContext`.
- Two backend resource groups are required and described as "must be built": `GET/POST/PUT/DELETE /configuration/languages` (language metadata including code, label, flag URL, is_default, enabled) and `GET/PUT /configuration/languages/{code}/messages` (translation JSON blob).
- A new server-only module `src/i18n/language-registry.ts` wraps the backend fetches with `unstable_cache` at a 300-second TTL under the `languages` tag, with bundled-file fallback in `getMessages`.
- Cache invalidation via `revalidateTag('languages')` on every POST/PUT/DELETE is the sole mechanism that makes an uploaded translation go live immediately.
- Bootstrap locales (`en`, `es`, `fr`) derived from bundled `/locales/*.json` are used only during cold boot or when the backend is unreachable; after the first successful fetch they are never consulted again until the next pod restart.
- Translation uploads must be validated against the `en` keyset before saving: missing or extra keys trigger a diff summary and warning, but do not block save. Missing keys at runtime fall back to `en` for that key.
- `LanguageSwitcher.tsx` will be made data-driven by reading language list (code, label, flag URL) from `RuntimeConfigContext` rather than a hardcoded map; no new client-side fetch is needed.
- The `clientSafeConfig` payload is extended with a `languages` field requiring one extra backend fetch in `src/app/api/_lib/client-safe-config.ts`.
- No changes required to `next.config.ts`, `package.json`, `next-intl` version, or `tailwind.config.ts`.
- RTL support is recommended by adding `direction: 'ltr' | 'rtl'` to each language record and applying it to `<html dir>` in `layout.tsx`.
- The new `configuration/languages` admin routes must be gated behind the same RBAC checks as other configuration domains.
- One-time migration: existing `en.json`, `es.json`, `fr.json` are POSTed to the backend so they appear as editable records in the admin UI; admins never interact with the bundled files.

## Terminology introduced

- **Dynamic languages** — the capability for admins to add languages and upload translations post-deployment without any rebuild or restart.
- **Language registry** (`src/i18n/language-registry.ts`) — the new server-only module that owns all backend fetches for language metadata and translation bundles, with caching and fallback logic.
- **Bootstrap locales** — the hardcoded fallback locale set (`en`, `es`, `fr`) derived from bundled `/locales/*.json` filenames, active only during cold boot or backend unavailability.
- **Translation bundle** — the per-locale JSON blob (same shape as today's `en.json`) stored in the backend under `/configuration/languages/{code}/messages`.
- **Primary + fallback** — the strict layering where the backend is always attempted first and bundled files are only used on failure, never as an alternative choice per request.

## Cross-references

- OpenG2P Registry — the product (and its Next.js frontend) this design applies to.
- `registry-config` and `registry-theme` — existing configuration patterns this design explicitly mirrors.
- `ClientSafeConfig` (`src/app/api/_lib/client-safe-config.ts`) — the runtime config cache object being extended with a `languages` field.
- `RuntimeConfigContext` — the client-side React context through which `LanguageSwitcher` will consume the language list.
- `next-intl` — the internationalization library (specifically its `createMiddleware`, `defineRouting`, and `getRequestConfig` APIs) that the redesign wraps.
- `proxyToBackend` — the existing backend proxy utility reused by the new API routes under `src/app/api/configuration/languages/`.

## Notes for synthesis

- This is a **design specification for a planned feature**, not a description of currently implemented behaviour. Phrases like "must be built" and "new" throughout indicate the backend endpoints, admin UI, and `language-registry.ts` do not yet exist. Entity or concept pages derived from this source should clearly mark this as forward-looking.
- The document is scoped entirely to the Registry **frontend** (Next.js app). The backend service that must implement the `/configuration/languages` endpoints is a separate system; this source gives the API contract but does not describe the backend implementation.
- The phased rollout plan (Foundations → Rendering → Admin UI) implies intermediate states where the backend exists but the admin UI does not, or where the admin UI exists but RBAC is not yet applied. Synthesis passes should not assume all three phases have shipped together.
- The RTL recommendation ("cheap to add up front") is explicitly called a "gotcha" rather than a firm requirement — treat it as a strong recommendation, not a committed spec item.
