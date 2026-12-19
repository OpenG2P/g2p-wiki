---
title: Crop Sown Registry — Customisation
type: source
slug: source-gitbook-products-registry-crop-sown-registry-customisation
sources:
  - gitbook/products/registry/crop-sown-registry/customisation.md
related: []
tags:
  - crop-sown-registry
  - customisation
  - master-data
  - activity-definitions
  - configuration
  - ethiopia
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: bd23b45295f573b7a7d265815d0f5bc8ac2758b27b46386558381ecdb32f722f
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/crop-sown-registry/customisation
---
## Origin

GitBook page at `gitbook/products/registry/crop-sown-registry/customisation.md`, part of the Crop Sown Registry product documentation under Products → Registry → Crop Sown Registry.

## Summary

This page defines the seven-layer customisation model for the Crop Sown Registry, distinguishing what a country changes in data/config vs. in code. Layer 1 (Helm install settings) through Layer 2 (Master Data) require no rebuild; Layers 3–7 require rebuilding the db-seed or all images. All coded fields are validated against the agriculture domain of a country pack in Master Data — the registry itself holds no hardcoded lists. The shipped configuration targets Ethiopia (ETH pack, Ethiopian calendar, Fayda FAN national ID, Meher/Belg/Irrigation seasons, hectares/quintals/birr units). A deployment for another country requires forking the repository, not just supplying a new country pack, because administrative levels, calendar, season windows, and units are embedded in code and seed SQL.

## Key claims

- There are seven customisation layers; a change should be made at the lowest (shallowest) layer that can carry it.
- The registry holds no lists of its own — every coded field is validated against the agriculture domain of the country pack loaded into Master Data.
- Four hardcoded season codes (`SEASON_MEHER`, `SEASON_BELG`, `SEASON_IRRIGATION`) and three severity codes (`SEV_LOW`, `SEV_MEDIUM`, `SEV_HIGH`) are used directly in code; renaming them in the pack without a code change will break behaviour.
- All activity types, fields, due dates, verification requirements, ODK mappings, and indicators are defined in the single file `scripts/activity_definitions.py`; changes require regenerating seed SQL and rebuilding the db-seed image.
- A new activity field that is only stored in a detail record needs no code change; a field that must be searchable, summed in indicators, or reflected in the crop season status is a "stored column" and requires a code change to `register_domain/models/crop_sown.py` and the domain service.
- Plausibility warnings, search fields, list columns, DCI record templates, and batch-carry fields are all configured in `meta_data/activity-config/CropSown.json`.
- Cluster approver policies are sample data loaded only when "Load Sample Data" is enabled; production deployments must configure policies in AWE's admin portal.
- Dashboards are built by `scripts/build_dashboards.py` from the crop season reporting view; they must not reference country-pack codes so they work with any pack.
- A deployment for a country other than Ethiopia requires forking the repository, not just supplying a different country pack, because administrative levels, calendar, season windows, and units are embedded in code and seed SQL.
- Four fields that identify a crop season (plot, crop year, season, crop) must never be changed on an existing deployment — doing so splits existing crop seasons.
- Field names used in DCI records and data scopes must not be renamed once partners rely on them; new names should be added instead.
- The registry ships its own branding theme (leaf green `#86B94A`, deep green accent `#2E5E1E`); upgrades preserve any administrator customisations because the seed inserts the theme only when it is missing.

## Terminology introduced

- **Country pack** — a dataset package (e.g. `packs/ETH`) that provides the agriculture-domain code lists (crops, seasons, fertilisers, pests, etc.) loaded into Master Data.
- **Dataset Themes** (`agriculture`) — the Master Data install flag that loads the agriculture domain from the country pack.
- **Stored column** — an activity field whose value must be persisted into a dedicated column on the crop season record (enabling search, indicators, or status computation), as opposed to a field that only lives in the activity's detail JSON.
- **Activity definitions** — the single Python file (`scripts/activity_definitions.py`) that declaratively defines all activity types, field schemas, validation, due dates, indicators, and ODK mappings for the registry.
- **Pinned Catalogue Release** (`global.catalogueRelease`) — a Helm setting that freezes the Master Data catalogue at a specific release for a season.
- **Data scope** — a named, versioned list of fields exposed to partners or DCI consumers, defined in `meta_data/data-scopes/*.json`.
- **Register configuration** (`CropSown.json`) — the JSON file that configures the register's plausibility rules, search fields, UI hints, DCI templates, and period-lock behaviour.
- **Crop season** — the aggregate record that groups all activities for one farmer's plot in one season-year; identified by the four immutable key fields (plot, crop year, season, crop).
- **Season summary windows** — time windows defined in `SEASON_WINDOWS` in the domain service that determine when a crop season's summary is computed for each season (Meher, Belg, Irrigation in the ETH configuration).
- **db-seed image** — the Docker image that runs seed SQL to initialise or upgrade the registry's metadata tables; must be rebuilt when activity definitions or seed SQL changes.

## Cross-references

- Crop Sown Registry repository (`github.com/OpenG2P/crop-sown-registry`)
- OpenG2P data repository (`github.com/OpenG2P/openg2p-data`), specifically `packs/ETH/domains/agriculture`
- Master Data / commons-services (OpenG2P platform component)
- AWE (Approval Workflow Engine) — used for cluster approval policies
- ODK (Open Data Kit) — mapped to activity definitions for field data collection
- DCI (Digital Convergence Initiative) — record types and sync-search protocol referenced in register configuration
- Registry Platform core (dependency for integration tests)
- Activity Register design page (`../registry/design/activity-register.md`)
- Data Scopes page (`data-scopes.md` in the same section)
- Deployment / country data and seeding page (`../registry/deployment/country-data-and-seeding.md`)
- Superset — used to host the registry's dashboards
- Keycloak — provides the shared `staff` realm login page for all registries in a namespace
- Fayda FAN — Ethiopia's national ID used in the reference activity definitions

## Notes for synthesis

- The seven-layer model is the primary conceptual contribution of this page and should inform any entity page for the Crop Sown Registry — it explains the boundary between configuration and code change.
- The statement that another-country deployments require forking the repository (not just a new pack) is a significant architectural constraint not obvious from the code; it should be surfaced prominently in any entity page.
- The list of four hardcoded season codes and three severity codes is a known fragility / tight coupling between the country pack and the codebase — worth flagging in a synthesis pass as a design smell or known limitation.
- The page does not explain why season windows are in domain service code rather than in the country pack or configuration; this is an open question for the entity page.
- Integration test instructions are detailed and operational; they belong in a playbook or deployment guide rather than in a wiki entity page, but the fact that tests require `openg2p-data` checked out as a sibling directory is a non-obvious dependency worth capturing.
