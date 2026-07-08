---
title: National Social Registry — README
type: source
slug: source-gitbook-products-registry-national-social-registry-readme
sources:
  - gitbook/products/registry/national-social-registry/README.md
related:
  - entity-farmer-registry
  - entity-id-generator
  - entity-keycloak-init
  - entity-national-social-registry
  - entity-openg2p-deployment
  - entity-openg2p-staff-portal-ui
  - entity-registry-platform
tags:
  - registry
  - nsr
  - social-protection
  - helm
  - domain-model
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 1e7a95e33eb6133cd525235b480daa556b06ea16c5c6f7cda7b77ea888ad843c
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/national-social-registry'
---
## Origin

GitBook page at `products/registry/national-social-registry/README.md` in the OpenG2P documentation repository.

## Summary

The National Social Registry (NSR) is OpenG2P's manifestation of the Registry Platform tuned for national-level social protection: it adds a domain model for Individual and Household registers, plus supporting tables covering vulnerability, livelihood, assets, shocks, disability, and programme enrolment. NSR source code lives in a single repository (`github.com/OpenG2P/national-social-registry`) that ships a Python extension (`nsr-extension`), Docker build definitions for four backend images, a self-sufficient Helm chart (`helm/openg2p-nsr`), and a db-seed image that applies ordered SQL meta-data and optional sample data. The Helm chart versioning scheme derives published SemVer from the branch name, appending a `<run>` suffix for development builds and publishing exact three-part versions only for frozen release branches. AWE (Anti-Windup Engine) is no longer bundled with the NSR chart; it is installed once per environment via `commons-services` and consumed through `global.aweBaseUrl`.

## Key claims

- NSR is the OpenG2P Registry Platform plus NSR-specific extensions; the platform is not deployable on its own.
- Two top-level registers are defined: **Individual** (`g2p_register_individuals`) and **Household** (`g2p_register_households`); individuals link to households via `link_internal_record_id`.
- Every register and supporting table has a corresponding `*_history` twin table for change-management snapshots.
- Supporting tables cover: IndividualProgram, IndividualLand, IndividualLivelihood, IndividualLivestock, IndividualVulnerability, IndividualShock, IndividualDisability, HouseholdProgram, HouseholdHousingAndServices, HouseholdAsset, and Score.
- Disability severity is modelled per-domain using the Washington Group Short Set (VISION, HEARING, MOBILITY, COGNITION, SELF_CARE, COMMUNICATION), with one row per affected domain.
- Auto-generated functional IDs: `IN-` prefix (length 12) for individuals, `HH-` prefix (length 10) for households.
- `foundational_id` is UNIQUE + INDEXED on the Individual register.
- The NSR Helm chart is self-sufficient — no dependency on a shared base registry chart (retired).
- AWE is no longer bundled; it is a shared environment-level service consumed via `global.aweBaseUrl`.
- Multiple NSR registries can co-exist in one namespace; Keycloak staff client, MinIO buckets, keymanager app-id, and AWE callback-secret ID remain release-scoped.
- Four Docker images are built from this repo; the Staff Portal UI image is built by `registry-platform` and referenced (not built) by the NSR chart.
- Helm chart versioning: `develop` branch → `0.0.0-develop.<run>`; `N.N` branch → `N.N.0-develop.<run>`; `N.N.N` branch → `N.N.N` (frozen, no suffix).
- The db-seed image runs all `.sql` files under `meta_data/` in sorted path order; sample data is loaded via `register-data/load_order.txt` when `LOAD_SAMPLE_DATA=true`.
- `global.registryVariant: nsr` is the informational flag that identifies a deployment as NSR.

## Terminology introduced

- **National Social Registry (NSR)** — a dynamic, centrally-maintained repository of socio-economic information on poor and vulnerable individuals and households; the single government source of truth for social-protection targeting and enrolment.
- **Register** — a top-level entity in the registry platform that drives registration, change-requests, and search in the staff portal (Individual and Household are the two NSR registers).
- **Supporting table** — a multi-valued or time-series table linked to a parent register via `link_internal_record_id`; not assigned its own functional ID.
- **History table** — a `*_history` snapshot table paired with every register and supporting table, used by the change-management workflow.
- **db-seed image** — a Postgres-client Docker image that applies ordered SQL meta-data (and optional sample data) to a target database at install time.
- **`global.registryVariant`** — a Helm values flag (`nsr`) that identifies the deployment as a specific registry platform manifestation.
- **commons-services** — an environment-level shared services installation; AWE is now installed here rather than bundled per-registry.
- **`0.0.0-develop`** — the rolling development Helm chart version; every CI publish appends a unique `.<run>` suffix.

## Cross-references

- OpenG2P Registry Platform — the base platform NSR extends
- Farmer Registry — sibling manifestation of the same platform for agricultural-extension use-cases
- Registry concepts page — defines register, table, section, tab, change request
- Registry features — full capability list inherited by NSR
- Anti-Windup Engine (AWE) — shared environment service consumed by NSR via `global.aweBaseUrl`
- Keycloak — identity/auth; NSR chart runs keycloak-init for a release-scoped staff client
- MinIO — object storage; buckets remain release-scoped
- OpenG2P ID Generator — sub-dependency in the NSR Helm chart; configured with `individual` and `household` ID types
- Meta Data Seeding design page — platform-level framework for the db-seed pattern

## Notes for synthesis

- The domain model section enumerates NSR-specific columns for both registers in substantial detail; the entity synthesis pass should characterise the model thematically (identity, vulnerability, livelihood, dwelling, services) rather than reproduce the column list, and point at the `nsr-extension` source for the full schema.
- The Helm chart versioning rules are non-obvious (especially the `N.N` → `N.N.0-develop.<run>` expansion to satisfy Helm's three-part SemVer requirement) and should be captured explicitly in an entity page rather than left to the reader to derive.
- The retirement of the shared base registry chart and the shift of AWE to commons-services are architectural changes worth flagging explicitly — they affect how new deployments are structured relative to older documentation that may still reference the wrapper chart model.
- The source is silent on whether the Score table (`g2p_register_scores`) is computed by the NSR extension itself or by a platform-level scoring service; this is an open gap for synthesis.
