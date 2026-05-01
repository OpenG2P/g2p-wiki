---
title: 'Developer Install: OpenG2P Registry Staff Portal UI'
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-developer-install-openg2p-regi
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/developer-install/openg2p-registry-staff-portal-ui.md
related: []
tags:
  - registry
  - developer-install
  - staff-portal
  - ui
  - nginx
  - keycloak
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 3640a47591b359e18affa3158f825a738879a39ce02604fd7f51f47d9a3e2069
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/developer-install/openg2p-registry-staff-portal-ui.md`, documenting developer installation of the OpenG2P Registry Staff Portal UI.

## Summary

This source describes the steps to set up the OpenG2P Registry Staff Portal UI for local development. It covers cloning the repository from GitHub, installing npm dependencies, configuring environment variables that point to backend APIs and IAM services, and configuring Nginx as a reverse proxy. The portal is started with `npm run dev` and accessible at `http://localhost:3000` or via the configured Nginx domain.

## Key claims

- The repository is hosted at `github.com/OpenG2P/openg2p-registry-staff-portal-ui`.
- Dependencies are installed via `npm install`; the dev server is started with `npm run dev`.
- Required environment variables include `BACKEND_API_URL`, `MASTERDATA_BACKEND_API_URL`, `APP_MNEMONIC`, `APP_URL`, `PARTNER_IMPORT_EXPORT_ENABLE`, `PARTNER_INGEST_URL`, `VERIFY_SERVICE_URL`, `VP_CLIENT_ID`, `VP_PRESENTATION_ID`, `VP_PURPOSE`, `PAGE_SIZE`, `IAM_URL`, and `KEYCLOAK_LOGOUT_URL`.
- The app mnemonic is `registry-ui`; the default local port is 3000.
- Nginx acts as a reverse proxy, forwarding requests from the configured domain (example: `farmer-registry.openg2p.my`) to `http://localhost:3000`.
- The Nginx configuration sets proxy buffer sizes and passes upgrade, host, referer, real-IP, and forwarded-for headers.
- The OpenG2P IAM Service must be running before the portal is started.
- Partner ingest integration is toggled via `PARTNER_IMPORT_EXPORT_ENABLE` and points to a `/partner/ingest_data` endpoint with a `data_model=dcivc` query parameter.
- Verifiable Presentation (VP) verification is configured via `VERIFY_SERVICE_URL`, `VP_CLIENT_ID`, `VP_PRESENTATION_ID`, and `VP_PURPOSE`, indicating the portal supports DCI VC-based digital identity verification for registry onboarding.

## Terminology introduced

- **APP_MNEMONIC** — short identifier for the portal application instance (`registry-ui`).
- **PARTNER_INGEST_URL** — endpoint used to ingest partner data into the registry using the DCI VC data model (`dcivc`).
- **VP_CLIENT_ID** — DID (Decentralized Identifier) used as the client for Verifiable Presentation verification.
- **VP_PRESENTATION_ID** — identifier for the VP presentation object (`vp_id`).
- **data_model=dcivc** — query parameter indicating the DCI Verifiable Credential data model used during partner ingest.

## Cross-references

- OpenG2P Registry (backend API served at `BACKEND_API_URL`)
- OpenG2P Master Data service (served at `MASTERDATA_BACKEND_API_URL`)
- OpenG2P IAM Service (Keycloak-based; referenced via `IAM_URL` and `KEYCLOAK_LOGOUT_URL`)
- OpenG2P Partner Registry (partner ingest endpoint at `PARTNER_INGEST_URL`)
- DCI Verifiable Credentials standard (referenced by `data_model=dcivc` and VP configuration)
- Nginx (used as reverse proxy)

## Notes for synthesis

- The example environment variable values reference a `gen2` / `farmer-registry` development environment, which may be a specific deployment context rather than the canonical default — synthesis should not treat these hostnames as normative.
- The Keycloak logout URL contains a `{realmname}` placeholder, indicating realm name is deployment-specific.
- No authentication flow detail is provided beyond the environment variable names; the actual OAuth/OIDC integration logic is not described here.
- The source does not describe the UI's feature set or screens — only the setup procedure.
