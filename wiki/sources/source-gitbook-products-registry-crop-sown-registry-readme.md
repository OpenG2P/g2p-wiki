---
title: Crop Sown Registry — README
type: source
slug: source-gitbook-products-registry-crop-sown-registry-readme
sources:
  - gitbook/products/registry/crop-sown-registry/README.md
related: []
tags:
  - crop-sown-registry
  - agriculture
  - registry
  - openagristack
  - dci
  - activity-register
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: 2f76ea5ce27609921f939551647f67db6851320d0a82d5c4754ea3d3e4925e27
source_urls:
  - 'https://docs.openg2p.org/products/registry/crop-sown-registry'
---
## Origin

GitBook documentation page at `gitbook/products/registry/crop-sown-registry/README.md`, sourced from the OpenG2P documentation repo. The product source code is at github.com/OpenG2P/crop-sown-registry.

## Summary

The OpenG2P Crop Sown Registry (CSR) is a domain-specific extension layered on top of the OpenG2P Registry Platform. It records the lifecycle of a crop on a plot within a season — from planning through land preparation, sowing, field observations, pest and damage reports, through to harvest — using an append-only activity register. The registry derives four computed outputs from these activities: a per-crop-season status, a per-farmer seasonal summary, area/yield indicators, and reporting SQL views. Partners and downstream programmes (banks, insurers, subsidy systems) access data via DCI-protocol search with consent enforcement. It ships with an Ethiopian configuration (calendar, seasons, administrative levels, crop lists) but all country-specific settings are customisable via a country pack.

## Key claims

