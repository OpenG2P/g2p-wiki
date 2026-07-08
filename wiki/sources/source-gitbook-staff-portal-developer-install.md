---
title: 'Staff Portal UI: Developer Install'
type: source
slug: source-gitbook-staff-portal-developer-install
sources:
  - gitbook/staff-portal/developer-install.md
related:
  - entity-iam-service
  - entity-openg2p-iam-service
  - entity-openg2p-staff-portal-ui
tags:
  - staff-portal
  - developer-setup
  - frontend
  - nginx
  - iam
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: dc9a840e0fa8b987b5221061649e8a5618a58c5710258c34791caff363ab4385
source_urls:
  - 'https://docs.openg2p.org/latest/staff-portal/developer-install'
---
## Origin

GitBook page at `gitbook/staff-portal/developer-install.md` — developer installation guide for the OpenG2P Staff Portal UI.

## Summary

This source documents the steps to set up a local development environment for the OpenG2P Staff Portal UI (`openg2p-staff-portal-ui` repository). It covers cloning the repo, installing npm dependencies, configuring required environment variables via a `.env` file, setting up Nginx as a reverse proxy, and starting the development server. The guide assumes a Linux environment and requires the OpenG2P IAM service to be running before the portal can authenticate users.

## Key claims

- The Staff Portal UI is hosted at `github.com/OpenG2P/openg2p-staff-portal-ui` and uses npm for dependency management.
- Five environment variables are required: `IAM_URL`, `KEYCLOAK_LOGOUT_URL`, `LOGIN_PROVIDER_ID`, `COOKIE_DOMAIN`, and `REDIRECT_URL`.
- The development server runs on `http://localhost:3000` by default.
- Nginx is used as a reverse proxy, forwarding traffic from the configured domain (`staff-portal.openg2p.my`) to `localhost:3000`.
- The IAM service must be running for the portal to function; its URL is supplied via `IAM_URL`.
- Keycloak is the authentication backend; logout is directed to a Keycloak realm endpoint (`openg2p-staff` realm).
- `LOGIN_PROVIDER_ID` is set to `"2"` in the example configuration — its meaning is not explained in this source.

## Terminology introduced

- **IAM_URL** — environment variable pointing to the OpenG2P IAM service base URL.
- **LOGIN_PROVIDER_ID** — a numeric identifier for the login provider; semantics not defined here.
- **COOKIE_DOMAIN** — domain scope for authentication cookies (e.g., `.openg2p.my`).

## Cross-references

- OpenG2P Staff Portal UI (frontend application)
- OpenG2P IAM Service (identity and access management dependency)
- Keycloak (authentication provider, `openg2p-staff` realm)

## Notes for synthesis

- `LOGIN_PROVIDER_ID` is set to `"2"` without explanation — synthesis should check whether this maps to a Keycloak identity provider configuration or an internal enum in the Staff Portal or IAM service.
- The example domain (`openg2p.my`) is a placeholder; real deployments will differ.
- The source does not describe how to run the portal against a local backend — all env vars point to external/hosted services, suggesting the dev setup assumes cloud-hosted APIs.
