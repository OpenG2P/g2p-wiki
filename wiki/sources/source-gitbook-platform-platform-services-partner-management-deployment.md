---
title: Partner Management — Deployment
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
  - commons-services
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: 7658f1267853b4e03f773e10ecc395298b6a6c6b98adcaf5eadd64cc9de35c25
source_urls:
  - >-
    https://docs.openg2p.org/platform/platform-services/partner-management/deployment
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/partner-management/deployment.md`, part of the OpenG2P platform services documentation covering Partner Management installation and configuration.

## Summary

Partner Management ships a single Helm chart (`partner-management`) containing three components: `staff-portal-api`, `partner-api`, and `staff-portal-ui`. In production OpenG2P environments it is deployed as a subchart of `openg2p-commons-services` rather than standalone, where component names are prefixed with `commons-services-pm-`. The chart depends on shared Bitnami helpers, `postgres-init`, and `keycloak-init` (which registers the `partner_manager` role in the staff realm). Images and the chart are built by a reusable `openg2p-packaging` pipeline. Key optional features — catalogue sources for scope/use-case validation and Master Data Service integration for purpose and subject ID type checklists — are opt-in via Helm values and fall back to free-text when unreachable.

## Key claims

- Partner Management is **not installed standalone** in a commons environment; it runs as a subchart of `openg2p-commons-services` with component names `commons-services-pm-staff-portal-api`, `commons-services-pm-partner-api`, and `commons-services-pm-staff-portal-ui`.
- Three Docker images are built: `openg2p/partner-management-staff-portal-api`, `openg2p/partner-management-partner-api`, and `openg2p/partner-management-staff-portal-ui`; all versioning logic lives in the central `openg2p-packaging` reusable pipeline (`@v1`).
- The Helm chart lives at `deployment/charts/partner-management` and declares three dependencies: `common`, `postgres-init`, and `keycloak-init`.
- A `db-password-sync` pre-install/pre-upgrade hook re-syncs the DB role password before app pods start, matching the pattern used by `g2p-bridge`.
- `keycloak-init` registers the `<release>-staff-portal` Keycloak client and the `partner_manager` role in the **staff** realm.
- The `PARTNER_MANAGER_POLICY_FETCH_CACHE_MAX_AGE` default is `60` seconds (keys use `300`); this bounds how long callers may use a fetched policy before re-reading it.
- Catalogue sources (`staffPortalApi.catalogueSources`) are optional; when empty, scope and use-case fields are free text with no server-side checks. Sources of `kind: scopes` require a `data_controller` field matching the registry's reported value exactly.
- PM reads scope catalogues via an unsigned `GET` because it holds no signing key; registries must have "Allow Unsigned Read of Data Scope Catalogue" enabled (available from Registry Platform `1.3.0-rc.894`+). If a read fails, the **Allowed scopes** field degrades to a text box and the request carries a warning for the approver.
- Master Data Service integration is on by default if `staffPortalApi.masterData.url` is set; the staff-portal-api authenticates with client-credentials using its own Keycloak client. An unreachable MDS or missing dataset leaves the field as free text without blocking requests.
- `staffPortalApi.bootstrapPartners` onboards and auto-approves partners at startup by reading their keys from a JWKS URL; Commons Services populates this for Exchange Role partners.
- Each API container runs migrations before starting (`migrate && gunicorn`); a failed migration crashes the pod rather than serving against an un-migrated schema. Schema changes use `ALTER TABLE … ADD COLUMN IF NOT EXISTS`.
- `helm uninstall` does **not** clean up the PostgreSQL database and role (shared `commons-postgresql`) or hook Jobs; a dedicated uninstall script (`deployment/scripts/uninstall-partner-management.sh`) is required for a full teardown. It preserves other components' databases and the shared Keycloak client.
- Routing uses Istio `VirtualService` on the internal gateway; in-cluster consumers reach the partner-api directly via its Service DNS, bypassing the VirtualService.
- Configuration env vars follow the `PARTNER_MANAGER_*` prefix; the staff-portal-api additionally reads `COMMON_AUTH_*` for staff-realm JWT validation; the UI reads `IAM_URL`, `STAFF_PORTAL_API_URL`, `LOGIN_PROVIDER_ID`, `COOKIE_DOMAIN`, `REDIRECT_URL`, and `KEYCLOAK_LOGOUT_URL`.

## Terminology introduced

- **commons-services** — the shared platform services Helm umbrella chart (`openg2p-commons-services`) that embeds Partner Management as a subchart alongside IAM staff-portal API, Audit Manager, and AWE.
- **catalogue sources** — optional URL-based configuration that supplies registries' scopes and exchanges' use cases as validated choices in the staff portal policy form.
- **bootstrap partners** — partners auto-onboarded and approved at startup from a Helm-configured list (`bootstrapPartners`), with keys read from JWKS URLs.
- **db-password-sync hook** — a Helm pre-install/pre-upgrade hook that re-syncs the database role password into Kubernetes Secrets before pods start, used consistently across OpenG2P services sharing a commons PostgreSQL instance.
- **openg2p-packaging** — the central reusable GitHub Actions pipeline (`openg2p/openg2p-packaging/.github/workflows/build-publish.yml@v1`) that owns all versioning, image tagging, and changelog logic for OpenG2P repos.
- **Exchange Role** — an OpenAgriStack concept whereby Commons Services populates `bootstrapPartners` for pre-approved exchange partners.

## Cross-references

- Commons Helm Chart (`openg2p-commons-services`) — parent chart that embeds Partner Management in production.
- Helm & Docker Versioning and CI — central `openg2p-packaging` pipeline that drives Partner Management's build/publish.
- Partner Management functional specifications — referenced for how catalogue sources and Master Data datasets work at the application level.
- g2p-bridge — referenced as the model for the `db-password-sync` hook and uninstall script pattern.
- national-social-registry — same Keycloak client/role shape as Partner Management.
- Audit Manager (`commons-services-auditmanager`) — receives non-blocking audit events from the staff-portal-api.
- Master Data Service (`commons-services-master-data-api`) — supplies purpose and subject ID type lists to the staff portal.
- OpenAgriStack deployment — determines `bootstrapPartners` configuration via Exchange Role.
- Registry Platform data-scopes — governs whether unsigned GET of scope catalogue is permitted.

## Notes for synthesis

- The document describes two overlapping deployment modes (standalone chart vs. commons-services subchart) without fully enumerating the differences in DB names and Keycloak issuer split; the entity page should note this duality and that the standalone chart is for dev/local only.
- The Keycloak issuer split mentioned in the info box is referenced but not elaborated; this is a gap worth flagging for the entity synthesis pass.
- Policy fetch cache max-age discrepancy (60s default for fetch API vs 300s for keys) may need clarification — the note in the values table says "keys use 300" but doesn't specify which keys or where that 300 is configured.
- The uninstall script flag `--keep-pvs` and what PVCs Partner Management creates is not explained; entity synthesis may want to surface this.

## Links in the source

- [docker/staff-portal-ui/Dockerfile](https://github.com/OpenG2P/partner-management/blob/develop/docker/staff-portal-ui/Dockerfile)
