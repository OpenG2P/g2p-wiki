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
  - local-dev
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: 07d114cec5a665dfde31a4c1017fc718e0e5c390634ce2b8cda78728c2c95577
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/developer-install/openg2p-registry-staff-portal-ui
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/developer-install/openg2p-registry-staff-portal-ui.md`, documenting how to run the OpenG2P Registry Staff Portal UI locally against remotely deployed backend services.

## Summary

This source is a step-by-step developer install guide for running the Registry Staff Portal UI on a local machine. It assumes the backend services (Staff Portal API, IAM, Masterdata API, and AWE) are already deployed remotely. The setup involves configuring a local hostname, generating TLS certificates via `mkcert`, configuring Nginx as an HTTPS reverse proxy to the local Next.js dev server on port 3000, cloning `registry-platform`, and pointing `.env.local` at the remote services. An optional step allows developing against a locally built `ui-widgets` library instead of the published npm package.

## Key claims

- The Staff Portal UI lives at `registry-platform/ui/staff-ui` within the `OpenG2P/registry-platform` repository.
- Four remote services are required to already be running before the UI can function locally: Staff Portal API, IAM, Masterdata API, and AWE.
- The local dev server runs on port 3000; Nginx is used to front it on HTTPS at the local hostname `localstaff-ui.dev.openg2p.org`.
- TLS for local dev is handled by `mkcert`; certificates are placed in `/etc/nginx/ssl/`.
- Key `.env.local` variables are `BACKEND_API_URL`, `MASTERDATA_BACKEND_API_URL`, `IAM_URL`, `LOGIN_PROVIDER_ID`, `APPLICATION_MNEMONIC`, and `COOKIE_DOMAIN`.
- `APPLICATION_MNEMONIC` must be adjusted per registry environment (the example uses `farmer-registry-staff-portal`).
- A locally built widget library can be linked via `npm install @openg2p/registry-widgets@file:../ui-widgets/` instead of the published package.
- The full set of optional environment variables is documented in `ui/staff-ui/.env.example`.

## Terminology introduced

- **Staff Portal UI** — the Next.js frontend for the Registry Staff Portal, served locally via Nginx proxy.
- **APPLICATION_MNEMONIC** — an environment variable that identifies which registry environment the Staff UI is targeting (e.g., `farmer-registry-staff-portal`).
- **ui-widgets** — the `@openg2p/registry-widgets` component library, located at `registry-platform/ui/ui-widgets`, which can be used in local development mode via npm file-path linking.
- **localstaff-ui.dev.openg2p.org** — the conventional local hostname used for the dev instance of Staff UI.

## Cross-references

- Registry Staff Portal API (remote backend service required by this UI)
- IAM (Identity and Access Management service, required remotely)
- Masterdata API (required remotely)
- AWE (Approval Workflow Engine, required remotely)
- `registry-platform` repository (`OpenG2P/registry-platform` on GitHub)
- `@openg2p/registry-widgets` npm package / `ui-widgets` local library

## Notes for synthesis

- The guide is Linux/macOS-oriented (uses `/etc/hosts`, `systemctl`, Nginx sites-available pattern); no Windows instructions.
- The example `.env.local` hardcodes `dev.openg2p.org` domain values — synthesisers should note these are illustrative and must be replaced per deployment target.
- `COOKIE_DOMAIN` must align with the parent domain of the chosen hostname; this is a subtle misconfiguration risk worth flagging in any entity page covering Staff UI deployment.
- No version pins are stated for Node.js, npm, or Nginx; the guide assumes compatible tooling is already installed.
