---
title: Openg2p Beneficiary Portal UI — Developer Setup
type: source
slug: >-
  source-gitbook-utilities-and-tools-beneficiary-portal-developer-zone-developer-setup-openg2p-beneficiary-portal-ui
sources:
  - >-
    gitbook/utilities-and-tools/beneficiary-portal/developer-zone/developer-setup/openg2p-beneficiary-portal-ui.md
related: []
tags:
  - beneficiary-portal
  - developer-setup
  - frontend
  - nginx
  - nextjs
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 5e9bbc9a7535a06dd5b26f855fc38f6c2df61ed9c93fb55383f54e3daf582ec1
source_urls:
  - >-
    https://docs.openg2p.org/latest/utilities-and-tools/beneficiary-portal/developer-zone/developer-setup/openg2p-beneficiary-portal-ui
---
## Origin

GitBook page at `gitbook/utilities-and-tools/beneficiary-portal/developer-zone/developer-setup/openg2p-beneficiary-portal-ui.md`, documenting developer installation steps for the OpenG2P Beneficiary Portal UI.

## Summary

This source provides a step-by-step developer setup guide for the `openg2p-beneficiary-portal-ui` repository. The UI is a Next.js application served on port 3000, configured via three environment variables that set the base path (`/selfservice`), base API path (`/v1/selfservice`), and supported languages. Nginx acts as a reverse proxy, routing `/selfservice` to the Next.js dev server (port 3000) and `/v1/selfservice/` to the Openg2p Portal Server (port 8001). The guide covers cloning, dependency installation, Nginx configuration, local hosts file setup, and running the dev server.

## Key claims

- The repository is at `https://github.com/OpenG2P/openg2p-beneficiary-portal-ui.git`.
- The UI uses `npm` for dependency management and `npm run dev` to start the development server on port 3000.
- Three environment variables are required: `NEXT_PUBLIC_BASE_PATH="/selfservice"`, `NEXT_PUBLIC_BASE_API_PATH="/v1/selfservice"`, and `NEXT_PUBLIC_LANGUAGES_SUPPORTED="en fr tl"`.
- Nginx proxies `/selfservice` → `localhost:3000` (the Next.js app) and `/v1/selfservice/` → `localhost:8001` (the Portal Server backend).
- The example domain used in the Nginx config is `selfservice17.openg2p.my`; the root path redirects to `/selfservice`.
- The Beneficiary Portal UI depends on the Openg2p Portal Server being independently running on port 8001.

## Terminology introduced

- **Openg2p Beneficiary Portal UI** — the Next.js frontend for beneficiary self-service, mounted at `/selfservice`.
- **Openg2p Portal Server** — the backend API server the UI communicates with, running on port 8001; also referred to as "Beneficiary Portal Server".
- `NEXT_PUBLIC_BASE_PATH` / `NEXT_PUBLIC_BASE_API_PATH` — environment variables controlling the URL mount points for the Next.js app and its API calls.

## Cross-references

- Openg2p Portal Server (backend, port 8001) — referenced as a prerequisite; setup documented separately.
- Nginx — used as a reverse proxy between the UI and backend.

## Notes for synthesis

- The source is purely a setup/installation guide; it carries no information about the UI's features, pages, or component architecture.
- The language list (`en fr tl`) suggests multi-language support but the source gives no detail on how localisation is implemented.
- "Openg2p Portal Server" and "Beneficiary Portal Server" appear to be used interchangeably in the source — synthesis should verify whether these refer to the same artefact.
