---
title: Staff Portal UI
type: entity
slug: entity-staff-portal
commit_sha: 5747354f14c0bc6418c963e0f64f604d2f642400
sources:
  - raw/repos/staff-portal/README.md
  - raw/repos/staff-portal/package.json
  - raw/repos/staff-portal/Dockerfile
  - raw/repos/staff-portal/charts/openg2p-staff-portal-ui/Chart.yaml
  - raw/repos/staff-portal/charts/openg2p-staff-portal-ui/values.yaml
  - raw/repos/staff-portal/charts/openg2p-staff-portal-ui/questions.yaml
  - >-
    raw/repos/staff-portal/charts/openg2p-staff-portal-ui/templates/staff-portal-ui/deployment.yaml
related:
  - entity-keycloak-init
  - entity-openg2p-helm
  - entity-openg2p-deployment
  - entity-pbms
tags:
  - frontend
  - ui
  - nextjs
  - staff
  - portal
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/staff-portal/blob/5747354f14c0bc6418c963e0f64f604d2f642400/README.md
  - >-
    https://github.com/OpenG2P/staff-portal/blob/5747354f14c0bc6418c963e0f64f604d2f642400/package.json
  - >-
    https://github.com/OpenG2P/staff-portal/blob/5747354f14c0bc6418c963e0f64f604d2f642400/Dockerfile
  - >-
    https://github.com/OpenG2P/staff-portal/blob/5747354f14c0bc6418c963e0f64f604d2f642400/charts/openg2p-staff-portal-ui/Chart.yaml
  - >-
    https://github.com/OpenG2P/staff-portal/blob/5747354f14c0bc6418c963e0f64f604d2f642400/charts/openg2p-staff-portal-ui/values.yaml
  - >-
    https://github.com/OpenG2P/staff-portal/blob/5747354f14c0bc6418c963e0f64f604d2f642400/charts/openg2p-staff-portal-ui/questions.yaml
  - >-
    https://github.com/OpenG2P/staff-portal/blob/5747354f14c0bc6418c963e0f64f604d2f642400/charts/openg2p-staff-portal-ui/templates/staff-portal-ui/deployment.yaml
input_hash: 4425c9d15a4520fd2efcb6bcb5c1b1a7e7ba0759512c5b1b1b1e40ba2eac9c25
---
## Purpose

The Staff Portal UI is the browser-based operational frontend for OpenG2P staff — the single human-facing application through which program administrators, enrolment officers, and other staff roles interact with the OpenG2P platform. It is a Next.js 16 / React 19 single-deployment web application that authenticates users through the platform's IAM service (Keycloak). The specific screens and workflows it exposes are not visible from the structural files, but the helm configuration confirms it is a central UI intended to sit at a named hostname under the OpenG2P namespace domain and serve as the staff-facing entry point to the broader stack.

## Public surface

The Staff Portal UI is a browser application, not an API server. It has no machine-readable spec (no OpenAPI, no proto). Its surface is a set of Next.js pages/routes rendered server-side or client-side, all served from a single container on port 3000. The route tree and component structure are not captured in the ingested structural files.

Notable runtime configuration that shapes what the portal can do:
- `IAM_URL` — determines which Keycloak instance handles login/logout; set to `staff-iam.<namespace>.<domain>` by default, distinguishing staff IAM from citizen-facing IAM if separate.
- `LOGIN_PROVIDER_ID` — defaults to `'1'`; suggests the portal supports multiple identity providers but ships pre-configured for a primary one.
- `COOKIE_DOMAIN` — scoped to `.<namespace>.<domain>`, meaning auth cookies are shared across services within a namespace but not across namespaces or environments.

## Data model

The Staff Portal UI owns no persistent data store. It is a stateless frontend — session state is carried in cookies managed by the IAM integration, and application data is fetched from backend services at runtime. There are no migration files and no database client dependencies.

## Rationale

The choice of Next.js (rather than a pure SPA framework) gives the portal the option of server-side rendering, which improves initial load and allows server-side token validation if needed. The Dockerfile uses Next.js `standalone` output mode, producing a minimal self-contained image that includes only traced dependencies — this avoids a separate `npm install` layer in production and keeps the image lean. The application runs as a non-root system user (`nextjs:nodejs`) following container security best practices.

The use of both `next-intl` and `react-i18next` together is unusual — it suggests the codebase may be in transition between i18n libraries, or that different parts of the app use different translation approaches. This is worth verifying against the actual source tree.

## State and lifecycle

No server-owned state machine. Auth session lifecycle is delegated entirely to Keycloak (via `IAM_URL`). The portal itself is stateless between requests.

## Dependencies

**Internal (OpenG2P):**
- IAM service (Keycloak-backed) — required for all user authentication; the portal will not function without a reachable `IAM_URL`.
- Backend API services (PBMS, registry, etc.) — called from the browser at runtime; exact dependency set is not visible from structural files.

**External:**
- Node.js 20 (Alpine base image) — runtime.
- Next.js 16, React 19, Tailwind CSS 4 — application framework and styling.
- `next-intl` ^4.7.0 + `react-i18next` ^16.5.0 — internationalisation (dual library usage; see Rationale).

**Infrastructure:**
- Istio service mesh — traffic enters via a VirtualService routing `prefix: /` to the ClusterIP service; no Gateway resource is enabled by default (relies on a shared `"internal"` gateway).

## Cross-layer flows

No flow pages currently cover the staff portal. Likely candidate flows — beneficiary enrolment, program management, payment list approval — have no flow page yet.

## Deployment shape

Single Kubernetes Deployment with one container (port 3000) behind a ClusterIP Service (port 80). HPA is available but disabled by default (scales 1–10 replicas on CPU/memory). Istio VirtualService routes all paths (`/`) to the service within the mesh; the Istio Gateway resource is off by default, deferring to a shared ingress gateway named `"internal"`.

The helm chart extends `openg2p-helm` common chart v2.30.0 and follows the standard OpenG2P deployment pattern. The main operator-facing configuration questions are: base domain, staff portal hostname override, IAM URL, image tag, and whether to enable the component at all (`staffPortalUi.enabled`).

Configuration is injected as environment variables at pod start; there is no runtime config reload — a values change requires a pod rollout.

See deployment templates at `raw/repos/staff-portal/charts/openg2p-staff-portal-ui/templates/staff-portal-ui/` and default values at [`raw/repos/staff-portal/charts/openg2p-staff-portal-ui/values.yaml`](https://github.com/OpenG2P/staff-portal/blob/develop/charts/openg2p-staff-portal-ui/values.yaml).

## Where to read deeper

- [`raw/repos/staff-portal/charts/openg2p-staff-portal-ui/values.yaml`](https://github.com/OpenG2P/staff-portal/blob/develop/charts/openg2p-staff-portal-ui/values.yaml) — full operator-facing configuration surface with defaults.
- [`raw/repos/staff-portal/charts/openg2p-staff-portal-ui/questions.yaml`](https://github.com/OpenG2P/staff-portal/blob/develop/charts/openg2p-staff-portal-ui/questions.yaml) — Rancher-style install wizard questions; lists exactly the config knobs an operator needs to supply.
- [`raw/repos/staff-portal/Dockerfile`](https://github.com/OpenG2P/staff-portal/blob/develop/Dockerfile) — build pipeline; illustrates standalone output mode and non-root runtime setup.
- [`raw/repos/staff-portal/package.json`](https://github.com/OpenG2P/staff-portal/blob/develop/package.json) — dependency versions; starting point for understanding the i18n dual-library situation.
