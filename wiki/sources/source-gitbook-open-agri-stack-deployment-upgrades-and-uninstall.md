---
title: 'OpenAgriStack Deployment: Upgrades and Uninstall'
type: source
slug: source-gitbook-open-agri-stack-deployment-upgrades-and-uninstall
sources:
  - gitbook/open-agri-stack/deployment/upgrades-and-uninstall.md
related: []
tags:
  - open-agri-stack
  - deployment
  - upgrade
  - uninstall
  - helm
  - rancher
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 7004c6ba99a9dc03c83d10969704d88864e95aa702e893e81cdf722457f338a2
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack/deployment/upgrades-and-uninstall
---
## Origin

GitBook page at `gitbook/open-agri-stack/deployment/upgrades-and-uninstall.md`, part of the OpenAgriStack deployment guide covering how to upgrade and remove each installed component.

## Summary

Upgrades in OpenAgriStack are per-install operations performed through Rancher's UI (Apps → Installed Apps → Edit/Upgrade) with a mandatory 1200-second Helm timeout; there is no platform-wide upgrade script or coordinated version. Each component (Commons Base, Commons Services, Farmer Registry, Crop Sown Registry, Livestock Registry, Composite) re-runs its own hook Jobs on every upgrade. A notable breaking migration exists for hostname renaming: the Composite's partner-API host changed from `agri-composite.<Exchange domain>` to `agri-composite-partner-api.<Exchange domain>`, requiring coordinated partner notification, database SQL updates to Partner Management's JWKS URL, and manual Keycloak redirect-URI edits. Uninstalling requires per-product scripts (not bare `helm uninstall`) since Helm leaves databases, IAM rows, and Secrets behind; Partner Management and Consent Manager entries are never removed by these scripts.

## Key claims

- Upgrades are performed individually per install in Rancher; there is no OpenAgriStack-wide version or upgrade script.
- Helm **Timeout** must be set to `1200` seconds with **Wait** enabled on every upgrade.
- Each component re-runs its hook Jobs on upgrade: Commons sanity suite, Farmer Registry db-seed and sanity hook, Crop Sown Registry seed (idempotent), Livestock Registry seed and dashboard import, Composite console database job and IAM registration.
- Composite's `composite.useCases` changes (and ConfigMap changes) are picked up by running pods within the reload interval — no restart or chart upgrade required.
- The Composite's default image tag is `develop` (pulled on every pod start); production deployments must pin a released version.
- The Composite's signing key is preserved across upgrades (the chart reads its Secret back).
- After a use case adds new data scopes or purposes, each department must separately decide whether to widen the Composite's scope policy.
- Registries on Registry Platform versions before `1.3.0` signed object-store links for the in-cluster host `commons-garage:3900`; upgrading or setting the correct S3 host/port/HTTPS values fixes broken attachment links.
- The hostname rename (Composite partner API, Composite console, Partner Consent Portal, IAM console) is a breaking change: the old API host stops answering immediately after upgrade; partners and departments must be coordinated before upgrading.
- After the hostname rename, Partner Management's stored JWKS URL for `PARTNER_AGRI_COMPOSITE` must be updated via a direct SQL command and a 5-minute cache wait; there is no UI to change it.
- Keycloak redirect URIs for `consent-partner-portal` and `iam-staff-ui` clients are not updated by the upgrade and must be changed manually in the Keycloak admin console.
- The IAM tile URL in the Staff Portal is not updated by the upgrade and requires a direct SQL update.
- `helm uninstall` alone leaves databases, IAM rows, and some Secrets; use each product's dedicated uninstall script with `--dry-run` first.
- None of the uninstall scripts touches Partner Management or the Consent Manager; partners, keys, and policies remain active until manually disabled.
- After reinstalling Commons Services with an empty Superset database, registries must be upgraded or redeployed to reimport their dashboards.

## Terminology introduced

- **Exchange** — the national-level OpenAgriStack deployment; upgrades the Composite and Commons Services centrally.
- **Department** — a provincial/sectoral install with its own Commons Services and registries; upgrades on its own schedule.
- **Composite** — the cross-registry aggregation service with a partner-facing API and a staff console, each now on separate hostnames.
- **agri-composite-partner-api** — the renamed hostname for the Composite's partner-facing API (previously `agri-composite`).
- **agri-composite** — the renamed hostname for the Composite console (previously `agri-composite-console`).
- **partner-consent-portal** — the renamed hostname for the Partner Consent Portal (previously `consent-partner-portal`).
- **iam** — the renamed hostname for the IAM console (previously `iam-staff-ui`).
- **commons-garage** — the in-cluster object store host used by older registry versions; replaced by the public `garage.<domain>` host from Registry Platform 1.3.0.
- **global.agriStackExchange** — Helm values key where Exchange Role and Exchange Domain moved in a migration; previously under Commons Services only.

## Cross-references

- OpenAgriStack deployment README (hostnames convention, successful-install definition)
- Commons Helm chart (upgrade and tear-down procedures)
- Consent Manager deployment (sanity tests re-run on upgrade)
- Farmer Registry deployment and data-seeding (db-seed and sanity hooks)
- Crop Sown Registry deployment and versions (seed idempotency, upgrading an early install)
- Livestock Registry deployment (seed idempotency, dashboard Job)
- OpenAgriStack administration — releasing-data-to-the-composite (scope policy widening after use-case change)
- OpenAgriStack administration — keys (signing key rotation, older-install key migration)
- OpenAgriStack deployment — production (nginx in front of Composite, wildcard certificates)
- OpenAgriStack deployment — testing (post-upgrade test suite)
- Registry deployment — country-data-and-seeding (object store host/port/HTTPS fix)
- Partner Management functional specifications (access policies, disabling partners)

## Notes for synthesis

- The 6-step hostname-rename migration is the most operationally complex procedure in this document; entity pages for the Composite and Commons Services should flag it as a known breaking-change upgrade path.
- The absence of a platform-wide upgrade coordinator (each install upgrades independently) is an architectural characteristic worth capturing in any OpenAgriStack overview or comparison page.
- The Partner Management JWKS URL update via raw SQL (no UI path) is a usability gap worth noting in an entity page for Partner Management.
- The object-store host issue (commons-garage vs. public garage hostname) affects registries on Registry Platform versions before 1.3.0; this is version-bound behaviour that entity pages for those registries should reference.

## Links in the source

- [scripts/uninstall-agri-composite.sh](https://github.com/openg2p/open-agri-stack/blob/develop/scripts/uninstall-agri-composite.sh)
- [scripts/uninstall-registry.sh](https://github.com/OpenG2P/crop-sown-registry/blob/develop/scripts/uninstall-registry.sh)
- [scripts/uninstall-registry.sh](https://github.com/OpenG2P/live-stock-registry/blob/develop/scripts/uninstall-registry.sh)
- [scripts/uninstall-registry.sh](https://github.com/OpenG2P/farmer-registry/blob/develop/scripts/uninstall-registry.sh)
