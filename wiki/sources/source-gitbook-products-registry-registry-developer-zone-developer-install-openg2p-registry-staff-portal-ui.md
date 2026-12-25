---
title: Staff Portal UI — Local Developer Install
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-developer-install-openg2p-registry-staff-portal-ui
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/developer-install/openg2p-registry-staff-portal-ui.md
related: []
tags:
  - registry
  - staff-portal
  - developer-install
  - ui
  - local-development
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: 9da5c592b6609fee2f01f89dd5b7133f03795504b6a973cb30f5efb28b52b936
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/developer-zone/developer-install/openg2p-registry-staff-portal-ui
---
## Origin

GitBook page at `products/registry/registry/developer-zone/developer-install/openg2p-registry-staff-portal-ui.md` — part of the OpenG2P Registry developer documentation.

## Summary

This page describes how to run the OpenG2P Registry Staff Portal UI locally while targeting remotely deployed backend services. The setup uses Node.js/npm to build and serve the Next.js app, Nginx as a local TLS-terminating reverse proxy, and `mkcert` to generate a locally-trusted certificate for the development hostname `localstaff-ui.dev.openg2p.org`. The Staff UI is sourced from the `registry-platform` monorepo under `ui/staff-ui`. Four environment variables in `.env.local` wire the UI to the remote Staff Portal API, IAM, Masterdata API, and AWE services. An optional step allows developing against a locally built `ui-widgets` package.

## Key claims

- The Staff UI lives at `ui/staff-ui` inside the `registry-platform` monorepo (`github.com/OpenG2P/registry-platform`).
- Four remote services must be pre-deployed before local UI development: Staff Portal API, IAM, Masterdata API, and AWE.
- Required environment variables are `BACKEND_API_URL`, `MASTERDATA_BACKEND_API_URL`, `IAM_URL`, `LOGIN_PROVIDER_ID`, `APPLICATION_MNEMONIC`, `COOKIE_DOMAIN`, and `CSP_SRC_IMG`; the full optional set is documented in [`ui/staff-ui/.env.example`](https://github.com/OpenG2P/registry-platform/blob/develop/ui/staff-ui/.env.example).
- `APPLICATION_MNEMONIC` is a per-registry-environment identifier (e.g., `farmer-registry-staff-portal`) that must be adjusted per deployment target.
- Nginx is configured as an HTTPS reverse proxy on port 443 forwarding to the Next.js dev server on `localhost:3000`, with specific proxy buffer settings (`proxy_buffer_size 256k`, `proxy_buffers 8 512k`).
- An optional local widget development path exists: build `ui/ui-widgets` locally and install it via `npm install @openg2p/registry-widgets@file:../ui-widgets/`.
- Changing the local hostname requires coordinated updates to `/etc/hosts`, the TLS certificate, Nginx `server_name`/certificate paths, and `COOKIE_DOMAIN` in `.env.local`.

## Terminology introduced

- **APPLICATION_MNEMONIC** — a string identifier scoping the Staff UI instance to a specific registry environment (e.g., `farmer-registry-staff-portal`).
- **COOKIE_DOMAIN** — the parent domain under which session cookies are scoped; must match across UI and IAM.
- **ui-widgets / `@openg2p/registry-widgets`** — a shared widget library living in `ui/ui-widgets` within `registry-platform`, consumed by the Staff UI.
- **AWE** — an external service required by the Staff UI; acronym not expanded in this source.

## Cross-references

- Registry Staff Portal (Staff Portal API backend)
- IAM service (identity and access management)
- Masterdata API
- AWE service
- `registry-platform` repository
- [`ui/staff-ui/.env.example`](https://github.com/OpenG2P/registry-platform/blob/develop/ui/staff-ui/.env.example)

## Notes for synthesis

- The acronym "AWE" is not explained anywhere in the source; entity pages for the Registry or Staff Portal should clarify what AWE stands for and its role.
- The source targets a `farmer-registry` example deployment, but the instructions are generic — the entity page for the Staff Portal UI should note this configurability rather than hard-coding the farmer example.
- The buffer tuning values in the Nginx config (256k/512k) are presented without explanation; they may be relevant to known large-header issues with IAM tokens — worth flagging for the deployment/operations entity page.
