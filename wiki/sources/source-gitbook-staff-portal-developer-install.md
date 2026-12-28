---
title: 'Developer Install: OpenG2P Staff Portal UI'
type: source
slug: source-gitbook-staff-portal-developer-install
sources:
  - gitbook/staff-portal/developer-install.md
related: []
tags:
  - staff-portal
  - developer-setup
  - nginx
  - frontend
  - npm
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: be84fd35ba8114d737d0358e572dde36224521c6dbe825951a7e6fa473df1e05
source_urls:
  - >-
    https://docs.openg2p.org/platform/portals-and-apps/staff-portal/developer-install
---
## Origin

GitBook documentation page at `gitbook/staff-portal/developer-install.md`, part of the OpenG2P Staff Portal UI developer documentation.

## Summary

This source provides step-by-step developer installation instructions for the OpenG2P Staff Portal UI, a frontend application hosted at `github.com/OpenG2P/openg2p-staff-portal-ui`. The setup involves cloning the repository, installing npm dependencies, configuring environment variables for IAM and Keycloak integration, and setting up Nginx as a reverse proxy. The development server runs on port 3000, with Nginx proxying requests from the domain `staff-portal.openg2p.my`. The application depends on an Openg2p IAM service being available at runtime.

## Key claims

- The Staff Portal UI repository is `git@github.com:OpenG2P/openg2p-staff-portal-ui.git`.
- Dependencies are managed via npm (`npm install`); development server launched with `npm run dev`.
- Required environment variables include: `IAM_URL`, `KEYCLOAK_LOGOUT_URL`, `LOGIN_PROVIDER_ID`, `COOKIE_DOMAIN`, and `REDIRECT_URL`.
- Example configuration points to `iam.openg2p.my` as the IAM URL and uses a Keycloak realm named `openg2p-staff` for logout.
- Nginx is used as a reverse proxy, forwarding traffic on port 80 for `staff-portal.openg2p.my` to `localhost:3000`.
- The Nginx configuration includes WebSocket upgrade headers (`Upgrade`, `Connection: upgrade`) suggesting the UI may use WebSocket connections.
- The application depends on the Openg2p IAM Service being up and running before the UI can function.
- The development server is accessible at `http://localhost:3000` or via the configured Nginx domain.

## Terminology introduced

- **Openg2p Staff Portal UI** — the frontend web application for the OpenG2P staff portal.
- **IAM_URL** — environment variable pointing to the OpenG2P Identity and Access Management service endpoint.
- **LOGIN_PROVIDER_ID** — environment variable identifying the login provider (value `"2"` in example config).
- **COOKIE_DOMAIN** — environment variable scoping session cookies across subdomains (e.g., `.openg2p.my`).
- **openg2p-staff** — the Keycloak realm used for staff portal authentication.

## Cross-references

- Openg2p IAM Service — the authentication/identity service the Staff Portal UI depends on; must be running before the UI starts.
- Keycloak — used as the identity provider, specifically with the `openg2p-staff` realm.
- OpenG2P Staff Portal (entity) — the frontend UI this install guide describes setting up.

## Notes for synthesis

- The example environment values use `.openg2p.my` as the domain, which appears to be a standard development/staging domain convention across OpenG2P components; this pattern may be worth noting in an entity page for the Staff Portal UI.
- The Nginx proxy buffer configuration is unusually large (`proxy_buffers 8 512k`, `large_client_header_buffers 8 256k`), suggesting the Staff Portal may deal with large headers or responses — possibly JWT tokens or large API payloads.
- The source does not describe the application's build process for production (`npm run build`), only the development workflow.
- `LOGIN_PROVIDER_ID` value of `"2"` is unexplained; synthesis should flag this as needing clarification in an entity page.
