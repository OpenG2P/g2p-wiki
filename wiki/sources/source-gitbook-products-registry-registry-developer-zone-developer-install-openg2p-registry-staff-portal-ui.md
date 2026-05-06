---
title: OpenG2P Registry Staff Portal UI — Developer Installation
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-developer-install-openg2p-registry-staff-portal-ui
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/developer-install/openg2p-registry-staff-portal-ui.md
related:
  - entity-farmer-registry
tags:
  - registry
  - staff-portal
  - developer-install
  - ui
  - nginx
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 3640a47591b359e18affa3158f825a738879a39ce02604fd7f51f47d9a3e2069
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/developer-install/openg2p-registry-staff-portal-ui
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/developer-install/openg2p-registry-staff-portal-ui.md`, documenting developer installation for the OpenG2P Registry Staff Portal UI.

## Summary

This source is a developer installation guide for the OpenG2P Registry Staff Portal UI, a frontend application hosted at the GitHub repository `OpenG2P/openg2p-registry-staff-portal-ui`. It describes the full local setup sequence: cloning the repository, installing npm dependencies, configuring environment variables to connect to backend APIs, setting up Nginx as a reverse proxy, and running the development server. The guide also covers adding a local hosts entry and ensuring the OpenG2P IAM service is running as a prerequisite.

## Key claims

- The Staff Portal UI is a Node.js/npm application cloned from `git@github.com:OpenG2P/openg2p-registry-staff-portal-ui.git`.
- It requires environment variables pointing to a backend API (`BACKEND_API_URL`), a master data API (`MASTERDATA_BACKEND_API_URL`), and an IAM URL (`IAM_URL`).
- The application identifier is set via `APP_MNEMONIC="registry-ui"`.
- Partner import/export can be enabled via `PARTNER_IMPORT_EXPORT_ENABLE="true"`, with an ingest endpoint configured via `PARTNER_INGEST_URL` using the `dcivc` data model.
- Verifiable Presentation (VP) verification is configured via `VERIFY_SERVICE_URL`, `VP_CLIENT_ID`, `VP_PRESENTATION_ID`, and `VP_PURPOSE`, indicating support for digital identity verification during registry onboarding.
- Keycloak is used for IAM logout, configured via `KEYCLOAK_LOGOUT_URL` with a realm parameter.
- Nginx is used as a reverse proxy forwarding traffic from a domain (e.g., `farmer-registry.openg2p.my`) to `localhost:3000`.
- The development server is started with `npm run dev` and listens on port 3000.
- Default `PAGE_SIZE` is 10.

## Terminology introduced

- `APP_MNEMONIC` — an identifier string for the application instance, set to `"registry-ui"` in this context.
- `PARTNER_INGEST_URL` — endpoint for ingesting partner/registrant data; accepts a `data_model` query parameter (e.g., `dcivc`).
- `dcivc` — a data model identifier used with the partner ingest endpoint; likely refers to a DCI Verifiable Credential schema.
- `VP_CLIENT_ID` — DID (Decentralized Identifier) used as the client identity for verifiable presentation verification.
- `MASTERDATA_BACKEND_API_URL` — separate backend endpoint for master data (distinct from the main registry API).

## Cross-references

- OpenG2P Registry backend (staff-farmer-registry-gen2) — the primary backend API this UI connects to.
- OpenG2P Master Data service (gen2-master-data) — a separate service providing master data to the UI.
- OpenG2P Partner ingest service — handles data ingestion via a DCI verifiable credential model.
- OpenG2P IAM Service — required prerequisite; used for authentication and Keycloak-based logout.
- Keycloak — identity and access management provider used for OpenID Connect logout flows.
- OpenG2P Registry verify service — used for VP-based digital identity verification during onboarding.

## Notes for synthesis

- The sample environment variables reference `dev.openg2p.org` hostnames, suggesting these are development-environment defaults and should not be treated as canonical production URLs.
- The Nginx sample uses `farmer-registry.openg2p.my` as the server name, consistent with a farmer registry deployment scenario — synthesis passes building a farmer registry entity page should note this UI as its staff-facing frontend.
- The presence of VP verification configuration (`VERIFY_SERVICE_URL`, `VP_CLIENT_ID`) indicates the staff portal supports verifiable credential flows, which may be relevant to identity and onboarding concept pages.
- No information is given about build/production deployment (e.g., `npm run build`, Docker, or Helm); this guide covers only the development setup.
