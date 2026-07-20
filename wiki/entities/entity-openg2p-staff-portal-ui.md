---
title: OpenG2P Staff Portal UI
type: entity
slug: entity-openg2p-staff-portal-ui
commit_sha: beb29e20dfe49d9da1642d63f1608f12746412dd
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
  - frontend
  - staff-portal
  - nextjs
  - typescript
  - ui
  - react
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-staff-portal-ui/blob/beb29e20dfe49d9da1642d63f1608f12746412dd/README.md
  - >-
    https://github.com/OpenG2P/openg2p-staff-portal-ui/blob/beb29e20dfe49d9da1642d63f1608f12746412dd/package.json
  - >-
    https://github.com/OpenG2P/openg2p-staff-portal-ui/blob/beb29e20dfe49d9da1642d63f1608f12746412dd/Dockerfile
  - >-
    https://github.com/OpenG2P/openg2p-staff-portal-ui/blob/beb29e20dfe49d9da1642d63f1608f12746412dd/charts/openg2p-staff-portal-ui/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-staff-portal-ui/blob/beb29e20dfe49d9da1642d63f1608f12746412dd/charts/openg2p-staff-portal-ui/values.yaml
  - >-
    https://github.com/OpenG2P/openg2p-staff-portal-ui/blob/beb29e20dfe49d9da1642d63f1608f12746412dd/charts/openg2p-staff-portal-ui/questions.yaml
  - >-
    https://github.com/OpenG2P/openg2p-staff-portal-ui/blob/beb29e20dfe49d9da1642d63f1608f12746412dd/charts/openg2p-staff-portal-ui/templates/staff-portal-ui/deployment.yaml
  - >-
    https://github.com/OpenG2P/openg2p-staff-portal-ui/blob/beb29e20dfe49d9da1642d63f1608f12746412dd/charts/openg2p-staff-portal-ui/templates/staff-portal-ui/virtualservice.yaml
---
## Purpose

`openg2p-staff-portal-ui` is the browser-based front end through which OpenG2P program staff interact with the platform. It is a Next.js 16 application (TypeScript, React 19, Tailwind CSS 4) that runs as a standalone server-side-rendered web app and delegates all business logic to the IAM/staff-portal-api backend. It has no direct database connection; its job is to render the staff interface and proxy interactions through the IAM service. The repository is maintained separately from the backend API to allow independent deploy cadences and a clean UI/API boundary.

## Public surface

This entity exposes a **browser UI**, not a REST API. There is no OpenAPI spec or machine-readable route catalogue in the structural files. Application pages and routes are defined in Next.js's filesystem router (`app/` or `pages/` directories), which were not captured in the provided structural snapshot.

What is visible from the config layer:
- The UI is served from the root path (`prefix: /`), meaning it handles all traffic entering at `staff-portal.<namespace>.<domain>`.
- `LOGIN_PROVIDER_ID` is an env var defaulting to `1`, indicating the UI is aware of multiple possible login providers and must be told which one to use at deploy time.
- The IAM service URL is injected as `IAM_URL`, suggesting the Next.js app makes server-side calls to the IAM backend (consistent with Next.js API routes or server actions acting as a proxy/BFF layer).

Application route coverage requires reading the Next.js page tree, which is not present in the structural files — set this as a gap if needed.

## Data model

This entity owns no persistent data store. It is a stateless frontend; all data originates in the IAM/backend service and is fetched at runtime. Browser session state (auth tokens, user context) is the only local state, managed through Next.js server-side mechanisms and passed to client components. No migration files exist.

## Rationale

The UI is a dedicated repository rather than a subdirectory of the backend, indicating a deliberate separation of concerns: frontend teams can deploy the UI independently, and the build artefact (a Docker image with Next.js standalone output) can be versioned and promoted separately from API changes.

Next.js was chosen over a pure client-side SPA, likely to enable server-side rendering for initial page load performance and to allow server-side API calls to the IAM backend (avoiding CORS exposure of the IAM service URL to browsers). The `IAM_URL` env var is consumed server-side, consistent with this pattern.

i18n was included from the outset (`next-intl`, `react-i18next`, `i18next`), suggesting multi-language support is a first-class requirement, not an afterthought — plausible given OpenG2P's multi-country deployment model.

The source files are sparse on application-level rationale; this section is based on inference from dependency and config choices. `confidence: medium`.

## State and lifecycle

Not applicable. The UI is stateless server-side; no lifecycle state machines are owned by this entity. Authentication lifecycle (login, token refresh, logout) is delegated to the IAM service and managed via browser session.

## Dependencies

**Internal (OpenG2P)**
- IAM service (`commons-services-iam-staff-portal-api` by default) — all staff portal API calls route through this service; URL injected via `IAM_URL` env var.

**External / runtime**
- Node.js 20 (Alpine base image)
- Next.js 16.0.7, React 19, Tailwind CSS 4 — UI framework stack
- `next-intl` 4.x + `react-i18next` 16.x — internationalisation layer
- `openg2p-helm` common library (v2.30.0) — shared Helm templating helpers

## Cross-layer flows

- Staff login and session establishment — no flow page exists yet.
- Staff performing program operations (registry queries, benefit approvals, etc.) through the UI → IAM backend — no flow page exists yet.

## Deployment shape

Single Next.js service running on port 3000 inside the container, exposed via a Kubernetes Service (ClusterIP, port 80) and routed through an Istio VirtualService to `staff-portal.<namespace>.<domain>`. The Istio gateway is named `internal`, meaning the UI is not directly internet-facing without a separate edge gateway configuration.

The Docker image uses a two-stage build: a builder stage runs `npm ci` + `next build --webpack`, and a minimal runner stage copies only the `.next/standalone` output and static assets. This produces a lean production image. The container runs as a non-root user (`nextjs:nodejs`, uid/gid 1001).

HPA is configured but disabled by default; it can scale between 1 and 10 replicas on CPU/memory pressure. The Helm chart depends on the `openg2p-helm/common` library and is registered in the Rancher catalog (`catalog.cattle.io/display-name`).

Config surface at deploy time (from `questions.yaml`):
- `global.domain` — base domain
- `global.staffPortalHostname` — override for the staff portal hostname
- `global.iamServiceUrl` — internal IAM service URL
- Image repository and tag

Full values and their defaults: `raw/repos/openg2p-staff-portal-ui/charts/openg2p-staff-portal-ui/values.yaml`.

## Where to read deeper

- `raw/repos/openg2p-staff-portal-ui/charts/openg2p-staff-portal-ui/values.yaml` — complete Helm config surface: env vars, probes, Istio settings, autoscaling
- `raw/repos/openg2p-staff-portal-ui/charts/openg2p-staff-portal-ui/questions.yaml` — operator-facing install parameters
- `raw/repos/openg2p-staff-portal-ui/package.json` — full dependency list and versions
- `raw/repos/openg2p-staff-portal-ui/Dockerfile` — build stages and runtime user setup
- `raw/repos/openg2p-staff-portal-ui/charts/openg2p-staff-portal-ui/templates/staff-portal-ui/virtualservice.yaml` — Istio routing configuration
