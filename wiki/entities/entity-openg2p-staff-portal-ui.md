---
title: OpenG2P Staff Portal UI
type: entity
slug: entity-openg2p-staff-portal-ui
commit_sha: d4f12be7bbf8599db7e2c2d1238138df612b568b
sources:
  - raw/repos/openg2p-staff-portal-ui/README.md
  - raw/repos/openg2p-staff-portal-ui/package.json
  - raw/repos/openg2p-staff-portal-ui/Dockerfile
  - raw/repos/openg2p-staff-portal-ui/charts/openg2p-staff-portal-ui/Chart.yaml
  - raw/repos/openg2p-staff-portal-ui/charts/openg2p-staff-portal-ui/values.yaml
  - >-
    raw/repos/openg2p-staff-portal-ui/charts/openg2p-staff-portal-ui/questions.yaml
  - >-
    raw/repos/openg2p-staff-portal-ui/charts/openg2p-staff-portal-ui/templates/staff-portal-ui/deployment.yaml
  - >-
    raw/repos/openg2p-staff-portal-ui/charts/openg2p-staff-portal-ui/templates/staff-portal-ui/virtualservice.yaml
related: []
tags:
  - staff-portal
  - ui
  - frontend
  - nextjs
  - typescript
  - keycloak
  - iam
created: 2026-06-10T00:00:00.000Z
updated: 2026-06-10T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-staff-portal-ui/blob/d4f12be7bbf8599db7e2c2d1238138df612b568b/README.md
  - >-
    https://github.com/OpenG2P/openg2p-staff-portal-ui/blob/d4f12be7bbf8599db7e2c2d1238138df612b568b/package.json
  - >-
    https://github.com/OpenG2P/openg2p-staff-portal-ui/blob/d4f12be7bbf8599db7e2c2d1238138df612b568b/Dockerfile
  - >-
    https://github.com/OpenG2P/openg2p-staff-portal-ui/blob/d4f12be7bbf8599db7e2c2d1238138df612b568b/charts/openg2p-staff-portal-ui/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-staff-portal-ui/blob/d4f12be7bbf8599db7e2c2d1238138df612b568b/charts/openg2p-staff-portal-ui/values.yaml
  - >-
    https://github.com/OpenG2P/openg2p-staff-portal-ui/blob/d4f12be7bbf8599db7e2c2d1238138df612b568b/charts/openg2p-staff-portal-ui/questions.yaml
  - >-
    https://github.com/OpenG2P/openg2p-staff-portal-ui/blob/d4f12be7bbf8599db7e2c2d1238138df612b568b/charts/openg2p-staff-portal-ui/templates/staff-portal-ui/deployment.yaml
  - >-
    https://github.com/OpenG2P/openg2p-staff-portal-ui/blob/d4f12be7bbf8599db7e2c2d1238138df612b568b/charts/openg2p-staff-portal-ui/templates/staff-portal-ui/virtualservice.yaml
---
## Purpose

The Staff Portal UI is the browser-facing frontend for OpenG2P staff (caseworkers, supervisors, administrators). It is a Next.js 16 / React 19 single-tenant web application that renders the operator-facing views of registry management, benefit administration, and related workflows. It does not expose an API of its own; all data access is delegated to backend services via the IAM/Staff Portal API service, which the UI addresses at `IAM_URL`. Authentication is handled through Keycloak (realm: `staff`), with the UI coordinating the login redirect and browser-side session via cookies shared across the staff portal domain namespace.

## Public surface

The Staff Portal UI is a server-rendered Next.js application. It presents a web UI to browser clients rather than a machine-readable API. There are no OpenAPI endpoints to characterise. The application serves at `/` and is reached by end-users through an Istio VirtualService routed to the configured `staffPortalHostname`.

Internationalization is baked in via `next-intl` and `react-i18next`, indicating the UI is intended for multi-language deployments. No route list is available in the structural files; the application's page structure must be read from the Next.js `src/app/` or `src/pages/` directory tree (not ingested).

