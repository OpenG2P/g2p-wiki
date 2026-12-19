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
  - odk
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 51c45bac4ea119eecbdc40378aca560eb78b7f4a14de7c590b8c8dded4b20efa
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/crop-sown-registry'
---
## Origin

GitBook page at `gitbook/products/registry/crop-sown-registry/README.md`, sourced from the OpenG2P documentation repo; corresponds to the GitHub repository at `github.com/OpenG2P/crop-sown-registry`.

## Summary

The Crop Sown Registry (CSR) is an OpenG2P product that records crop-level events — plan, land preparation, sowing, field observations, pests, damage, and harvest — for each farmer-plot-season combination. It is built as a thin extension of the OpenG2P Registry Platform, adding only the crop domain on top of the platform's activity-register and entity-register infrastructure. The registry derives four outputs from its activity stream: crop season status, farmer season summary, area and yield indicators, and two Superset reporting views. Data enters through the staff portal, a signed partner API, or ODK Central. Partners and downstream programmes (banks, insurers, subsidy systems) can search crop seasons and season summaries over the DCI protocol with consent enforcement. Within OpenAgriStack the CSR is the crop department's registry, read alongside the Farmer Registry by the OAS Composite.

## Key claims

- A crop season is identified by four values: `<plot ID>|<crop year>|<season>|<crop>`; intercropping means two crop seasons on the same plot.
- The CSR uses an activity register (append-only; mistakes corrected by new entries, never overwrites) for the `CropSown` register, and a standard entity register for the `Cluster` register.
- Eight activity types are defined: Crop planned, Land prepared, Sown, Joined a cluster, Growth observed, Pest/disease/weed reported, Crop damage reported, Harvested; Sown and Harvested require supervisor verification.
- Activity field definitions follow the FAO World Programme for the Census of Agriculture 2020 crop module and Ethiopia's CSA Agricultural Sample Survey.
- All coded fields (crop, season, variety, fertiliser, pest, etc.) are validated against Master Data at entry time; the registry keeps no lists of its own.
- Plausibility warnings exist for area, yield, and quantity anomalies, but never block entry.
- The farmer season summary is recomputed within ~20 seconds of any change and becomes **final** only when an administrator locks the period.
- DCI search supports three record types: `CropActivity`, `CropSeason`, and `ActivityAggregate` (season summary with `is_final` flag).
- An allow-listed partner can search season summaries across all farmers (batch mode), not only by individual farmer ID.
- The CSR and Farmer Registry share identifiers (farmer ID, plot ID) but not code or databases; the CSR checks ID format only and never looks up IDs in the Farmer Registry.
- Farmer and plot IDs must match a format (letters, digits, dashes, 3–64 characters); unknown IDs are accepted.
- The CSR is packaged as four Docker images, each a `FROM` of the matching platform image plus the `crop-sown-extension` package: `staff-api`, `partner-api`, `celery`, `db-seed`.
- The staff portal UI (`staff-ui`) is the platform UI with registry-specific overrides using the platform's UI extendability mechanism.
- Two Superset dashboards ship out of the box: "Crop Area, Production and Yield" and "Season Progress and Crop Health"; both are importable at install time and use a reporting connection named after the release to support multiple installs on one Superset.
- Reporting views (`csr_rpt_crop_season`, `csr_rpt_crop_performance_region/zone/woreda`) bypass data policies; they should be restricted to roles that may see all locations.
- ODK Central integration (via `crop_sowing` form, pulled every 5 minutes) is off by default.
- The CSR can run standalone without the Farmer Registry; it requires commons-services: Master Data (agriculture domain), Keycloak, AWE (for clusters), Partner Management, and Consent Manager.
- Insights maps on reporting views are planned for OpenAgriStack 1.1.0 but not yet built.

## Terminology introduced

- **Crop Sown Registry (CSR)** — the OpenG2P product for recording crop-level seasonal events per farmer-plot.
- **Crop season** — one crop on one plot in one season, identified by `<plot ID>|<crop year>|<season>|<crop>`.
- **Activity register** — an append-only register type where entries are never overwritten; corrections are new entries.
- **Crop season status** — the derived, up-to-date state of a crop season computed from all its activities.
- **Farmer season summary** — an aggregated view across all a farmer's plots and crops for one season.
- **Final (season summary)** — a season summary locked by an administrator; downstream programmes should read final summaries before making payments.
- **Cluster** — a group of smallholders farming one crop together in a district; registered via entity register with its own intake and change-request flow.
- **Programme Cluster Code** — the cluster programme's own identifier (e.g. `CL-ET0406-001`), distinct from the generated Cluster ID (e.g. `CL-4729318560`).
- **Plausibility warnings** — non-blocking flags raised when activity data falls outside configured thresholds.
- **Master Data** — the country-pack-managed reference lists for all coded fields; CSR has none of its own.
- **CropActivity / CropSeason / ActivityAggregate** — the three DCI `reg_record_type` values supported by the CSR's DCI search endpoint.
- **`is_final`** — a flag on `ActivityAggregate` responses indicating the season summary has been locked.
- **crop-sown-extension** — the Python package containing the CSR's domain additions, layered on top of the Registry Platform images.
- **OpenAgriStack (OAS)** — the OpenG2P agricultural sector stack; the CSR is the crop department's registry within it.
- **OAS Composite** — the OpenAgriStack component that reads CSR and Farmer Registry data together.

## Cross-references

- OpenG2P Registry Platform (the base product the CSR extends)
- Farmer Registry (shares farmer IDs and plot IDs with CSR)
- Activity Register (feature of the Registry Platform, the register type CSR uses for `CropSown`)
- Cluster register (entity register within CSR)
- Partner API / Partner Management (used for signed partner data submission and DCI search)
- Consent Manager (enforces consent on DCI searches, holds consent on behalf of farmers)
- ODK Central (optional field data collection integration)
- Apache Superset (analytics and dashboard layer consuming CSR reporting views)
- Approval Workflow Engine (AWE) (used for Cluster registration and change requests)
- Master Data (country pack providing all coded field lists)
- OpenAgriStack (OAS) and OAS Composite (consumers of CSR data)
- DCI (Digital Convergence Initiative) search protocol
- Keycloak (IAM)
- FAO World Programme for the Census of Agriculture 2020 (data field standard)
- Ethiopia's CSA Agricultural Sample Survey (data field standard)
- OpenAgriStack 1.1.0 roadmap (planned Insights maps feature)

## Notes for synthesis

- The "not built yet" note on Insights maps is an explicit gap: the reporting views exist in the database, but the UI map layer targeting OpenAgriStack 1.1.0 is undelivered as of the document's writing date.
- The CSR's claim that it "checks ID format only and never looks up" farmer/plot IDs is a deliberate design choice for loose coupling across potentially separate installations; synthesis of an entity page should surface this as a constraint on data integrity guarantees.
- The shipped reference configuration is Ethiopia-specific (Ethiopian calendar, Meher/Belg/Irrigation seasons, Fayda FAN national ID, ETH country pack); synthesis should note this is configurable rather than fixed.
- The batch DCI search (season summaries across all farmers) requires explicit operator allow-listing; this is a privileged mode not available to ordinary partners by default.
- ODK Central integration being off by default, combined with the registry shipping only the field mapping not the form itself, is a notable deployment consideration.
- The season summary recomputation cycle (every 20 seconds by default) means there is a brief eventual-consistency window between an activity being saved and the summary reflecting it; synthesis of a concept page on activity registers should note this.
