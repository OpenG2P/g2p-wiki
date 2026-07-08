---
title: 'Source: OpenG2P Registry Staff Portal UI — Developer Installation'
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-developer-install-openg2p-registry-staff-portal-ui
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/developer-install/openg2p-registry-staff-portal-ui.md
related:
  - entity-farmer-registry
  - entity-iam-service
  - entity-openg2p-deployment
  - entity-openg2p-iam-service
  - entity-openg2p-staff-portal-ui
tags:
  - registry
  - staff-portal
  - developer-install
  - frontend
  - nginx
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 3640a47591b359e18affa3158f825a738879a39ce02604fd7f51f47d9a3e2069
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/developer-install/openg2p-registry-staff-portal-ui
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/developer-install/openg2p-registry-staff-portal-ui.md`, documenting developer installation steps for the OpenG2P Registry Staff Portal UI.

## Summary

This source describes how to set up the OpenG2P Registry Staff Portal UI in a local or developer environment. It covers cloning the repository (`openg2p-registry-staff-portal-ui`), installing npm dependencies, and configuring environment variables that wire the UI to its backend APIs. It also provides an Nginx reverse-proxy configuration for serving the app under a custom domain, and notes a dependency on the OpenG2P IAM Service for authentication.

## Key claims

- The Staff Portal UI is a Node.js/npm application started with `npm run dev`, serving on port 3000 by default.
- It requires two backend API URLs at runtime: `BACKEND_API_URL` (staff registry backend) and `MASTERDATA_BACKEND_API_URL` (master data service).
- It integrates with a partner ingest endpoint (`PARTNER_INGEST_URL`) and supports toggling partner import/export via `PARTNER_IMPORT_EXPORT_ENABLE`.
- Verifiable Presentation (VP) verification is configurable via `VERIFY_SERVICE_URL`, `VP_CLIENT_ID`, `VP_PRESENTATION_ID`, and `VP_PURPOSE` — used for digital identity verification during registry onboarding.
- IAM integration is configured via `IAM_URL` and `KEYCLOAK_LOGOUT_URL`, pointing to a Keycloak instance.
- The recommended deployment topology is Nginx as a reverse proxy in front of the Node dev/app server, with a custom domain (e.g. `farmer-registry.openg2p.my`).
- `APP_MNEMONIC` is set to `registry-ui`, indicating a multi-app platform where mnemonics distinguish application instances.

## Terminology introduced

- `APP_MNEMONIC` — an identifier distinguishing this UI instance within a multi-app OpenG2P deployment (value: `registry-ui`).
- `PARTNER_INGEST_URL` — the backend endpoint for partner data ingest, parameterised by `data_model` (e.g. `dcivc`).
- `VP_CLIENT_ID` — a DID (Decentralized Identifier) used as the client identity for verifiable presentation checks.

## Cross-references

- OpenG2P Registry Staff Portal UI repository (`openg2p-registry-staff-portal-ui`)
- OpenG2P IAM Service (Keycloak-based; required before running the UI)
- Partner ingest endpoint on the registry backend (`/partner/ingest_data`)
- Master data service (separate backend at `gen2-master-data` subdomain)
- Verifiable Credential / Verifiable Presentation verification service

## Notes for synthesis

- The `PARTNER_INGEST_URL` in the sample config points to a `dcivc` data model, but the parameter is configurable — synthesis should note this as a runtime variation point rather than a fixed value.
- The sample env vars reference `.dev.openg2p.org` hostnames, which are developer/staging endpoints; production values will differ.
- No build step beyond `npm install` + `npm run dev` is described — it is unclear whether a production build (`npm run build`) workflow exists; the entity page should flag this gap.
