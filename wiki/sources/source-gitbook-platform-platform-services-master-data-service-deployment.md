---
title: 'Master Data Service: Deployment'
type: source
slug: source-gitbook-platform-platform-services-master-data-service-deployment
sources:
  - gitbook/platform/platform-services/master-data-service/deployment.md
related: []
tags:
  - master-data-service
  - deployment
  - helm
  - commons-services
  - awe
  - s3
  - country-pack
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: ea5ce1940e852de8cebe4222ae7bb293dbf7fc1b12aa18e4bae1979bd4637175
source_urls:
  - https://docs.openg2p.org/platform/platform-services/master-data-service/deployment
---
## Origin

GitBook page at `gitbook/platform/platform-services/master-data-service/deployment.md` in the OpenG2P documentation repo.

## Summary

The Master Data Service (MDS) is never deployed standalone; it ships inside the `commons-services` umbrella Helm chart ([`github.com/OpenG2P/commons`](https://github.com/OpenG2P/commons)), and version updates to MDS only take effect when the pinned version in `commons-services` is changed. Each deployment is seeded with exactly one country pack — there is no country field on the data itself, so a second country requires a second deployment. Install-time configuration controls what data is loaded (codelists, geography, sample people), how publication approval works (direct permission check vs. AWE), and whether a public DCAT/SKOS catalogue endpoint is exposed. Boundary files (GeoJSON) are stored in the commons S3 object store; the database holds only the S3 key. Approval-workflow integration with AWE is on by default in Commons Services and requires assigning the Keycloak client role `MASTER_DATA_APPROVER` before any draft can be approved.

## Key claims

- MDS is not installed on its own; it ships as `openg2p-master-data` inside the `commons-services` Helm chart.
- Publishing a new MDS chart or image does not change any running deployment; only the version pinned in `commons-services` does.
- One deployment holds data for exactly one country pack; there is no country discriminator on the rows — a second country requires a second deployment.
- The country pack is declared via `masterData.geoSeed.countryPack`; the MDS chart default is `XKM` (fictitious demo), and the `commons-services` default is `ETH`.
- `geoSeed.load.samples` (Load Sample People) is on by default but must be turned off in production — sample data is for demos and tests only.
- Boundary files (GeoJSON) are stored in S3 (`openg2p-geo` bucket); the database holds only each file's S3 key.
- Both the country-pack loader (`geoSeed.objectStore.*`) and the API (`masterDataAPI.catalogue.boundaryStore.*`) must point at the same S3 bucket and credentials, otherwise boundaries are missing even though the hierarchy loads.
- `approvalMode` is either `permission` (simple IAM check) or `awe` (routed through the Approval Workflow Engine); `commons-services` defaults to `awe`.
- With AWE mode, the seed Job registers two policies (`master_data.list_version.v1`, `master_data.geo_version.v1`) and a callback HMAC secret in AWE's database on install.
- Until at least one user holds the Keycloak client role `MASTER_DATA_APPROVER` on the `master-data` client, no draft can be approved; the draft author is never allowed to self-approve.
- The public catalogue endpoint (`/public/`) is off by default in the MDS chart and on by default in Commons Services, but its gateway is internal-only (WireGuard); internet exposure requires an explicit internet-facing Istio gateway, DNS, and TLS configuration.
- `geoSeed.autoPublish` (auto-publish later loads without approval) is off by default and should be used in development and test only.
- `masterDataAPI.catalogue.effectiveRefreshSeconds` (default 300 s) governs how long after a future-dated version's date before MDS enacts it.
- The outbox relay interval (`MASTER_DATA_API_CATALOGUE_OUTBOX_RELAY_SECONDS`, default 30 s) controls both retry of undelivered audit/WebSub events and cache invalidation across API workers after a publish.

## Terminology introduced

- **commons-services** — the umbrella Helm chart that bundles MDS with other shared platform services; the authority on which MDS version is deployed.
- **country pack** — a named folder in the `openg2p-data` repository containing all codelists, geography, and optional thematic data for one country (e.g. `ETH`, `XKM`).
- **geoSeed** — the values group under `masterData.` that controls what country pack is loaded and which sub-datasets are included.
- **dataset themes / domains** — optional thematic datasets beyond the core (e.g. `agriculture`) that a pack may carry; a theme absent from the pack is skipped with a warning.
- **AWE (Approval Workflow Engine)** — an external approval service; when `approvalMode: awe`, MDS routes all version-publication approvals through it rather than enforcing a simple permission check.
- **MASTER_DATA_APPROVER** — the Keycloak client role that grants approval rights over MDS drafts; must be assigned manually post-install.
- **publishInitial / autoPublish** — flags controlling whether the first or subsequent loads are published immediately vs. left as drafts.
- **outbox relay** — periodic background job that retries audit/WebSub events not yet accepted and invalidates per-worker caches.
- **public catalogue** — the read-only `/public/` endpoint serving data as DCAT/SKOS; off by default in the MDS chart, on in Commons Services on the internal gateway.
- **boundaryStore** — the API-side config group pointing at the S3 bucket and public base URL for GeoJSON boundary files.

## Cross-references

- Commons Helm Chart (`openg2p-commons-helm-chart`) — the umbrella chart MDS ships inside
- Approval Workflow Engine (AWE) — external service used for draft approval in `awe` mode
- Keycloak / IAM — holds the `MASTER_DATA_APPROVER` client role
- Audit Manager — receives change events from MDS; part of commons-services
- WebSub hub — receives version-publish notifications; part of commons-services
- Country Packs (`country-packs.md`) — describes how packs are structured, loaded, and upgraded
- Registry deployment — consumes MDS geography and codelists; has its own country-data seeding switches
- S3 object store (`openg2p-commons-helm-chart#object-store-s3`) — stores GeoJSON boundary files
- UI Customisations — governs the `masterDataUi.image.*` values for running a custom admin UI

## Notes for synthesis

- The "one deployment per country" constraint is architecturally significant and should be surfaced on the MDS entity page as a key deployment invariant, since it directly affects how multi-country programmes structure their infrastructure.
- The `iamRegister.runAsHook` behavioural difference between the standalone MDS chart (`true`) and `commons-services` (`false`) is subtle and could confuse operators upgrading from standalone to commons-services — worth flagging in the entity page.
- The public catalogue's default-internal-only exposure (despite being "on" in Commons Services) is a potential operator surprise; it belongs in a "common pitfalls" or deployment notes section.
- No contradiction with other known sources detected; confidence is high throughout.

## Links in the source

- [MDS repository](https://github.com/OpenG2P/master-data-service/tree/develop/deployments/charts/openg2p-master-data)
- [openg2p-data](https://github.com/OpenG2P/openg2p-data)
