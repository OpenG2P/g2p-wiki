---
title: OpenG2P Registry Gen 2 Staff Portal UI
type: entity
slug: entity-openg2p-registry-gen2-staff-portal-ui
commit_sha: d2a69681d4bb37835a6b7824e80c3f1c0c463c0c
sources:
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/package.json
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/.env.example
related:
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
tags:
  - registry
  - ui
  - frontend
  - staff-portal
  - nextjs
  - gen2
created: 2026-05-05T00:00:00.000Z
updated: 2026-05-05T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/package.json
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-staff-portal-ui/blob/d2a69681d4bb37835a6b7824e80c3f1c0c463c0c/.env.example
---
## Purpose

The Staff Portal UI is the browser-based operator interface for the OpenG2P Gen 2 social registry. Staff users interact with it to browse and manage registrant records, trigger partner data imports, configure master data, and verify verifiable credentials presented by registrants. It is a Next.js 16 / React 19 application that sits exclusively in front of the Gen 2 backend APIs — it holds no registry data of its own and does not own a database.

## Public surface

No API surface — this is a browser application served to authenticated staff. The config surface tells the story of what feature areas the portal covers:

- **Registry management** — CRUD-style views backed by `BACKEND_API_URL` (the Gen 2 registry backend).
- **Master data** — separate backend at `MASTERDATA_BACKEND_API_URL`; configuration/lookup data surfaced to staff.
- **Partner import/export** — behind the `PARTNER_IMPORT_EXPORT_ENABLE` feature flag; submits to `PARTNER_INGEST_URL` with a `?data_model=dcivc` query param, indicating DCI-VC is the canonical ingest data model.
- **Verifiable credential (VC) verification** — staff can verify a Verifiable Presentation from a registrant using `VERIFY_SERVICE_URL`; the portal itself handles SD-JWT decode and INJI wallet integration client-side rather than delegating entirely to the backend.

Routing and page structure are not captured in the provided structural files; the Next.js `app/` or `pages/` directory would carry this.

## Data model

This is a stateless frontend — it owns no schema and persists no data. Client-side state is managed with Redux Toolkit (`@reduxjs/toolkit`, `react-redux`). Where to read for the data shapes the portal works with: the OpenAPI spec and migration files of the Gen 2 registry backend (`entity-openg2p-registry-gen2-core`, `entity-openg2p-registry-gen2-apis`).

## Rationale

Several non-obvious choices are visible in the structural files:

- **SD-JWT and INJI-SDK in the browser** — `@sd-jwt/crypto-browser`, `@sd-jwt/decode`, and `inji-sdk` are client-side dependencies. This means credential decode and VP verification happen partly in the browser, not only at the backend verify service. The `VP_CLIENT_ID` is a `did:web:` DID, implying the portal itself acts as a relying party in the DID-based VP exchange.
- **Explicit `--webpack` flag** — Next.js 16 defaults to Turbopack; the scripts force `--webpack`. This was likely a deliberate bypass due to a compatibility issue with one of the dependencies (SD-JWT crypto, INJI SDK, or the registry-widgets bundle).
- **Two widget packages** — both `@openg2p/registry-widgets` (npm-scoped, dev build) and `registry-widgets` (unscoped) appear in `package.json`. This suggests a transition from an unscoped package to a scoped one is in progress; the unscoped version may still be referenced by some parts of the portal.
- **`APPLICATION_MNEMONIC`** — the string `"registry-staff-portal"` is registered with the IAM system (Keycloak) as an application identifier, consistent with the OpenG2P pattern of per-application IAM permissions.

Sources are silent on why Next.js was chosen over a pure SPA framework; confidence on broader architectural rationale is medium.

## State and lifecycle

No server-side lifecycle state — the portal is stateless between requests. Client-side session state is held in Redux and in a Keycloak-managed cookie scoped to `COOKIE_DOMAIN`. On logout, the portal redirects through `KEYCLOAK_LOGOUT_URL` to invalidate the Keycloak session.

The verifiable credential verification flow has an implicit transient lifecycle: VP presented → decoded client-side via INJI SDK / SD-JWT → submitted to `VERIFY_SERVICE_URL` → result displayed. No state is persisted in the portal after the check.

## Dependencies

**Internal (OpenG2P):**
- Registry Gen 2 backend API (`BACKEND_API_URL`) — primary data source for all registry operations.
- Master data service (`MASTERDATA_BACKEND_API_URL`) — lookup/configuration data.
- Partner ingest service (`PARTNER_INGEST_URL`) — target for partner data import; currently hard-wired to `?data_model=dcivc`.
- INJI verification service (`VERIFY_SERVICE_URL`) — VP/VC verification endpoint; the URL in `.env.example` points at the farmer registry verify service.
- `@openg2p/registry-widgets` shared component library — UI primitives shared across Gen 2 portals.

**External:**
- Keycloak — authentication and session management; `LOGIN_PROVIDER_ID` and `KEYCLOAK_LOGOUT_URL` configure the realm.
- Novu (`@novu/js` ^3.11.0) — in-app notification delivery.
- INJI SDK (`inji-sdk` ^0.16.0) — wallet SDK for verifiable credential presentation handling, used client-side.

## Cross-layer flows

No flow pages exist yet. Candidate flows this portal participates in:

- Partner data import flow (staff triggers import → portal submits to partner ingest service → Gen 2 backend processes)
- Verifiable presentation verification flow (registrant presents VP → portal decodes via INJI SDK → forwards to verify service)
- Staff authentication flow (Keycloak OIDC → session cookie → portal API calls with bearer token)

## Deployment shape

A single Next.js application running in server mode (`next start`). No Dockerfile or Helm chart was present in the ingested structural files. Config is supplied entirely through environment variables at build/start time (see `.env.example` for the full surface — 12 variables). The `COOKIE_DOMAIN` and `REDIRECT_URL` suggest it deploys as part of a multi-subdomain OpenG2P stack where session cookies are shared across subdomains.

## Where to read deeper

- `raw/repos/openg2p-registry-gen2-staff-portal-ui/package.json` — full dependency list and build scripts.
- `raw/repos/openg2p-registry-gen2-staff-portal-ui/.env.example` — complete config surface; each variable maps to a backend integration point.
- For the API shapes the portal consumes: OpenAPI specs and migration files under `raw/repos/openg2p-registry-gen2-apis/` and `raw/repos/openg2p-registry-gen2-core/`.
