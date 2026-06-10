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
  - developer-zone
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 075ef8081813e04c11fa1d458f4d8a464d96a30d0b3791e7e0fcc657f832cf25
source_urls:
  - >-
    https://docs.openg2p.org/latest/utilities-and-tools/beneficiary-portal/developer-zone/react-next.js-project-structure
---
## Origin

GitBook page at `gitbook/utilities-and-tools/beneficiary-portal/developer-zone/react-next.js-project-structure.md`, part of the Beneficiary Portal developer documentation.

## Summary

This document specifies the recommended folder structure for the Beneficiary Portal's React/Next.js frontend, built on feature-first architecture principles. The top-level `src/` directory is divided into `app/` (Next.js App Router), `components/` (shared UI), `features/` (self-contained business logic modules), `shared/` (cross-feature utilities, services, types, constants), `context/` (global React context), `i18n/` (internationalisation routing), `commons/` (global styles), and a `middleware.ts` entry point. A key architectural element is the Next.js middleware layer, which acts as a reverse proxy routing all `/api/*` requests to a Python FastAPI backend, forwarding JWT authentication headers. The document also prescribes TypeScript path aliases and a Tailwind CSS configuration that spans all `src/` subdirectories.

## Key claims

- The project follows **feature-first architecture**: each feature under `features/` is self-contained with its own `components/`, `hooks/`, `services/`, `types/`, and `utils/` subdirectories.
- `middleware.ts` proxies frontend `/api/*` calls to a FastAPI backend at `NEXT_PUBLIC_FASTAPI_URL` with prefix `NEXT_PUBLIC_FASTAPI_API_PREFIX` (e.g. `http://localhost:8000/api/v1`).
- Authentication headers (JWT Bearer tokens) are forwarded by the middleware to the FastAPI backend automatically.
- Internationalization is handled via a `[locale]` dynamic route segment under `app/` and an `i18n/` directory for routing and request configuration.
- Shared state (user, auth, theme) is managed through React Context in `context/`; prop drilling is explicitly avoided.
- TypeScript path aliases (`@/components/*`, `@/features/*`, `@/shared/*`, etc.) are defined in `tsconfig.json` to avoid deep relative imports.
- The document prescribes avoiding re-exporting feature components through a central `@/components` barrel — feature imports must come from `@/features/feature-name` directly.
- Optional CMS integration with Strapi is hinted at via environment variable `NEXT_PUBLIC_STRAPI_URL`.

## Terminology introduced

- **Feature-first architecture** — organising code by product feature rather than by technical layer (components, hooks, services all co-located under a single feature folder).
- **App Router** — Next.js 13+ file-system routing mechanism; each folder under `app/` represents a route segment.
- **Middleware proxy** — `middleware.ts` acting as a transparent HTTP reverse proxy from the Next.js frontend to the FastAPI backend.
- **`[locale]`** — Next.js dynamic route segment used to namespace all pages under a language code for i18n.

## Cross-references

- FastAPI backend (the Python service this portal proxies to)
- Beneficiary Portal (the broader application this structure belongs to)
- Strapi CMS (optional content management integration referenced in environment variables)
- Next.js App Router
- Tailwind CSS
- NextAuth (referenced via `NEXTAUTH_URL` and `NEXTAUTH_SECRET` environment variables)

## Notes for synthesis

- This document is prescriptive/architectural guidance, not a description of an existing implemented codebase — it may represent an intended or in-progress structure rather than the actual current state of the Beneficiary Portal repository.
- No OpenAPI spec or repository source files are linked; the actual backend API surface is not documented here.
- The Strapi CMS integration is mentioned only via environment variables with no further explanation — its role in the Beneficiary Portal is unclear.
- NextAuth is referenced in the env variable list but not discussed in the document body; the authentication mechanism (NextAuth vs. direct JWT vs. OpenG2P IAM) is ambiguous.
