---
title: 'Staff Portal UI: Developer Install'
type: source
slug: source-gitbook-staff-portal-developer-install
sources:
  - gitbook/staff-portal/developer-install.md
related: []
tags:
  - staff-portal
  - developer-setup
  - frontend
  - nginx
  - keycloak
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: dc9a840e0fa8b987b5221061649e8a5618a58c5710258c34791caff363ab4385
source_urls:
  - 'https://docs.openg2p.org/latest/staff-portal/developer-install'
---
## Origin

GitBook page at `gitbook/staff-portal/developer-install.md`, describing local developer setup for the OpenG2P Staff Portal UI.

## Summary

This page provides a step-by-step developer installation guide for the OpenG2P Staff Portal UI, a frontend application hosted at `github.com/OpenG2P/openg2p-staff-portal-ui`. The setup involves cloning the repository, installing npm dependencies, configuring environment variables for IAM and Keycloak integration, and setting up Nginx as a reverse proxy. The development server runs on port 3000 and is proxied through Nginx to a local domain. The guide assumes that the OpenG2P IAM service is separately running and accessible.

## Key claims

- Repository is at `git@github.com:OpenG2P/openg2p-staff-portal-ui.git`.
- Dependencies are managed via npm (`npm install`); development server started with `npm run dev`.
- Required environment variables: `IAM_URL`, `KEYCLOAK_LOGOUT_URL`, `LOGIN_PROVIDER_ID`, `COOKIE_DOMAIN`, `REDIRECT_URL`.
- Example IAM URL: `http://iam.openg2p.my`; Keycloak logout URL points to realm `openg2p-staff` at `keycloak2.openg2p.org`.
- `LOGIN_PROVIDER_ID` is set to `"2"` in the example configuration.
- Nginx is configured as a reverse proxy forwarding traffic from `staff-portal.openg2p.my` (port 80) to `localhost:3000`.
- The Nginx config sets `proxy_buffer_size 256k`, `proxy_buffers 8 512k`, and `large_client_header_buffers 8 256k`.
- Local `/etc/hosts` must be updated to resolve `staff-portal.openg2p.my` to `127.0.0.1`.
- The OpenG2P IAM Service must be running independently before the staff portal UI can function.

## Terminology introduced

- **Staff Portal UI** — the frontend web application for OpenG2P staff-facing workflows, distinct from beneficiary-facing portals.
- **LOGIN_PROVIDER_ID** — an environment variable selecting the authentication provider; value `"2"` in the example (meaning unspecified in this source).
- **COOKIE_DOMAIN** — environment variable scoping session cookies to `.openg2p.my`.

## Cross-references

- OpenG2P IAM Service — must be running; referenced for its own documentation.
- Keycloak — used for authentication/logout, realm `openg2p-staff`.
- OpenG2P Staff Portal UI repository (`openg2p-staff-portal-ui`).

## Notes for synthesis

- The `LOGIN_PROVIDER_ID` value of `"2"` is used without explanation; synthesis of the IAM/Keycloak integration pages should clarify what provider IDs mean.
- No version pinning or Node.js version requirement is mentioned; entity pages should note this gap if found elsewhere.
- The Keycloak logout URL uses a different hostname (`keycloak2.openg2p.org`) than the IAM URL (`iam.openg2p.my`), suggesting these may be separate services or environments.
