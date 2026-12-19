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
  - platform-services
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 315e995c5f48cd9b6a57d3f6cea5cbe3a06570c8d300b730ea90a47713b3e14a
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/partner-management/deployment
---
## Origin

GitBook page at `gitbook/platform/platform-services/partner-management/deployment.md`, documenting the Helm chart, images, routing, migrations, uninstall procedure, and configuration reference for Partner Management.

## Summary

Partner Management ships a single Helm chart (`partner-management`) containing three components — staff-portal-api, partner-api, and staff-portal-ui — plus standard OpenG2P init dependencies (postgres-init, keycloak-init, common). In practice it is not installed standalone but is embedded as a subchart of `openg2p-commons-services`, where its components are prefixed `commons-services-pm-*`. Images and the chart are built and published by a stub GitHub workflow that delegates all versioning policy to the central `openg2p/openg2p-packaging` reusable pipeline. The APIs read a `PARTNER_MANAGER_*` env-var namespace and optionally integrate with an external catalogue of scopes/use-cases and a Master Data Service for purposes and subject ID types. Migrations run inline at pod startup; uninstall requires a dedicated script because the database lives in the shared commons Postgres and is not removed by `helm uninstall`.

## Key claims

- Partner Management is deployed as a **subchart of `openg2p-commons-services`**, not as a standalone release; in that context its components are named `commons-services-pm-staff-portal-api`, `commons-services-pm-partner-api`, and `commons-services-pm-staff-portal-ui`.
- The standalone chart lives at `deployment/charts/partner-management` and is intended for local/dev or isolated installs only.
- All build and versioning logic (image tags per branch, `FASTAPI_COMMON_REF` pin, changelog) is centralised in `openg2p/openg2p-packaging@v1`; the repo itself carries only a stub declaring image names and chart image-tag paths.
- The Helm chart has three dependencies: `common` (Bitnami-style helpers), `postgres-init` (creates the DB and user secret), and `keycloak-init` (registers the `<release>-staff-portal` Keycloak client and `partner_manager` role in the staff realm).
- A `db-password-sync` pre-install/pre-upgrade hook re-syncs the DB role password before pods start, matching the pattern used by g2p-bridge.
- Catalogue sources (`staffPortalApi.catalogueSources`) are optional; without them scope/use-case fields are free text. Each source is a `scopes` or `use_cases` kind, read with an unsigned `GET` from the staff-portal-api; PM has no signing key so it cannot use the registry's signed `POST`.
- If a registry running Registry Platform ≤ 1.3.0-rc.894 has "Allow Unsigned Read of Data Scope Catalogue" disabled, the catalogue source shows an error and the **Allowed scopes** field degrades to a text box, flagging the request with a warning for the approver.
- The staff-portal-api reads Master Data lists (purposes, subject ID types) using a client-credentials token of its own Keycloak client; a missing list or unreachable MDS leaves the field free text and never blocks a request.
- `staffPortalApi.bootstrapPartners` onboards and auto-approves partners (with JWKS keys, no policy) on startup; Commons Services populates this from its Exchange Role for OpenAgriStack.
- Each component has an Istio `VirtualService` on the internal gateway; in-cluster consumers reach the partner-api directly via its Service DNS — it is not intended for the public internet.
- Migrations run as `migrate && gunicorn …`; a failed migration crashes the pod rather than serving against an un-migrated schema. `ALTER TABLE … ADD COLUMN IF NOT EXISTS` is used for additive column changes.
- `helm uninstall` does **not** clean up the PostgreSQL database, role, or hook Jobs; a dedicated uninstall script (`deployment/scripts/uninstall-partner-management.sh`) must be used. It supports `--dry-run`, `--yes` (non-interactive), and flags for custom release/postgres names.
- Policy-fetch cache max-age defaults to `60` s (`PARTNER_MANAGER_POLICY_FETCH_CACHE_MAX_AGE`); catalogue cache TTL defaults to `300` s; MDS cache TTL defaults to `300` s.

## Terminology introduced

- **commons-services** — the shared platform services Helm release that embeds Partner Management as a subchart alongside IAM staff-portal API, Audit Manager, and AWE.
- **catalogue sources** — configurable external endpoints (registries' scope catalogues or exchanges' use-case lists) the staff-portal-api reads to validate policy requests.
- **bootstrap partners** — partners onboarded and auto-approved at startup via `staffPortalApi.bootstrapPartners`, without a policy, using keys from their JWKS URL.
- **db-password-sync hook** — a pre-install/pre-upgrade Helm hook that re-syncs the DB role password into its Secret before pods start (shared-Postgres pattern).
- **Exchange Role** — an OpenAgriStack concept by which Commons Services fills `bootstrapPartners` automatically.

## Cross-references

- Commons Services Helm chart (`openg2p-commons-services`) — parent chart that embeds Partner Management.
- `openg2p/openg2p-packaging` reusable pipeline — central versioning and build logic.
- Audit Manager — receives non-blocking audit events from the staff-portal-api (`global.auditEnabled`).
- IAM staff-portal API — shared IAM the Partner Management UI logs in against (`global.iamServiceUrl`).
- Master Data Service — provides purposes and subject ID type lists for the policy form.
- Registry (data-scopes catalogue) — exposes an unsigned GET for scope catalogue reads.
- g2p-bridge — referenced as the model for the db-password-sync hook and the uninstall script pattern.
- OpenAgriStack — context for the Exchange Role / bootstrap-partners integration.

## Notes for synthesis

- The distinction between the standalone chart (dev/isolated) and the commons-services subchart (production) is operationally significant — entity pages for Partner Management and Commons Services should capture this clearly.
- The catalogue-source degradation path (unsigned read failing on older registries → free-text fallback + approver warning) is a nuanced runtime behaviour that the deployment doc describes but functional-specifications.md elaborates; synthesis should cross-reference both.
- The uninstall script's preservation of the Keycloak client (`<release>-staff-portal`) across uninstalls is intentional (reused idempotently on reinstall) — worth noting in an entity page on lifecycle.
- No version numbers are pinned in this document; versioning details live entirely in `openg2p-packaging`.
