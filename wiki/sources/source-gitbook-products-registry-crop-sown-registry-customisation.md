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
  - configuration
  - master-data
  - activity-definitions
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: d45bf1e811796a57878bcdc51d80ef2a34925b940c3ccef56db856c8a3f17740
source_urls:
  - 'https://docs.openg2p.org/products/registry/crop-sown-registry/customisation'
---
## Origin

GitBook documentation page at `gitbook/products/registry/crop-sown-registry/customisation.md`, part of the OpenG2P Crop Sown Registry product documentation.

## Summary

This page specifies a seven-layer change hierarchy for customising the Crop Sown Registry, from Helm install settings at the top (no rebuild required) through to Python domain code at the bottom (full image rebuild required). The registry holds no lists internally — every coded field is validated against the Master Data agriculture domain of the country pack in use. Activity types, their fields, due dates, verification rules, and ODK mappings are defined in a single Python file ([`scripts/activity_definitions.py`](https://github.com/OpenG2P/crop-sown-registry/blob/develop/scripts/activity_definitions.py)), which is used to generate seed SQL; this script is never run in a deployed environment. Country deployments (administrative levels, calendar, units, national ID format, season windows) require code and seed changes, making a new country deployment a repository fork rather than merely a new country pack. Several codes (season codes `SEASON_MEHER`, `SEASON_BELG`, `SEASON_IRRIGATION` and severity codes `SEV_LOW`, `SEV_MEDIUM`, `SEV_HIGH`) are hard-coded in domain logic, so renaming them in the country pack also requires a code change.

## Key claims

- There are seven distinct change layers, ordered by impact: (1) Helm install settings, (2) Master Data, (3) Activity definitions (Python + generated SQL), (4) Other seed metadata (SQL), (5) Register configuration JSON, (6) Data scopes JSON, (7) Domain code (Python).
- The registry keeps no lists; all coded fields are validated against the Master Data agriculture domain (`Dataset Themes: agriculture`) from the country pack.
- The shipped country pack is ETH (`openg2p-data`, [`packs/ETH/domains/agriculture`](https://github.com/OpenG2P/openg2p-data/tree/develop/packs/ETH/domains/agriculture)).
- Activity definitions live exclusively in [`scripts/activity_definitions.py`](https://github.com/OpenG2P/crop-sown-registry/blob/develop/scripts/activity_definitions.py); the generated SQL (`meta_data/activity-metadata/*.sql`) is what ships, and the generation script never runs in a deployed registry.
- A stored column (searchable, summed in indicators, or reflected in crop season status) requires a code change to [`register_domain/models/crop_sown.py`](https://github.com/OpenG2P/crop-sown-registry/blob/develop/crop-sown-extension/src/openg2p_registry_crop_sown_extension/register_domain/models/crop_sown.py); a field that only appears in activity details does not.
- Four season/severity codes are hard-coded in domain logic; renaming them in the pack requires a matching code change.
- Plausibility warnings, search fields, list columns, and DCI record templates are configured in [`meta_data/activity-config/CropSown.json`](https://github.com/OpenG2P/crop-sown-registry/blob/develop/crop-sown-extension/src/openg2p_registry_crop_sown_extension/meta_data/activity-config/CropSown.json); changing this file requires rebuilding all images.
- Data scopes are JSON files (`meta_data/data-scopes/10_crop_sown.json`, `20_cluster.json`), independent of DCI layout.
- Dashboards are defined in [`scripts/build_dashboards.py`](https://github.com/OpenG2P/crop-sown-registry/blob/develop/scripts/build_dashboards.py) and must be rebuilt whenever the reporting view (`csr_rpt_crop_season`) changes; the bundle (`helm/.../csr-dashboards.zip`) is deterministic.
- Registry theme ships as leaf green (`#86B94A`) with deep green accent (`#2E5E1E`); seed inserts theme only when missing, and sets the registry's theme only on first install.
- The login page is shared across all registries in a namespace (Keycloak `staff` realm), not registry-specific.
- Deploying in another country requires forking the repository, not just providing a new country pack, because administrative levels, calendar, units, national ID format, and season windows are embedded in code and seed.
- The CI build checks that every list and code named in the activity definitions exists in the in-use country pack.
- Integration tests (`test/integration/`) run against a real PostgreSQL instance with actual seed SQL; CI does not run them, only the version-pin and code-list checks.
- Register IDs and mnemonics (`CropSown`, `Cluster`), the four crop-season-identifying fields (plot, crop year, season, crop), and field names used in DCI records and scopes must not be changed once in use.

## Terminology introduced

- **Layer 1–7 change hierarchy** — a prioritised ordering of where customisation changes are made, from Helm values (least disruptive) to Python domain code (most disruptive).
- **Country pack** — a bundle of Master Data lists and codes specific to a country (e.g., ETH); the agriculture domain within it drives all coded-field validation.
- **Dataset Themes** — a Helm/install-time setting that selects which domain(s) from a country pack are loaded into Master Data (`agriculture` for this registry).
- **Stored column** — a field that is promoted out of a JSON activity record into a database column because it needs to be searchable, aggregated in indicators, or reflected in the crop season status; requires a code change.
- **Activity definition** — the specification (fields, rules, due dates, verification, ODK mapping) for one type of agricultural activity, authored in [`scripts/activity_definitions.py`](https://github.com/OpenG2P/crop-sown-registry/blob/develop/scripts/activity_definitions.py).
- **Pinned Catalogue Release** — a Helm value (`global.catalogueRelease`) that freezes the registry to a specific Master Data catalogue release for a season.
- **CropSown.json** — the register configuration file holding plausibility rules (as JSON Logic), search fields, UI hints, DCI templates, and period-lock behaviour.
- **Data scope** — a named list of fields (independent of DCI layout) controlling what data is exposed to a partner or query context.
- **db-seed image** — a container image that applies seed SQL to the database on deploy; rebuilt whenever activity definitions, seed metadata, or other seed SQL changes.

## Cross-references

- Crop Sown Registry (product/module)
- Master Data (commons-services component)
- OpenG2P Data repository (`openg2p-data`, country pack ETH)
- Activity Register design (`../registry/design/activity-register.md`)
- Data Scopes page (`data-scopes.md`)
- Deployment / country data and seeding (`../registry/deployment/country-data-and-seeding.md`)
- AWE (approval workflow engine) — referenced for cluster approval policies
- Keycloak — login page and `staff` realm
- DCI (Digital Convergence Initiative) — record types and templates in register configuration
- Superset — dashboard hosting (upgrade imports the bundle)
- ODK — mobile data collection, mapped via activity definitions

## Notes for synthesis

- The claim that "a deployment in another country is a fork of this repository, not only a new country pack" is architecturally significant and worth surfacing in any entity page for the Crop Sown Registry.
- The seven-layer hierarchy is a useful mental model for the entity page's deployment/configuration section.
- The hard-coded season/severity codes (`SEASON_MEHER`, `SEASON_BELG`, `SEASON_IRRIGATION`, `SEV_LOW`, `SEV_MEDIUM`, `SEV_HIGH`) are a known brittleness — worth flagging in a Rationale or State and lifecycle section of the entity page.
- The distinction between "stored column" (code change required) vs. "details-only field" (no code change) is a non-obvious rule that belongs in the entity data model section.
- The fact that CI only runs version-pin and code-list checks (not integration tests) is a process gap worth noting for any playbook covering registry customisation.

## Links in the source

- [repository](https://github.com/OpenG2P/crop-sown-registry)
- [helm/openg2p-crop-sown-registry/files/csr-dashboards.zip](https://github.com/OpenG2P/crop-sown-registry/blob/develop/helm/openg2p-crop-sown-registry/files/csr-dashboards.zip)
- [test/integration/test_dashboards.py](https://github.com/OpenG2P/crop-sown-registry/blob/develop/test/integration/test_dashboards.py)
- [meta_data/registry-configurations/g2p_registry_configuration.sql](https://github.com/OpenG2P/crop-sown-registry/blob/develop/crop-sown-extension/src/openg2p_registry_crop_sown_extension/meta_data/registry-configurations/g2p_registry_configuration.sql)
- [meta_data/registry-configurations/g2p_registry_languages.sql](https://github.com/OpenG2P/crop-sown-registry/blob/develop/crop-sown-extension/src/openg2p_registry_crop_sown_extension/meta_data/registry-configurations/g2p_registry_languages.sql)
- [assets/dashboard_image.svg](https://github.com/OpenG2P/crop-sown-registry/blob/develop/assets/dashboard_image.svg)
- [meta_data/zz-upgrades/registry_theme.sql](https://github.com/OpenG2P/crop-sown-registry/blob/develop/crop-sown-extension/src/openg2p_registry_crop_sown_extension/meta_data/zz-upgrades/registry_theme.sql)