- CSR is a **thin extension** of the OpenG2P Registry Platform, adding only the crop domain on top of platform images using `FROM` layering.
- It has two registers: **Crop Sown** (activity register — append-only, no functional IDs, no change requests) and **Cluster** (entity register with approval workflow via AWE).
- A **crop season** is uniquely identified by the combination of plot ID, crop year, season, and crop; intercropping creates two crop seasons on the same plot.
- Activities are ordered and constrained: `Sown` requires a plan (warning only); `Harvested` requires a **verified** sowing; a once-only activity that was rejected must be corrected or voided before a new one of the same type is accepted.
- Verification of sowings and harvests is a supervisor responsibility; unverified sowings generate warnings on downstream activities but do not block them.
- The registry cross-references the Farmer Registry by **format check only** — it validates that farmer ID and plot ID match the expected format but does not look them up, because the Farmer Registry may run on a separate installation.
- Season summaries are recomputed within ~20 seconds of any change (including corrections), and become **final** only when an administrator locks the period — programmes paying on seasonal figures should read final summaries.
- DCI search supports three record types: `CropActivity` (raw activities with verification status), `CropSeason` (current crop season state), `ActivityAggregate` (farmer's season summaries with `is_final` flag).
- An allow-listed partner can search season summaries **across all farmers** for a given season (e.g. for a subsidy run), not just by individual farmer ID.
- Plausibility warnings are non-blocking; they flag entries for review but never prevent submission.
- All coded fields (crop, season, variety, fertiliser, pest, damage cause, etc.) are validated against **Master Data** at entry time; the registry keeps no lists of its own.
- The CSR ships four Docker images (staff-api, partner-api, celery, db-seed) each built as a `FROM` of the matching platform image plus the `crop-sown-extension` package.
- Two Superset dashboards are included out of the box: "Crop Area, Production and Yield" and "Season Progress and Crop Health"; they operate on SQL views and bypass the registry's data policies.
- The ODK Central integration (pulls `crop_sowing` form submissions every five minutes as Sown activities) is **off by default**.
- Activity fields follow the FAO World Programme for the Census of Agriculture 2020 crop module and Ethiopia's CSA Agricultural Sample Survey.
- A correction to a plan or sowing that changes the district moves the entire crop season to the new district.

## Terminology introduced

- **Crop season** — one crop, on one plot, in one season; the atomic unit of the registry, identified by `<plot ID>|<crop year>|<season>|<crop>`.
- **Activity register** — an append-only register where entries are never overwritten; a mistake is corrected by adding a new correction entry.
- **Plausibility warning** — a non-blocking flag on an activity that falls outside configured plausibility thresholds (e.g. area sown > 1.5× area planned).
- **Cluster** — a production cluster: a named group of smallholders farming one crop together in a district, maintained as an entity register.
- **Final (summary)** — a season summary is marked final when an administrator locks the period; programmes should rely only on final summaries for payments.
- **Country pack** — the country-specific configuration bundle (calendar, seasons, administrative hierarchy, crop lists, etc.); ETH (Ethiopia) ships with the product.
- **Programme Cluster Code** — the cluster-programme's own identifier for a cluster (distinct from the system-generated Cluster ID).
- **DCI record types** — `CropActivity`, `CropSeason`, `ActivityAggregate` — the three data shapes the CSR exposes via DCI search.
- **Meher / Belg / Irrigation** — the three crop seasons in the shipped Ethiopian configuration, each with defined calendar windows.
- **CSR** — abbreviation for Crop Sown Registry used throughout the product documentation.

## Cross-references

- OpenG2P Registry Platform — the base layer CSR extends
- Farmer Registry — provides farmer IDs and plot IDs (land record IDs) used as references in CSR
- OpenAgriStack (OAS) — the broader agricultural stack in which CSR acts as the crop department's registry
- OAS Composite — reads CSR crop seasons and season summaries with OAS Exchange consent tokens
- Partner Management — partner allow-listing for DCI search access
- Consent Manager — holds farmer consents; CSR delegates consent lookup to it for DCI searches
- Approval Workflow Engine (AWE) — used for Cluster registration and change requests
- Master Data — external service providing all coded lists (crops, seasons, varieties, pests, etc.) under the agriculture domain
- Keycloak — IAM provider
- ODK Central — optional field data collection integration for sowing submissions
- Apache Superset — reporting and dashboard service; CSR ships a dashboard bundle
- DCI (Data and Credential Interoperability) search protocol — the partner-facing search interface
- OpenAgriStack Registries documentation — describes CSR's role within OAS

## Notes for synthesis

- The CSR is explicitly documented as requiring no Farmer Registry to run — farmer and plot IDs can be arbitrary operator-defined strings matching the format rule (letters, digits, dashes, 3–64 chars). This "format-only" validation approach is a key architectural decision worth capturing in an entity page.
- The activity constraint system (once-only vs. repeatable, verification gating, correction/void lifecycle) is non-trivial and would warrant a state machine description in an entity page.
- The claim that Superset dashboard views "bypass the registry's data policies" is a security-relevant note operators must be aware of; worth flagging in an entity page.
- The page notes "Insights maps on the reporting views" are **not built yet** (planned for OpenAgriStack 1.1.0) — this is a known gap that should be reflected in any entity page to avoid overstating capabilities.
- The two-stage approval for cluster registration via AWE is consistent with how other entity registers in the Registry Platform work, suggesting a shared pattern worth capturing in a concept page on approval workflows.
- The season-summary recomputation timing (every 20 seconds by default, configurable) is an implementation detail relevant to latency expectations for downstream consumers.

## Links in the source

- [github.com/OpenG2P/crop-sown-registry](https://github.com/OpenG2P/crop-sown-registry)
- [files/csr-dashboards.zip](https://github.com/OpenG2P/crop-sown-registry/blob/develop/helm/openg2p-crop-sown-registry/files/csr-dashboards.zip)
- [scripts/build_dashboards.py](https://github.com/OpenG2P/crop-sown-registry/blob/develop/scripts/build_dashboards.py)
- [scripts/activity_definitions.py](https://github.com/OpenG2P/crop-sown-registry/blob/develop/scripts/activity_definitions.py)
