---
title: 'Partner Management: Deployment'
type: source
slug: source-gitbook-platform-platform-services-partner-management-deployment
sources:
  - gitbook/platform/platform-services/partner-management/deployment.md
related:
  - entity-g2p-bridge
  - entity-keycloak-init
  - entity-openg2p-deployment
  - entity-openg2p-staff-portal-ui
  - entity-partner-management
  - entity-postgres-init
tags:
  - partner-management
  - deployment
  - helm
  - kubernetes
  - infrastructure
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 6e195960590eee109731b9d2290442e7b88066a7c0a8946ae5cb097084ce631a
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/partner-management/deployment
---
## Origin

GitBook page at `gitbook/platform/platform-services/partner-management/deployment.md`, documenting the Helm chart, image build pipeline, routing, migration strategy, uninstall procedure, and configuration surface for the Partner Management service.

## Summary

Partner Management ships a single Helm chart (`partner-management`) bundling three components — staff-portal-api, partner-api, and staff portal UI — plus `postgres-init` and `keycloak-init` dependencies. In production it is installed as a subchart of `openg2p-commons-services` (the shared platform layer), not standalone; the commons-services embedding renames components to `commons-services-pm-*`, shares a common Postgres and Keycloak staff realm, and pins the PM chart version. All three images are built by the `docker-build` GitHub Actions matrix workflow (same pattern as g2p-bridge). Each API container runs migrations at startup and crashes on failure rather than serving against an un-migrated schema. An uninstall script handles helm release removal plus database/role/PVC cleanup while preserving shared commons components.

## Key claims

- Partner Management is **not installed standalone in production**; it is deployed as a subchart of `openg2p-commons-services`, where component names are prefixed `commons-services-pm-*`.
- The standalone `partner-management` Helm chart lives at `deployment/charts/partner-management` and is what commons-services embeds and re-wires.
- Three container images — `openg2p/partner-management-staff-portal-api`, `openg2p/partner-management-partner-api`, `openg2p/partner-management-staff-portal-ui` — are built via a matrix `docker-build` GitHub workflow using `FASTAPI_COMMON_REF` build-arg (same shape as g2p-bridge).
- Chart dependencies are `common` (Bitnami-style helpers), `postgres-init`, and `keycloak-init`; the keycloak-init registers the `<release>-staff-portal` client and `partner_manager` role in the **staff** realm.
- A `db-password-sync` pre-install/pre-upgrade hook re-syncs the DB role password before app pods start (same pattern as g2p-bridge).
- Routing is via Istio VirtualService on the internal gateway; the partner-api is in-cluster only (no public internet exposure) because the key-fetch API requires no caller signature.
- API containers run `migrate && gunicorn` at startup; a failed migration crashes the pod rather than serving stale schema.
- `helm uninstall` alone does **not** clean up the shared Postgres database/role or hook Jobs; the `uninstall-partner-management.sh` script must be used, with `--dry-run` / `--yes` flags.
- The uninstall script preserves the Keycloak client (`<release>-staff-portal`) because it is reused idempotently on reinstall, and leaves other components' databases and shared commons IAM intact.
- APIs are configured via `PARTNER_MANAGER_*` env vars; staff-portal-api additionally reads `COMMON_AUTH_*` for staff-realm JWT validation; the UI reads `IAM_URL`, `STAFF_PORTAL_API_URL`, `LOGIN_PROVIDER_ID`, `COOKIE_DOMAIN`, `REDIRECT_URL`, and `KEYCLOAK_LOGOUT_URL`.
- Chart version for the `develop` branch is derived as `0.0.0-develop.<run>`, matching the g2p-bridge versioning convention.

## Terminology introduced

- **openg2p-commons-services** — the shared platform services Helm umbrella chart that embeds Partner Management as a subchart.
- **commons-services-pm-staff-portal-api / partner-api / staff-portal-ui** — the component names under which PM runs when installed via commons-services.
- **db-password-sync** — a pre-install/pre-upgrade Helm hook that re-syncs the database role password to its Kubernetes Secret before app pods start.
- **partner_manager** — the Keycloak role registered in the staff realm and required by the staff-portal-api for admin access.
- **FASTAPI_COMMON_REF** — Docker build-arg referencing the shared FastAPI common library version, used across g2p-bridge, PM, and similar services.

## Cross-references

- Commons Helm Chart (`openg2p-commons-services`) — parent chart that embeds and re-wires the Partner Management subchart.
- g2p-bridge — sibling service whose Helm, image-build, Keycloak, and DB hook patterns are explicitly mirrored here.
- National Social Registry — cited as another service sharing the same Keycloak client registration shape.
- Audit Manager (AWE) — shared platform component that Partner Management ships audit events to via `global.auditManagerUrl`.
- Shared IAM staff-portal-api (`commons-services-iam-staff-portal-api`) — the IAM endpoint the PM UI authenticates against.
- Keycloak (staff realm) — identity provider for staff-portal-api JWT validation and UI login.
- Istio — service mesh providing VirtualService-based routing for all three PM components.

## Notes for synthesis

- The distinction between standalone chart (dev/isolated) and commons-services subchart (production) is architecturally significant: entity pages for Partner Management should capture that the canonical production deployment uses the subchart path, not the standalone install.
- The source notes that `helm uninstall` is insufficient for full cleanup — this is a known operational pitfall worth surfacing in any playbook or deployment entity page.
- The pattern of crashing on migration failure (rather than graceful degradation) is an intentional design decision shared with g2p-bridge; worth capturing in an entity or concept page about OpenG2P startup contracts.
- No public-internet exposure for the partner-api is stated explicitly as intentional due to the unauthenticated key-fetch design; this cross-cuts the security model and should be noted in any entity page describing the partner-api surface.
