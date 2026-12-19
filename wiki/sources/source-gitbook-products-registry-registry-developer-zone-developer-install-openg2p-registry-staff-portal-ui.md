---
title: Staff Portal UI — Developer Install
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
  - frontend
  - local-development
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 3c3f7e9a7553b536b77e81e1c2ae19ef64862d04ed3e9d721ed21023786e6bd3
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/developer-install/openg2p-registry-staff-portal-ui
---
## Origin

GitBook page at `products/registry/registry/developer-zone/developer-install/openg2p-registry-staff-portal-ui.md` — a developer guide for running the OpenG2P Registry Staff UI locally against remotely deployed backend services.

## Summary

This guide describes how to run the Registry Staff UI (a Next.js application located at `registry-platform/ui/staff-ui`) on a local machine while pointing it at already-deployed remote services. The setup uses mkcert for local TLS, Nginx as an HTTPS reverse proxy forwarding to localhost:3000, and a `.env.local` file to wire the UI to its remote dependencies. An optional step allows substituting a locally built `ui-widgets` library for iterating on the widget layer. The guide is scoped to the Staff UI alone; the four backend services it depends on (Staff Portal API, IAM, Masterdata API, AWE) are assumed to be running in a shared dev environment.

## Key claims

- The Staff UI lives in `registry-platform/ui/staff-ui` within the `OpenG2P/registry-platform` monorepo.
- Local hostname `localstaff-ui.dev.openg2p.org` is registered in `/etc/hosts`; mkcert issues a TLS cert for it; Nginx proxies HTTPS:443 → HTTP localhost:3000.
- Required remote services: Staff Portal API, IAM, Masterdata API, AWE — all must be deployed before the local UI can function.
- Key `.env.local` variables: `BACKEND_API_URL`, `MASTERDATA_BACKEND_API_URL`, `IAM_URL`, `LOGIN_PROVIDER_ID`, `APPLICATION_MNEMONIC`, `COOKIE_DOMAIN`, `CSP_SRC_IMG`.
- `APPLICATION_MNEMONIC` distinguishes which registry environment the portal targets (e.g., `farmer-registry-staff-portal`).
- The optional local widget workflow links `@openg2p/registry-widgets` via `npm install @openg2p/registry-widgets@file:../ui-widgets/` after building the library in-place.
- Full set of optional environment variables is documented in `ui/staff-ui/.env.example`.

## Terminology introduced

- **Staff UI** — the Next.js frontend for the OpenG2P Registry Staff Portal, served at the staff-facing URL.
- **ui-widgets** (`@openg2p/registry-widgets`) — a shared component/widget library consumed by the Staff UI; lives in `registry-platform/ui/ui-widgets`.
- **APPLICATION_MNEMONIC** — environment variable that identifies which registry instance the staff portal is configured for (e.g., `farmer-registry-staff-portal`).
- **AWE** — a backend service listed as a prerequisite alongside Staff Portal API, IAM, and Masterdata API; acronym not expanded in this source.

## Cross-references

- Registry Staff Portal UI (the application being run locally)
- Registry Platform monorepo (`OpenG2P/registry-platform`)
- Staff Portal API (remote backend dependency)
- IAM service (remote dependency for authentication)
- Masterdata API (remote dependency)
- AWE service (remote dependency; purpose not described here)

## Notes for synthesis

- AWE is referenced as a required service but its full name and purpose are not explained in this source; synthesis should resolve it from other sources.
- The guide targets a specific dev hostname (`*.dev.openg2p.org`); the `COOKIE_DOMAIN` note implies multi-environment deployment uses different parent domains.
- No mention of Docker or Kubernetes for the local Staff UI itself — the local run is purely Node/Nginx, which is atypical compared to other OpenG2P components that prefer containerised dev setups.
