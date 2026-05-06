---
title: React/Next.js Project Structure for Beneficiary Portal
type: source
slug: >-
  source-gitbook-utilities-and-tools-beneficiary-portal-developer-zone-react-next-js-project-structure
sources:
  - >-
    gitbook/utilities-and-tools/beneficiary-portal/developer-zone/react-next.js-project-structure.md
related: []
tags:
  - beneficiary-portal
  - react
  - nextjs
  - frontend
  - architecture
  - developer-zone
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 075ef8081813e04c11fa1d458f4d8a464d96a30d0b3791e7e0fcc657f832cf25
source_urls:
  - >-
    https://docs.openg2p.org/latest/utilities-and-tools/beneficiary-portal/developer-zone/react-next.js-project-structure
---
## Origin

GitBook page at `gitbook/utilities-and-tools/beneficiary-portal/developer-zone/react-next.js-project-structure.md`, part of the Beneficiary Portal developer documentation.

## Summary

This document specifies the recommended folder structure for the Beneficiary Portal's React/Next.js frontend. It adopts a feature-first architecture where each business feature is self-contained under `src/features/`, with shared utilities, UI components, context providers, and i18n support housed in sibling directories. A `middleware.ts` file handles API proxying from the Next.js frontend to a Python FastAPI backend, forwarding JWT authentication headers and managing i18n routing. The document also details configuration files (`tsconfig.json`, `tailwind.config.ts`, `.env.local`) and import conventions to enforce clean module boundaries.

## Key claims

- The project uses Next.js 13+ App Router with `[locale]` dynamic segments for internationalization routing.
- The top-level `src/` directories are: `app/`, `components/`, `features/`, `shared/`, `context/`, `i18n/`, `commons/`, and `middleware.ts`.
- Each feature under `features/` is self-contained, containing its own `components/`, `hooks/`, `services/`, `types/`, `utils/`, and `index.ts`.
- `middleware.ts` proxies all `/api/*` requests to a FastAPI backend (configured via `NEXT_PUBLIC_FASTAPI_URL` and `NEXT_PUBLIC_FASTAPI_API_PREFIX`), forwarding Authorization headers and supporting all HTTP methods.
- Shared code lives in `shared/` (constants, services, types, utils) and `components/` (ui, layout, shared); cross-feature imports must go through these shared directories rather than importing directly across features.
- TypeScript path aliases (`@/components/*`, `@/features/*`, `@/shared/*`, etc.) are defined in `tsconfig.json` to avoid deep relative import paths.
- Tailwind CSS is configured to scan all `src/` subdirectories and includes the `@tailwindcss/forms` and `@tailwindcss/typography` plugins.
- The `.env.local` configuration supports both a FastAPI backend (`NEXT_PUBLIC_FASTAPI_URL`) and an optional Strapi CMS (`NEXT_PUBLIC_STRAPI_URL`, `STRAPI_API_TOKEN`), as well as NextAuth (`NEXTAUTH_URL`, `NEXTAUTH_SECRET`).
- React Context under `context/` is used for global state (user, auth, theme) to avoid prop drilling.

## Terminology introduced

- **Feature-first architecture** — an organizational pattern where all code for a business feature (components, hooks, services, types, utils) lives together in one directory rather than being split by technical layer.
- **App Router** — Next.js 13+ routing mechanism using file-system directories under `app/`; each folder is a route, `page.tsx` is the route component, `layout.tsx` is the layout wrapper.
- **`[locale]`** — Next.js dynamic route segment used to implement i18n URL routing (e.g., `/en/`, `/fr/`).
- **Barrel export / `index.ts`** — pattern of re-exporting a feature's or directory's public API through a single `index.ts` file for clean import paths.
- **API proxy middleware** — `middleware.ts` intercepts frontend `/api/*` calls and rewrites them to the FastAPI backend URL before the request leaves the Next.js server.

## Cross-references

- Beneficiary Portal (the product this structure belongs to)
- FastAPI backend (the Python service the middleware proxies to)
- Strapi CMS (optional content management backend referenced in environment variables)
- NextAuth (authentication library referenced in environment configuration)
- Tailwind CSS (utility-first CSS framework configured in `tailwind.config.ts`)

## Notes for synthesis

- The document is developer-facing scaffolding guidance, not a description of what the Beneficiary Portal actually does functionally; entity pages for the portal should draw feature intent from other sources.
- The Strapi CMS reference is marked "if using," indicating it is optional and may not be present in all deployments — entity pages should not assume Strapi is always present.
- No version numbers are given for Next.js, React, or Tailwind beyond "Next.js 13+"; the synthesis pass should not assert specific versions.
