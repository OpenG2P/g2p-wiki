---
title: OpenG2P Staff Portal UI
type: entity
slug: entity-openg2p-staff-portal-ui
commit_sha: 9228ee807b7fe4f4fb5b905024dd09481766253b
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
related:
  - entity-openg2p-iam-service
  - entity-openg2p-commons-deployment
  - entity-openg2p-helm
tags:
  - frontend
  - nextjs
  - typescript
  - ui
  - staff-portal
  - helm
  - istio
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-staff-portal-ui/blob/9228ee807b7fe4f4fb5b905024dd09481766253b/README.md
  - >-
    https://github.com/OpenG2P/openg2p-staff-portal-ui/blob/9228ee807b7fe4f4fb5b905024dd09481766253b/package.json
  - >-
    https://github.com/OpenG2P/openg2p-staff-portal-ui/blob/9228ee807b7fe4f4fb5b905024dd09481766253b/Dockerfile
  - >-
    https://github.com/OpenG2P/openg2p-staff-portal-ui/blob/9228ee807b7fe4f4fb5b905024dd09481766253b/charts/openg2p-staff-portal-ui/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-staff-portal-ui/blob/9228ee807b7fe4f4fb5b905024dd09481766253b/charts/openg2p-staff-portal-ui/values.yaml
  - >-
    https://github.com/OpenG2P/openg2p-staff-portal-ui/blob/9228ee807b7fe4f4fb5b905024dd09481766253b/charts/openg2p-staff-portal-ui/questions.yaml
  - >-
    https://github.com/OpenG2P/openg2p-staff-portal-ui/blob/9228ee807b7fe4f4fb5b905024dd09481766253b/charts/openg2p-staff-portal-ui/templates/staff-portal-ui/deployment.yaml
  - >-
    https://github.com/OpenG2P/openg2p-staff-portal-ui/blob/9228ee807b7fe4f4fb5b905024dd09481766253b/charts/openg2p-staff-portal-ui/templates/staff-portal-ui/virtualservice.yaml
---
## Purpose

The Staff Portal UI is the browser-facing frontend for OpenG2P's operator-facing (staff) portal. It is a Next.js server-side-rendered TypeScript application that presents the interface through which programme staff interact with OpenG2P capabilities. It is a thin presentation layer: it holds no data of its own and delegates all business logic and authentication to the IAM service backend (`openg2p-iam-service`), which it reaches via the `IAM_URL` environment variable. The application is deployed within the Istio service mesh behind an internal gateway, meaning it is not directly internet-exposed without a suitable ingress configuration.

## Public surface

The Staff Portal UI exposes browser routes served by Next.js — it has no REST API of its own. There are no OpenAPI, GraphQL, or proto specs; the surface is the set of Next.js pages and layouts compiled into the application, which are not enumerated in the structural files.

The only externally-configured surface that operators or platform engineers need to know about:

- `IAM_URL` — the internal URL of the IAM service this UI calls. Defaults to `http://commons-services-iam-staff-portal-api`. Must be set at deploy time via Helm values (`global.iamServiceUrl`).
- `LOGIN_PROVIDER_ID` — integer identifying which IAM login provider to use. Default is `1`, indicating the Helm chart anticipates a multi-provider IAM configuration where the first provider is the staff-portal default.
- The application is served at `http://<pod>:3000`; the Kubernetes Service exposes port 80 (ClusterIP), and the Istio VirtualService routes the configured hostname into it.

## Data model

Not applicable. The Staff Portal UI is stateless — it holds no persistent data store and owns no database tables. All state lives in the IAM service backend.

## Rationale

The choice of Next.js reflects a need for server-side rendering (SSR) so that initial page loads are pre-rendered — important for access-control-sensitive portals where client-only SPAs can flash unprotected content before JS loads. The Dockerfile uses Next.js standalone output mode (`.next/standalone`), which produces a minimal self-contained Node.js server without bundling `node_modules`, keeping the container image lean.

The dev and build scripts explicitly pass `--webpack` rather than relying on Next.js's default bundler (Turbopack as of Next 16). This is a deliberate opt-in to webpack compatibility, likely required by `babel-plugin-react-compiler`: the React Compiler operates as a Babel transform, and Turbopack does not use Babel. The project therefore trades build speed for React Compiler auto-memoisation.

The coexistence of `react-i18next` and `next-intl` in dependencies is worth noting — they serve overlapping i18n roles. This may reflect a migration in progress from `react-i18next` to `next-intl` (which integrates more natively with Next.js App Router), or distinct usage domains (e.g. server components via `next-intl`, legacy client components via `react-i18next`). The structural files do not resolve this.

## State and lifecycle

Not applicable. The application is stateless at the infrastructure level. Authentication session state is managed by the IAM service; the UI holds no persistent lifecycle state of its own.

## Dependencies

**Internal (OpenG2P):**
- `openg2p-iam-service` (Staff Portal API) — the sole backend. All data fetching and authentication flow through the IAM service URL configured at deploy time.

**External / runtime:**
- Node.js 20 (Alpine) — container base
- `sharp` — installed at container runtime for Next.js image optimisation
- Istio service mesh — VirtualService routing; the chart assumes Istio is available in the cluster

**Key frontend libraries (from `package.json`):**
- Next.js 16, React 19
- Tailwind CSS 4
- `next-intl` + `react-i18next` / `i18next` — internationalisation
- `react-icons` — icon library
- `babel-plugin-react-compiler` — React Compiler Babel transform (opt-in memoisation)

## Cross-layer flows

- Staff login and session establishment — staff browser hits the UI, which delegates authentication to the IAM service; no flow page exists yet.
- Staff portal data interactions (forms, registry queries, etc.) — UI calls IAM service APIs; no flow page exists yet.

## Deployment shape

Single Deployment, single container, port 3000. ClusterIP Service on port 80. Istio VirtualService routes `staff-portal.<namespace>.<domain>` to the service; the gateway defaults to `"internal"` (assumes an internal Istio gateway already exists in the cluster). HPA is defined but disabled by default (min 1, max 10 replicas by CPU/memory). The container runs as a non-root user (`nextjs:nodejs`, uid 1001). Probes (startup, liveness, readiness) all target HTTP GET `/`.

The Dockerfile builds by cloning the repo at image build time via `REPO_URL` and `GIT_BRANCH` build args — the image is not built from a local checkout; CI must pass the repo URL and branch into the Docker build.

Helm configuration is minimal: operators set `global.domain`, `global.staffPortalHostname`, `global.iamServiceUrl`, and optionally the image repository/tag. Full values surface in `charts/openg2p-staff-portal-ui/values.yaml`; questions surface in `charts/openg2p-staff-portal-ui/questions.yaml`.

## Where to read deeper

- `raw/repos/openg2p-staff-portal-ui/package.json` — full dependency list, build scripts
- `raw/repos/openg2p-staff-portal-ui/Dockerfile` — multi-stage build, standalone output, non-root user setup
- `raw/repos/openg2p-staff-portal-ui/charts/openg2p-staff-portal-ui/values.yaml` — all Helm defaults including env vars, Istio config, probe settings
- `raw/repos/openg2p-staff-portal-ui/charts/openg2p-staff-portal-ui/questions.yaml` — operator-facing config questions (Rancher UI)
- `raw/repos/openg2p-staff-portal-ui/charts/openg2p-staff-portal-ui/templates/staff-portal-ui/deployment.yaml` — full Kubernetes Deployment template
