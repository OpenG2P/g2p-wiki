---
title: Country Data & Seeding — Registry Deployment
type: source
slug: source-gitbook-products-registry-registry-deployment-country-data-and-seeding
sources:
  - gitbook/products/registry/registry/deployment/country-data-and-seeding.md
related: []
tags:
  - registry
  - deployment
  - seeding
  - master-data-service
  - country-packs
  - configuration
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: da19e6b84d0fcb08ec941d74b928100c3956d4587b669e7101e66ea4a52d0716
source_urls:
  - https://docs.openg2p.org/products/registry/registry/deployment/country-data-and-seeding
---
## Origin

GitBook page at `products/registry/registry/deployment/country-data-and-seeding.md` in the OpenG2P documentation repository, covering how a registry instance acquires country-specific geography, datasets, and seeding data from the Master Data Service.

## Summary

A registry instance carries no country-specific data of its own; all geography and coded datasets are served live at runtime from the Master Data Service (MDS), which is seeded from a country pack. The document distinguishes two orthogonal data categories — configuration data (geography, core datasets, registry meta-data SQL) which production installs must load, and sample/bulk data (demo records, approval policies, demo staff, bulk-generated rows) which production installs must not load. It enumerates every Helm switch that controls these categories, documents the inter-service ordering constraint (MDS geography must exist before the registry's db-seed runs), explains that the platform image ships only machinery (loaders and ordering), while each registry variant ships its own sample loader and bulk generator. The reporting layer is generated at install time from the registry's schema and MDS geography, using a per-registry `reporting.yaml` declaration.

## Key claims

- A registry never stores a country identifier; it reads whatever MDS was seeded with, making one registry image serve any country without rebuild.
- `analytics.bulkSample.expectedCountry` is a guard that fails the seed job loudly if MDS holds the wrong country — it does not select the country.
- MDS is a **runtime dependency for data entry**: while MDS is unavailable, coded dropdowns have no options; already-stored records (which hold codes, not labels) are unaffected.
- The registry's MDS client caches by version, follows the MDS change feed, and continues serving the last-good data during brief MDS outages.
- Sample data (a few dozen coherent demo records from the country pack) and bulk data (tens-of-thousands of generated rows with fictitious names) are entirely separate mechanisms controlled by separate switches.
- **Both sample and bulk data are for demonstration only; a production install should create neither.**
- `dbSeed.enabled: true` is required in production — it applies the meta-data SQL that defines the register and uploads Jinja templates; without it there is no registry and DCI search returns empty.
- Domain dataset lists (e.g., `domains/agriculture/`) only reach MDS if explicitly named in `masterData.geoSeed.domains`; a missing domain causes silent empty dropdowns with no error.
- `registry_core_validate_attribute_values` (default `false`) rejects writes whose coded field values are not in the current MDS list; must only be enabled once stored data is clean.
- The platform db-seed image ships no sample loader and no bulk generator; each registry variant ships its own because they write that variant's extension tables.
- Seeding writes only the registry's own database; seed scripts that need geography read from the MDS API via `mds_client.py`, never from MDS's database directly (`masterDataReadMode: db` is a rollback switch only).
- Deployment order is fixed: MDS loads pack (geography + datasets + sample people) → registry db-seed waits for MDS geography (`wait-geo`) → registry sample loader runs → bulk Job runs → sanity suite runs.
- Approval policies and demo staff users are loaded only with `loadSampleData`; production must configure them in AWE's admin portal and Keycloak directly.
- Before approval policies exist, any submission or change request is refused with AWE error `No active policy for '<policy key>'` and nothing is saved.
- Geo dropdowns are drawn dynamically at form-load time from MDS level names; a four-level country gets four dropdowns with no extension change.
- Reporting views are generated at install time by `generate_reporting_views.py` from the registry's schema and MDS geography; a registry that declares nothing still gets a complete reporting layer.
- Legacy switches `loadGeoData` and `syncGeoWidgets` have been removed from the platform; older values files that still set them may drop them safely.
- Object-store values changed from `global.minioHost/minioSecret` (default `commons-minio`) to `global.s3ServiceName/s3Secret` (default `commons-s3`) in registry platform 1.3.

## Terminology introduced

- **Country pack** — a bundle under `openg2p-data/packs/<country>/` containing geography, codelists, domain datasets, and sample people/agents; seeded into MDS at install.
- **Sample data** — a small set of coherent demo records (a few dozen people) derived from the country pack; for demonstrations only.
- **Bulk data** — large volume of synthetically generated records (tens–hundreds of thousands) with fictitious names; for making dashboards look meaningful; generated by each registry that has a bulk generator.
- **`expectedCountry`** — a guard value on `analytics.bulkSample.expectedCountry` that causes the seed job to fail loudly if MDS holds a different country; it does not select the country.
- **`masterDataReadMode: db`** — a rollback switch that makes seed scripts read MDS's database directly instead of its API; not the default.
- **`registry_core_validate_attribute_values`** — a registry API config flag (default `false`) that rejects writes with coded values not present in MDS.
- **`mds_client.py`** — small MDS API client shipped in the platform db-seed image; provides `wait-geo` (block until MDS holds geography) and `levels` (print hierarchy levels).
- **`reporting.yaml`** — a per-registry declaration of which entity hangs off which, what columns mean, and which views are hand-maintained; consumed by `generate_reporting_views.py`.
- **db-seed** — the Helm `post-install,post-upgrade` hook Job that applies meta-data SQL, loads sample data, uploads templates, and seeds AWE.
- **P-code** — a geographic unit code held by MDS; bulk-generated records must reference valid P-codes or maps/drill-downs break.

## Cross-references

- Master Data Service (MDS) and its catalogue API
- Country Packs (`platform/platform-services/master-data-service/country-packs.md`)
- Registry Platform db-seed image
- AWE (Approval Workflow Engine) and its admin portal
- Keycloak (identity / staff user management)
- eSignet (real national ID system replacing the mock identity system in production)
- OpenG2P data repository (`openg2p-data`) — holds country packs and sample files
- OpenAgriStack registries (Farmer, Crop Sown, Agents, Livestock) — noted as having no bulk generator
- Reporting & Analytics platform service (`generate_reporting_views.py`, Superset dashboards)
- S3 / Garage object store (replaced MinIO for documents, images, templates)
- DCI sync-search protocol (referenced in context of empty results when db-seed is off)

## Notes for synthesis

- The distinction between configuration data (must load in production) and sample data (must not load in production) is a frequent operator confusion point; this page is the authoritative reference for which switch is which.
- The `masterDataReadMode: db` rollback switch and the `expectedCountry` guard are both easily misread as primary mechanisms; synthesis passes should flag this clearly when describing MDS integration.
- The ordering constraint (MDS geography before registry db-seed) is load-bearing for deployment playbooks; it should be captured in any deployment or playbook page covering registry installation.
- Registry Platform version `0.0.0-develop.847` is a named cutover point: before it, policies loaded on every install and missing-policy submissions were saved silently; after it, missing policies cause an explicit AWE error. Any entity or playbook page touching AWE policy seeding should note this version boundary.
- The object-store rename (MinIO → S3/Garage, platform 1.3) is a silent migration hazard; synthesis passes covering deployment should surface it.

## Links in the source

- [openg2p-data](https://github.com/OpenG2P/openg2p-data)
- [openg2p-data](https://github.com/openg2p/openg2p-data)
