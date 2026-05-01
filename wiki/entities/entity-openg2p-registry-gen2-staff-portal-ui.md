---
title: OpenG2P Registry Gen 2 Staff Portal UI
type: entity
slug: entity-openg2p-registry-gen2-staff-portal-ui
commit_sha: d2a69681d4bb37835a6b7824e80c3f1c0c463c0c
sources:
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/package.json
  - raw/repos/openg2p-registry-gen2-staff-portal-ui/.env.example
related: []
tags: [registry, ui, frontend, next.js, staff-portal, gen2, typescript]
created: 2026-05-01
updated: 2026-05-01
confidence: medium
---

## Purpose

OpenG2P Registry Gen 2 Staff Portal UI is the staff-facing web application for managing OpenG2P social registry operations. Built with Next.js 16 and React 19, it provides registry operators with a browser-based interface for searching, viewing, and managing registrant records. It integrates with the OpenG2P registry backend, a master-data service, and a partner registry for data ingestion, and supports verifiable credential verification via the Inji SDK and SD-JWT libraries. Authentication is delegated to Keycloak via IAM; in-app notifications are delivered through Novu.

## Public surface

This is a server-rendered Next.js application. It does not itself expose HTTP API endpoints; it is a consumer of backend APIs.

**CLI / npm scripts**

| Command | Purpose |
|---|---|
| `npm run dev` | Start development server (Next.js + webpack) |
| `npm run build` | Production build |
| `npm run start` | Serve production build |
| `npm run lint` | Run ESLint |

**UI surfaces** (inferred from environment variables and dependencies; no route files present in structural sources)

- Registry management views (registrant search, record detail, create/edit) — served via Next.js App Router pages
- Partner import/export UI — toggled by `PARTNER_IMPORT_EXPORT_ENABLE` env flag
- Verifiable presentation (VP) verification flow — uses `VERIFY_SERVICE_URL` and `VP_CLIENT_ID`
- In-app notification inbox — provided by `@novu/js`
- Internationalized UI — `next-intl` + `react-i18next`; locale controlled by `DEFAULT_LOCALE`

## Data model

This repository is a pure frontend; it owns no database schema or migrations. Client-side state is managed via Redux Toolkit (`@reduxjs/toolkit`, `react-redux`). Input validation uses Zod schemas. The `json-edit-react` dependency suggests at least one view allows inline editing of structured JSON payloads. Image cropping (`react-easy-crop`) implies a profile or document photo upload flow.

## Dependencies

**Internal (OpenG2P)**

- **Registry backend** — primary data API, configured via `BACKEND_API_URL` (e.g., `https://staff-registry.dev.openg2p.org`)
- **Master data service** — reference/lookup data, configured via `MASTERDATA_BACKEND_API_URL`
- **Partner registry** — data ingestion endpoint for DCI VC model, configured via `PARTNER_INGEST_URL`
- **Verification service** — verifiable credential / VP verification, configured via `VERIFY_SERVICE_URL`
- **`@openg2p/registry-widgets`** — shared React widget library published by OpenG2P (v1.1.0-dev.2)

**External**

- **Keycloak** — OIDC authentication provider; logout URL and realm configured via `KEYCLOAK_LOGOUT_URL` and `IAM_URL`
- **Novu** (`@novu/js`) — in-app notification delivery
- **Inji SDK** (`inji-sdk`) — verifiable credential wallet integration
- **SD-JWT** (`@sd-jwt/crypto-browser`, `@sd-jwt/decode`) — selective-disclosure JWT decoding for credential verification
- **Next.js 16 / React 19** — application framework
- **Tailwind CSS v4** — utility-first styling

## Deployment shape

Single Next.js web application process (`next start`). No additional sidecar services are defined in the structural sources. Configuration is entirely environment-variable-driven at runtime.

**Key environment variables**

| Variable | Purpose |
|---|---|
| `BACKEND_API_URL` | Registry API base URL |
| `MASTERDATA_BACKEND_API_URL` | Master data API base URL |
| `PARTNER_INGEST_URL` | Partner registry ingest endpoint |
| `VERIFY_SERVICE_URL` | VP/VC verification service URL |
| `VP_CLIENT_ID` | DID identifier for the verification client |
| `IAM_URL` | IAM base URL |
| `KEYCLOAK_LOGOUT_URL` | Keycloak OIDC logout endpoint |
| `LOGIN_PROVIDER_ID` | Login provider identifier |
| `APPLICATION_MNEMONIC` | Application identifier (`registry-staff-portal`) |
| `COOKIE_DOMAIN` | Shared cookie domain for SSO |
| `REDIRECT_URL` | Post-logout redirect target |
| `DEFAULT_LOCALE` | Default UI locale |
| `PAGE_SIZE` | Default pagination page size |
| `PARTNER_IMPORT_EXPORT_ENABLE` | Feature flag for partner import/export UI |

No Dockerfile or Helm chart was present in the structural sources; deployment packaging details are not derivable from available inputs.

## Where to read deeper

- `raw/repos/openg2p-registry-gen2-staff-portal-ui/README.md` — top-level overview
- `raw/repos/openg2p-registry-gen2-staff-portal-ui/package.json` — full dependency manifest and build scripts
- `raw/repos/openg2p-registry-gen2-staff-portal-ui/.env.example` — complete configuration surface
