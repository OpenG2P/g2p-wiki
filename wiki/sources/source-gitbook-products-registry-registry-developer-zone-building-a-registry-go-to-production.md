---
title: Phase 3 — Go to production (Registry)
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-go-to-production
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/go-to-production.md
related: []
tags:
  - registry
  - production
  - deployment
  - helm
  - country-pack
  - demo-data
  - security
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: fda0107f6583c61b949b4b1b5976c403662bfc97035bafd09dc4a81013540b92
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/go-to-production
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/go-to-production.md`, part of the Registry developer zone / Building a registry guide.

## Summary

This page describes Phase 3 of the registry build process: installing a production registry from the same artefacts as the sandbox, but with all demo switches off, a real country pack, and pinned released versions. It covers seven sequential steps — pinning a frozen released version, loading the real country pack without sample people, disabling demo data flags, keeping security enforcement gates enabled, pointing all service URLs at production commons instances, running the Helm install, and completing a pre-handover checklist. It also documents how to manage schema and metadata changes for a live registry (adding columns, changing types, upgrading metadata).

## Key claims

- A production registry uses the same artefacts as the sandbox; the only differences are configuration, not code or chart.
- Sandboxes may use development builds; production must use a released version (three-part semver, no `-develop` or `-rc` suffix).
- `geoSeed.samples` must be `false` in production; the administrative hierarchy (`geo: true`) and codelists (`codelists: true`) must still load because they are configuration, not demo data.
- Administrative hierarchy and codelists must be loaded **before** the registry installs, or existing records will reference non-existent units and coded fields will display nothing.
- `dbSeed.enabled` must remain `true` in production — it only seeds metadata SQL (registers, screens), creates no registrant data, and also uploads DCI templates to the object store. Disabling it leaves tables without registers/screens and causes DCI searches to silently return empty `200` responses.
- `loadSampleData: false` and `loadImages: false` must be set; `bulkSample.enabled: false` if the chart includes a data generator; `reportingViews.enabled: true` must stay on for dashboards.
- `global.partnerSignatureValidationEnabled: true` must remain on; disabling it means any string passes as a valid signature — PII egress opens silently with only a header field as the signal.
- `global.consentEnforcementEnabled: true` must remain on; disabling it means Consent Manager is never called and records return unclamped to any caller.
- Anyone who can reach the partner API can read the registry's data scope list (field names, not records) without a signature, by design.
- Installing from the chart folder in the repository ignores `--version` and does not use released images; production must install from the published Helm repo.
- The verify step must confirm **emptiness** (record search returns nothing) as well as function (registers render, sign-in works).
- The staff user `admin` is created by commons-base with password `admin`; it must be rotated before handover. Changing `global.agentUserPassword` after first install does not change an existing user's password in Keycloak.
- AWE approval policies are not seeded in production and must be configured manually with country approvers.
- Seed SQL runs with `ON_ERROR_STOP=0`, so the seed Job succeeds even when individual statements fail — the db-seed log must be read after upgrades.
- Adding a new field to an existing live table requires explicit startup code (e.g., `add_missing_columns`); new registers' tables are created automatically on API start.
- Upgrade metadata corrections go into `meta_data/zz-upgrades/` files that must be idempotent (safe to re-run).
- A chart upgrade re-applies metadata seed SQL; `loadSampleData` must stay `false` permanently — it is not a one-time flag.

## Terminology introduced

- **Country pack** — the country-specific administrative hierarchy, codelists, and optionally sample data, loaded via `geoSeed` Helm values.
- **Sample pack** — a country pack variant used in sandboxes that includes sample people records.
- **`dbSeed.enabled`** — Helm flag controlling metadata SQL seeding (registers, screens, DCI template upload); distinct from registrant/sample data seeding.
- **`loadSampleData`** — Helm flag controlling whether demo registrant records are created.
- **`bulkSample.enabled`** — Helm flag for an optional analytics-layer data generator that creates invented records.
- **`reportingViews`** — SQL views consumed by dashboards; must remain enabled in production.
- **Enforcement gates** — the two security flags (`partnerSignatureValidationEnabled`, `consentEnforcementEnabled`) that gate PII egress via Partner API; described as "load-bearing" security controls.
- **`zz-upgrades/`** — a metadata directory for upgrade SQL files that run after all other metadata seed files, used to correct or remove previously seeded rows.
- **`add_missing_columns`** — a startup pattern (exemplified in Farmer Registry's [`app.py`](https://github.com/OpenG2P/farmer-registry/blob/develop/farmer-extension/src/openg2p_registry_farmer_extension/app.py)) used to add new columns to existing live tables.
- **Platform version** — the version of the OpenG2P commons/platform stack that a given registry version was built and tested against; both must be recorded at release.
- **`bump-rp-version.sh`** — script to preview and pin the platform version in Dockerfiles and chart together.

## Cross-references

- Helm & Docker versioning and CI (releases section)
- Partner APIs design page
- Data scopes design page (specifically the "who can read the scope list" section)
- Country data and seeding deployment page (approval policies and demo staff)
- Backups operations page
- Contracts that fail silently page (explains `ON_ERROR_STOP=0` behaviour)
- Farmer Registry [`app.py`](https://github.com/OpenG2P/farmer-registry/blob/develop/farmer-extension/src/openg2p_registry_farmer_extension/app.py) (GitHub: `OpenG2P/farmer-registry`) — example of `add_missing_columns` and `convert_land_size_to_numeric`
- Farmer Registry `meta_data/zz-upgrades/` (GitHub) — example of upgrade SQL pattern
- AWE (Approval Workflow Engine)
- Keycloak (identity provider for staff and agent realms)
- Consent Manager (external service called during DCI searches)
- Partner Management (external service that reads data scope list)
- Superset (analytics/dashboards service account that needs credential rotation)
- Master Data Service (MDS) — where country pack administrative hierarchy lives; someone must own keeping it updated

## Notes for synthesis

- The page is explicit that `dbSeed.enabled` has a **dual function** (metadata SQL + DCI template upload to object store) with no separate switch for the second function. This is a non-obvious coupling that entity pages for the registry should capture.
- The silent failure modes documented here are significant for operations: `ON_ERROR_STOP=0` on seed SQL, silent PII egress when enforcement gates are off (only a response header signals it), and `CreateContainerConfigError` when commons version is incompatible. These are worth surfacing in a "contracts that fail silently" or similar page.
- The ordering constraint (geo/codelists before registry install) is an operational dependency that could easily be missed; worth noting in any deployment guide or playbook.
- The Keycloak credential reset limitation (changing the Helm value after first install does not update an existing user's password) is a sharp edge relevant to both initial deployment and any re-install procedures.
- The sandbox vs production comparison table at the end is a clean reference that could feed a comparison or playbook page.

## Links in the source

- [Farmer Registry's](https://github.com/OpenG2P/farmer-registry/tree/develop/farmer-extension/src/openg2p_registry_farmer_extension/meta_data/zz-upgrades)
