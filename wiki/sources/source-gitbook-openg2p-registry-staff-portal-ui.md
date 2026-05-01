---
title: "OpenG2P Registry Staff Portal UI — Developer Installation"
type: source
slug: source-gitbook-openg2p-registry-staff-portal-ui
sources: [gitbook/products/registry/registry/developer-zone/developer-install/openg2p-registry-staff-portal-ui.md]
related: []
tags: [registry, staff-portal, ui, developer-install, nginx, keycloak, iam]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/developer-install/openg2p-registry-staff-portal-ui.md`, describing developer installation of the OpenG2P Registry Staff Portal UI.

## Summary

This source documents the local developer setup procedure for the OpenG2P Registry Staff Portal UI, a Next.js-based frontend (served via `npm run dev` on port 3000) for the registry system. Setup involves cloning the repository from `github.com/OpenG2P/openg2p-registry-staff-portal-ui`, installing npm dependencies, and configuring environment variables that wire the UI to backend APIs, an IAM service, and a verifiable-presentation verification service. An Nginx reverse proxy is configured to expose the app on a named domain. The IAM integration relies on Keycloak for authentication and logout flows.

## Key claims

- Repository: `git@github.com:OpenG2P/openg2p-registry-staff-portal-ui.git`
- The UI is an npm project started with `npm run dev`, listening on `http://localhost:3000`.
- Required environment variables include `BACKEND_API_URL`, `MASTERDATA_BACKEND_API_URL`, `APP_MNEMONIC` (value `registry-ui`), `APP_URL`, `IAM_URL`, and `KEYCLOAK_LOGOUT_URL`.
- Partner import/export is toggled via `PARTNER_IMPORT_EXPORT_ENABLE`; the ingest endpoint accepts a `data_model=dcivc` query parameter, indicating DCI VC data model support.
- Verifiable presentation verification is configured via `VERIFY_SERVICE_URL`, `VP_CLIENT_ID` (a DID Web identifier), `VP_PRESENTATION_ID`, and `VP_PURPOSE`.
- Nginx is used as a reverse proxy, forwarding traffic from a named domain (`farmer-registry.openg2p.my`) to `localhost:3000` with WebSocket upgrade headers.
- The setup requires the OpenG2P IAM Service to be running independently before launching the UI.
- `PAGE_SIZE=10` is the default pagination setting.

## Terminology introduced

- **APP_MNEMONIC** — short identifier for the application instance; value `registry-ui` scopes the UI within the OpenG2P platform.
- **PARTNER_INGEST_URL** — endpoint for bulk partner data ingestion, parameterised by `data_model`.
- **dcivc** — data model identifier used in the partner ingest URL, referencing the DCI Verifiable Credential data model.
- **VP_CLIENT_ID** — DID Web identifier used as the client identity for verifiable presentation requests.

## Cross-references

- OpenG2P Registry (backend API at `BACKEND_API_URL`)
- OpenG2P Master Data service (at `MASTERDATA_BACKEND_API_URL`)
- OpenG2P IAM Service (Keycloak-backed; `IAM_URL` and `KEYCLOAK_LOGOUT_URL`)
- OpenG2P Registry verifiable presentation verification service (`VERIFY_SERVICE_URL`)
- Partner Registry ingest endpoint (`PARTNER_INGEST_URL`)

## Notes for synthesis

- The source is exclusively procedural (installation steps); it does not describe UI features, screen flows, or the data the portal displays.
- The example domain names (`farmer-registry.openg2p.my`, `staff-farmer-registry-gen2.dev.openg2p.org`) are development/staging hostnames and should not be treated as canonical production endpoints.
- `VP_CLIENT_ID` uses a `did:web` scheme, indicating the portal participates in a W3C DID-based trust model, but the source does not explain the full verification flow.
- No versioning or commit SHA is provided for the repository in this document; entity pages derived from the repo itself should supply the pinned SHA.
