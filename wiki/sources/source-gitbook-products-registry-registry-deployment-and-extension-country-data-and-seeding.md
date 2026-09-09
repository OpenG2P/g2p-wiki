---
title: 'Registry: Country Data & Seeding'
type: source
slug: >-
  source-gitbook-products-registry-registry-deployment-and-extension-country-data-and-seeding
sources:
  - >-
    gitbook/products/registry/registry/deployment-and-extension/country-data-and-seeding.md
related: []
tags:
  - registry
  - seeding
  - master-data
  - deployment
  - country-data
  - helm
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: b7aa89ef76b8abb3bff3cdcab2149e5bf64416f32fc92d82f632da168fa1053b
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/deployment-and-extension/country-data-and-seeding
---
## Origin

GitBook page at `gitbook/products/registry/registry/deployment-and-extension/country-data-and-seeding.md`, part of the OpenG2P Registry deployment and extension documentation.

## Summary

A registry install carries no country identity of its own; all country-specific content — geo hierarchy, code lists, and sample people — is consumed at install time from a Master Data Service (MDS) seeded with a country pack, allowing one registry image to serve any country. The `db-seed` Helm hook Job runs after install or upgrade and executes an ordered sequence of steps controlled by `registry.dbSeed.*` switches; the platform image ships the loaders and hook ordering, but each registry variant ships its own sample-data loader, bulk generator, dashboards, and reporting declaration because these write that variant's own extension tables. Three distinct data categories exist — sample data (demonstrations), bulk data (volume for dashboards), and sanity data (deployment verification) — all of which must be disabled for production. Code lists are seeded from MDS via a per-list replacement strategy (not a merge), and a legacy `loadGeoData` switch must remain off because MDS now owns geography via P-code-keyed country packs. Rancher UI configuration has a known gap: `analytics.bulkSample.enabled` cannot be toggled from the generated form and must be set in the YAML editor.

## Key claims

- A registry never stores a country identifier; it reads whichever MDS instance it is pointed at and adapts geo dropdowns and code lists accordingly.
- `expectedCountry` in variant charts is a guard that fails the seed job loudly if MDS holds the wrong country — it does not select the country.
- MDS data is copied into the registry's own tables at install time, so MDS does not need to be available at runtime for registrations to proceed.
- Three seeding categories exist — sample data, bulk data, and sanity data — each with different purposes, volumes, coherence guarantees, and switches.
- The platform `db-seed` image ships loaders (`load_attributes_from_mds.py`, `sync_geo_widgets.py`, `upload_templates.py`) but no sample-data loader and no bulk generator; each registry variant owns those.
- Code lists from MDS replace the extension's fixture values list-by-list (full replacement, not merge); lists MDS does not define are left as the extension shipped them.
- `loadGeoData` is a legacy switch that must stay off on any deployment using a country pack, as enabling it writes a second conflicting geography hierarchy.
- `syncGeoWidgets` rewrites UI metadata to match the actual depth of the MDS geo hierarchy; without it, dropdowns for a mismatched country silently return nothing.
- Variant charts have no `questions.yaml` of their own; the file is generated at package time by `inherit-questions.sh`, which prefixes paths and backfills defaults to prevent silent boolean-false submissions in Rancher.
- `analytics.bulkSample.enabled` is not exposed in the Rancher form and must be set via the YAML editor.
- The db-seed Job is a `post-install,post-upgrade` hook; a failing step blocks all subsequent Helm hook steps.
- The seeding execution order is: meta-data SQL → code lists → geo widgets → sample data → images → templates → AWE seed; code lists load before sample data intentionally so seeded records reference valid values.
- `generate_reporting_views.py` runs at install and produces a reporting view per entity, reading the registry's `reporting.yaml` and the MDS country pack; a registry that declares nothing still gets a complete reporting layer.
- `dbSeed.enabled` and `loadTemplates` must never be turned off: the meta-data SQL defines the register structure, and templates in MinIO are required for record rendering and DCI search results.
- `sanity.enabled: true` with `runE2e: false` is safe in production (smoke check only, creates no data); `runE2e: true` seeds fixtures that are never cleaned up.

## Terminology introduced

- **Master Data Service (MDS)** — the platform service that holds the country's geo hierarchy and code lists, seeded from a country pack; read by the registry at install time, not at runtime.
- **country pack** — a data bundle that populates MDS with a specific country's P-code geography, code lists, and sample people.
- **db-seed Job** — a Helm `post-install,post-upgrade` hook Job that runs the ordered seeding steps; controlled by `registry.dbSeed.*` switches.
- **sample data** — a small set of coherent demonstration records drawn from the country pack; `loadSampleData` switch.
- **bulk data** — a large generated dataset (tens or hundreds of thousands of records) used to populate reports and dashboards; `analytics.bulkSample.enabled` switch.
- **sanity data** — fixtures created by the sanity suite for deployment verification; `sanity.runE2e` switch; deliberately left behind for inspection.
- **expectedCountry** — a guard value in variant charts that causes the seed job to fail if MDS holds a different country than expected; does not select the country.
- **syncGeoWidgets** — a seeding switch that rewrites UI geo dropdown metadata to match the actual depth of the MDS hierarchy.
- **loadGeoData** — a legacy seeding switch (slug-path CSV loader) that must remain off on any deployment using a country pack.
- **inherit-questions.sh** — a packaging script that generates `questions.yaml` for variant charts by prefixing platform chart paths and backfilling defaults.
- **reporting.yaml** — a per-registry declaration of entity relationships and column semantics used by `generate_reporting_views.py` to produce reporting views.
- **roles (on attribute values)** — semantic tags on code list values (e.g., `head_of_household`) allowing platform logic to refer to meaning rather than hardcoding country-specific literal values.

## Cross-references

- Master Data Service (MDS) and country pack architecture (see Country Data Architecture page in the platform section)
- Registry platform `db-seed` image
- NSR (National Social Registry) and Farmer Registry as examples of variant registries
- Rancher UI for Helm chart configuration
- MinIO (object storage for Jinja templates)
- AWE (referenced via `aweDbSeed` switch)
- Superset dashboards (referenced as variant-owned)
- Reporting & Analytics platform services
- Meta Data Seeding design document

## Notes for synthesis

- The source explicitly states that registry repositories have moved to `gitlab.com/openg2p/registry`; any entity page for the registry should reflect this new home.
- The distinction between platform-owned machinery and variant-owned data/generators is a core architectural invariant worth capturing in an entity or concept page — it governs what is safe to share and what must be forked per registry.
- The Rancher `analytics.bulkSample.enabled` gap is a known operator footgun (silently leaving bulk generation on in production) worth flagging in any deployment-focused playbook or operator guide.
- The `loadGeoData` deprecation is clearly documented here but the switch is still present; synthesis should flag it as dead-but-dangerous rather than removed.
- The reporting layer section implies `generate_reporting_views.py` is part of the db-seed image — this relationship between seeding and reporting generation is non-obvious and worth calling out in an entity page for the registry platform.
