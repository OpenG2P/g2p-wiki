---
title: OpenG2P Beneficiary Portal UI — Developer Setup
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
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 5e9bbc9a7535a06dd5b26f855fc38f6c2df61ed9c93fb55383f54e3daf582ec1
source_urls:
  - >-
    https://docs.openg2p.org/latest/utilities-and-tools/beneficiary-portal/developer-zone/developer-setup/openg2p-beneficiary-portal-ui
---
## Origin

GitBook page at `gitbook/utilities-and-tools/beneficiary-portal/developer-zone/developer-setup/openg2p-beneficiary-portal-ui.md`, covering developer installation for the OpenG2P Beneficiary Portal UI.

## Summary

This source provides step-by-step developer setup instructions for the OpenG2P Beneficiary Portal UI, a Next.js frontend application hosted at `github.com/OpenG2P/openg2p-beneficiary-portal-ui`. The setup involves cloning the repository, installing npm dependencies, configuring environment variables for API routing, and configuring Nginx as a reverse proxy. The UI runs on port 3000 and is served under the `/selfservice` path; the Nginx configuration proxies `/v1/selfservice/` requests to the Beneficiary Portal Server running on port 8001. A local hosts entry is required for custom domain resolution during development.

## Key claims

- The UI repository is `github.com/OpenG2P/openg2p-beneficiary-portal-ui` and is installed via `npm install`.
- Three environment variables configure the UI: `NEXT_PUBLIC_BASE_PATH="/selfservice"`, `NEXT_PUBLIC_BASE_API_PATH="/v1/selfservice"`, and `NEXT_PUBLIC_LANGUAGES_SUPPORTED="en fr tl"`.
- The UI development server runs on `http://localhost:3000` via `npm run dev`.
- Nginx acts as a reverse proxy: `/selfservice` routes to the UI on port 3000; `/v1/selfservice/` routes to the Beneficiary Portal Server on port 8001.
- The example domain used in configuration is `selfservice17.openg2p.my`, with a redirect from `/` to `/selfservice`.
- The Nginx config file is placed at `/etc/nginx/sites-available/selfservice.conf` and symlinked into `sites-enabled`.
- A hosts file entry for the custom domain (`127.0.0.1 selfservice17.openg2p.my`) is required for the system to resolve the domain locally.
- The Beneficiary Portal Server must be running independently; its setup is covered in separate documentation.

## Terminology introduced

- **Beneficiary Portal UI** — the Next.js frontend component of the self-service portal, served under `/selfservice`.
- **Openg2p Portal Server** — the backend server (port 8001) that the UI communicates with via `/v1/selfservice` API path.
- `NEXT_PUBLIC_BASE_PATH` — environment variable setting the URL base path for the Next.js app.
- `NEXT_PUBLIC_BASE_API_PATH` — environment variable setting the API base path proxied to the backend.
- `NEXT_PUBLIC_LANGUAGES_SUPPORTED` — environment variable listing supported UI languages (English, French, Filipino/Tagalog).

## Cross-references

- OpenG2P Beneficiary Portal Server (the backend counterpart, running on port 8001)
- OpenG2P Beneficiary Portal (the broader self-service portal product)
- Nginx (external reverse proxy dependency)

## Notes for synthesis

- The source is purely a developer setup guide; it does not describe the UI's features, screens, or user flows.
- The example domain (`selfservice17.openg2p.my`) is illustrative; the synthesis pass should not treat it as a canonical production endpoint.
- No version pinning or Node.js version requirements are stated, which may be a gap for reproducibility.
- The reference to "Openg2p Portal Server documentation" is unlinked — the exact counterpart setup doc is not identified in this source.