## Data model

The Staff Portal UI owns no persistent data store. All state is held in the backend APIs it communicates with. Browser-side session state is maintained via cookies scoped to the deployment namespace's domain (see Rationale). The only client-side state of note is the Keycloak session token managed through the cookie, which is shared with sibling API services on the same domain.

## Rationale

Three design decisions visible in the infra files are worth calling out:

1. **Cookie domain scoped to namespace, not base domain.** The `cookieDomain` defaults to `.{{ .Release.Namespace }}.{{ domain }}` rather than `.{{ domain }}`. The values.yaml comment explains the intent: prevent cookies from one environment (e.g., staging) leaking to sibling environments sharing the same base domain. This means a staff token from `staging.openg2p.org` does not authenticate against `uat.openg2p.org`.

2. **`KEYCLOAK_LOGOUT_URL` constructed from base URL + realm directly, not from `keycloakIssuerUrl`.** The comment in values.yaml explains: parent charts may set `keycloakIssuerUrl` to an internal cluster URL for backend service use, but the logout redirect must be browser-facing. Hardcoding the logout URL avoids a misconfiguration where a browser is redirected to an internal Kubernetes DNS name it cannot resolve.

3. **Docker image builds from source at image-build time using `REPO_URL`/`GIT_BRANCH` args.** The Dockerfile has no `COPY . .` — it clones the repository inside the builder layer. This means the built image encodes a specific branch/commit and there is no local workspace dependency; CI must pass the correct `REPO_URL` and `GIT_BRANCH` build args.

## State and lifecycle

Not applicable — the UI is stateless. No lifecycle state machine is owned here.

## Dependencies

**Internal (OpenG2P):**
- Staff Portal API / IAM service (`commons-services-iam-staff-portal-api` by default) — all backend calls route through this service. Address injected as `IAM_URL`.

**External:**
- **Keycloak** — authentication and session management. The UI uses the `staff` realm. Browser-facing logout URL is derived from `keycloakBaseUrl` and `keycloakRealm`.
- **Istio** — ingress routing. The chart deploys an Istio VirtualService that routes traffic for the configured hostname to the UI's ClusterIP service. An optional Gateway resource is also templated but disabled by default (assumes an external gateway named `"internal"` is pre-deployed).
- **Node.js 20 / Alpine** — runtime base. The container runs as a non-root `nextjs` user; `sharp` is installed post-build for image optimisation.

## Cross-layer flows

- Staff login and session establishment via Keycloak redirect — no flow page exists yet.
- Staff action (form submit, search, approval) dispatched to Staff Portal API and reflected back in UI — no flow page exists yet.

## Deployment shape

Single Kubernetes Deployment behind a ClusterIP Service (port 80) and an Istio VirtualService. The container listens on port 3000. Autoscaling is disabled by default (HPA template is present but `autoscaling.enabled: false`). The image is Next.js standalone output — the runner stage copies `.next/standalone` and `.next/static`, keeping the image lean. No database or message broker is deployed alongside the UI. Config surface: ~7 environment variables injected at pod start (`HOSTNAME`, `NODE_ENV`, `COOKIE_DOMAIN`, `IAM_URL`, `KEYCLOAK_LOGOUT_URL`, `LOGIN_PROVIDER_ID`, `REDIRECT_URL`).

## Where to read deeper

- `raw/repos/openg2p-staff-portal-ui/charts/openg2p-staff-portal-ui/values.yaml` — full env-var surface, Istio config, domain/cookie defaults
- `raw/repos/openg2p-staff-portal-ui/charts/openg2p-staff-portal-ui/questions.yaml` — operator-facing configuration knobs (Rancher UI form)
- `raw/repos/openg2p-staff-portal-ui/Dockerfile` — multi-stage build, non-root runner pattern, repo-clone-at-build approach
- `raw/repos/openg2p-staff-portal-ui/package.json` — full dependency list; Next.js version, i18n libraries
