---
title: 'Partner Management: Deployment'
type: source
slug: source-gitbook-platform-platform-services-partner-management-deployment
sources:
  - gitbook/platform/platform-services/partner-management/deployment.md
related: []
tags:
  - partner-management
  - deployment
  - helm
  - kubernetes
  - infrastructure
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: df4299027b96971925b76d76a2b06e05659d5e20b7ab7aebfa9fc4504e0e3d79
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/partner-management/deployment
---
## Origin

GitBook page at `gitbook/platform/platform-services/partner-management/deployment.md` — the deployment reference for the Partner Management service.

## Summary

Partner Management ships a single Helm chart (`partner-management`) containing three components: `staff-portal-api`, `partner-api`, and `staff-portal-ui`. In production it is deployed as a subchart of `openg2p-commons-services` rather than standalone, with component names prefixed `commons-services-pm-*`. The chart's images and versioning are managed centrally by the `openg2p-packaging` reusable CI pipeline; the repo itself carries no versioning logic. Helm dependencies include `common` (Bitnami helpers), `postgres-init`, and `keycloak-init`, the latter registering a `<release>-staff-portal` Keycloak client in the staff realm. Each API container runs database migrations at startup and crashes the pod on failure, preventing serving against an un-migrated schema.

## Key claims

- Partner Management is deployed as a subchart of `openg2p-commons-services`, not as a standalone install in production; component names become `commons-services-pm-staff-portal-api`, `commons-services-pm-partner-api`, and `commons-services-pm-staff-portal-ui`.
- Images and the Helm chart are built and published by a thin stub that calls the reusable pipeline at `openg2p/openg2p-packaging/.github/workflows/build-publish.yml@v1`; all versioning policy lives there.
- The Helm chart lives at `deployment/charts/partner-management` and pulls dependencies from `https://openg2p.github.io/openg2p-helm`.
- A `db-password-sync` pre-install/pre-upgrade hook re-syncs the DB role password to its Secret before app pods start, matching the same pattern used by g2p-bridge.
- Each component exposes an Istio `VirtualService` on the internal gateway; the `partner-api` is in-cluster-only (no public internet exposure), accessed directly via Service DNS `<release>-partner-api`.
- Each API entrypoint runs `migrate && gunicorn`; a migration failure crashes the pod rather than allowing serving on a stale schema.
- `helm uninstall` alone is insufficient — the uninstall script must be used to drop the database, role, PVCs, and leftover Jobs/Secrets; it preserves the shared commons IAM and the Keycloak client (reused idempotently on reinstall).
- Configuration uses `PARTNER_MANAGER_*` env vars for API settings and `COMMON_AUTH_*` for staff-realm JWT validation; the UI reads `IAM_URL`, `STAFF_PORTAL_API_URL`, `LOGIN_PROVIDER_ID`, `COOKIE_DOMAIN`, `REDIRECT_URL`, and `KEYCLOAK_LOGOUT_URL`.

## Terminology introduced

- **`openg2p-commons-services`** — the shared platform services layer into which Partner Management is embedded as a subchart.
- **`db-password-sync` hook** — a pre-install/pre-upgrade Helm hook that re-syncs the DB role password to its Kubernetes Secret before app pods start; used here and in g2p-bridge.
- **`FASTAPI_COMMON_REF`** — a git-ref → SHA pin managed by `openg2p-packaging` controlling the shared FastAPI library version used in builds.
- **`partner_manager`** — the Keycloak role required on the `staff-portal-api`; registered in the staff realm's `<release>-staff-portal` client.

## Cross-references

- Commons Helm Chart (`openg2p-commons-services`) — the parent chart in which Partner Management is deployed in production.
- Helm & Docker Versioning and CI — the central `openg2p-packaging` pipeline that owns all versioning policy.
- `keycloak-init` dependency — shared Helm subchart for Keycloak client and role registration, used across g2p-bridge, national-social-registry, and partner-management.
- `postgres-init` dependency — shared Helm subchart for database and user-secret creation.
- Audit Manager — receives non-blocking audit events for staff API calls when `global.auditEnabled: true`.
- IAM staff-portal API (`commons-services-iam-staff-portal-api`) — the shared IAM service the Partner Management UI authenticates against.

## Notes for synthesis

- The standalone chart is explicitly marked for local/dev or isolated installs; entity and deployment pages should reflect that commons-services is the canonical production path.
- The uninstall behaviour (leaving behind DB and role when using bare `helm uninstall`) is a deployment footgun worth flagging on the entity page.
- The `partner-api` intentionally has no public internet exposure; this design decision (no caller signature required for key-fetch) is worth capturing in the entity's Rationale or Public surface section.
- The migration-at-startup crash-on-failure pattern is consistent with g2p-bridge and national-social-registry — worth noting as a platform-wide convention in a concept or comparison page.
