---
title: 'Source: Staff Portal UI — Developer Installation'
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
  - nginx
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: ad0da43cc4a1c177462e904230162d6b3a3832860fac837ad81c9121df9d386e
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/developer-install/openg2p-registry-staff-portal-ui
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/developer-install/openg2p-registry-staff-portal-ui.md`, documenting developer installation for the OpenG2P Registry Staff Portal UI.

## Summary

This source is a step-by-step developer installation guide for the `openg2p-registry-staff-portal-ui` frontend application. It covers cloning the repository, installing npm dependencies, configuring environment variables to wire the UI to backend APIs and an IAM service, setting up Nginx as a reverse proxy, and running the development server on port 3000. The guide targets a local or dev-environment setup and references specific dev-tier hostnames (`.dev.openg2p.org`, `.dev.openg2p.my`).

## Key claims

- The repository is `github.com/OpenG2P/openg2p-registry-staff-portal-ui` and is built with Node.js/npm.
- Three backend API URLs are required: a main backend (`BACKEND_API_URL`), a master-data backend (`MASTERDATA_BACKEND_API_URL`), and a verifiable-presentation verify service (`VERIFY_SERVICE_URL`).
- IAM integration is configured via `IAM_URL` and `LOGIN_PROVIDER_ID`; the app uses a cookie-based session scoped to a domain (`COOKIE_DOMAIN`).
- A partner import/export feature is controlled by the `PARTNER_IMPORT_EXPORT_ENABLE` env var (boolean flag).
- Content-Security-Policy headers are configured through per-directive environment variables (`CSP_SRC_*`), not hardcoded in app code.
- The development server runs on `http://localhost:3000`; Nginx is used as a reverse proxy to expose it under a named domain.
- An `APPLICATION_MNEMONIC` env var (`registry-staff-portal`) identifies this app instance to the IAM/auth layer.
- The guide instructs developers to ensure the OpenG2P IAM Service is running before starting the UI.

## Terminology introduced

- `APPLICATION_MNEMONIC` — an identifier string passed to the IAM layer to identify which application is authenticating.
- `VP_CLIENT_ID` — a DID (Decentralised Identifier) used as the client identity for the verifiable-presentation verify service.
- `MASTERDATA_BACKEND_API_URL` — a separate backend service for master/reference data, distinct from the main registry backend.
- `PARTNER_IMPORT_EXPORT_ENABLE` — feature flag controlling partner data import/export capability in the staff portal.

## Cross-references

- OpenG2P Registry Staff Portal UI (frontend application, `openg2p-registry-staff-portal-ui` repo)
- OpenG2P IAM Service (dependency; must be running before the UI starts)
- Registry backend API (staff-farmer-registry)
- Master data backend service
- Verifiable Presentation verify service (DID-based VP verification endpoint)
- Nginx (reverse proxy)

## Notes for synthesis

- The `VP_CLIENT_ID` using a `did:web:` scheme implies the staff portal participates in a verifiable-credentials / DCI-style verification flow — this is a non-obvious integration that the entity page for the staff portal UI should call out.
- Two distinct backend URLs (`BACKEND_API_URL` vs `MASTERDATA_BACKEND_API_URL`) suggest the registry backend and master-data service are separately deployed; this split is worth noting in the entity page.
- The CSP being env-var–driven (rather than hardcoded) is an unusual pattern; it implies the deployment pipeline is expected to tighten or loosen CSP per environment.
- The guide uses `.dev.openg2p.org` / `.dev.openg2p.my` hostnames — these are illustrative dev values, not canonical production endpoints.
