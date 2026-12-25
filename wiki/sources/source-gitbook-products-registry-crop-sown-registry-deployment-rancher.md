---
title: Crop Sown Registry — Deploying on Rancher
type: source
slug: source-gitbook-products-registry-crop-sown-registry-deployment-rancher
sources:
  - gitbook/products/registry/crop-sown-registry/deployment/rancher.md
related: []
tags:
  - crop-sown-registry
  - deployment
  - rancher
  - helm
  - kubernetes
  - odk-central
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: 3ce2070624a2ab62225733811d54f697c3880a12e32869c2aa8dadc97bb8c451
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/crop-sown-registry/deployment/rancher
---
## Origin

GitBook page at `gitbook/products/registry/crop-sown-registry/deployment/rancher.md`, part of the OpenG2P documentation for the Crop Sown Registry product.

## Summary

This page is the operational deployment guide for installing the Crop Sown Registry from the OpenG2P Rancher catalogue onto a Kubernetes cluster. It covers prerequisites (commons-base, commons-services with specific settings, the OpenG2P catalogue), the step-by-step Rancher install flow with Helm timeout guidance, the specific configuration choices required at install time, sample data content and constraints, how to wire up ODK Central for sowing collection, post-install verification steps, and the cleanup script for uninstall. The guide emphasises that a successful install requires all install Jobs to reach 1/1 completion — Helm's "Deployed" status alone is insufficient.

## Key claims

- **commons-base** and **commons-services** must be installed and healthy in the same namespace before the Crop Sown Registry can be installed.
- commons-services must have: Master Data with Country Pack `ETH` and Dataset Themes `agriculture` with Load Datasets on; AWE installed; Partner Management and Consent Manager on (defaults); ODK Central only if sowing collection via ODK is needed.
- The Farmer Registry is explicitly **not** a prerequisite.
- The recommended Helm install timeout is `1200` seconds; Rancher's default of `600` is frequently too short for a first install.
- The release name is used as part of hostnames and the database name.
- A successful install requires both the app showing "Deployed" in Installed Apps **and** every Job showing `1/1` in Workloads → Jobs.
- Without the `agriculture` domain in Master Data, the install succeeds but every activity is rejected on its crop code.
- **Load Sample Data** and **Load sample crop seasons** are off by default; they should remain off for production.
- Sample data includes two fixed Ethiopian clusters (`CL-4729318560` in Oromia, `CL-5863027194` in Tigray); using them requires the `ETH` Master Data pack.
- Sample crop seasons reference Master Data's sample people: person `ETH-IND-0007` becomes farmer `FR-0007`.
- Crop seasons covered in sample data: Meher 2018 (complete), Belg 2018 (partial), Meher 2019 (growing/incomplete).
- The `<release>-activity-samples` Job **fails the entire release** if any sample cannot be loaded.
- ODK Central sowing integration: the registry ships the field mapping for form ID `crop_sowing` but not the XLSForm itself; the form must be built and published separately.
- ODK pull activation requires a direct SQL `UPDATE g2p_activity_odk_forms SET is_active = true ...` — there is no UI for this yet.
- ODK submissions are pulled every five minutes; the ODK instance ID makes pulls idempotent; failed-validation submissions go to `g2p_activity_odk_failures` and are retried without blocking others.
- ODK credentials must be stored as a Kubernetes Secret named `<release>-odk-credentials`.
- `helm uninstall` leaves the database, PVCs, and IAM rows behind; a dedicated `uninstall-registry.sh` script handles full cleanup.
- The uninstall script leaves shared services untouched: Keycloak client, object-store templates, Master Data, Partner Management, and Consent Manager entries.
- **Verify Partner Signature** and **Enforce Consent** are on by default; turning either off returns data to partners unchecked or without consent enforcement.
- Bulk aggregate partner access (season summaries without per-farmer consent) is controlled by the `REGISTRY_PARTNER_API_DCI_BULK_AGGREGATE_PARTNERS` environment variable, which must be set in YAML; it is off unless explicitly listed.
- Demo namespaces must never be promoted to production because sample crop seasons are written through the normal write path and cannot be cleanly separated.
- The consent subject ID type mapping (`UIN → FAYDA_FAN`) is a YAML-only setting under `global.consentSubjectIdTypes`.
- An end-to-end smoke test script [`scripts/e2e_smoke.py`](https://github.com/OpenG2P/crop-sown-registry/blob/develop/scripts/e2e_smoke.py) exists; it requires Verify Partner Signature and Enforce Consent to be off.
- The `Pinned Catalogue Release` field, when empty, reads the latest lists from Master Data; set it to freeze crop lists for a season.

## Terminology introduced

- **commons-base** / **commons-services** — shared platform Helm charts that must be installed before any registry; commons-services provides Master Data, AWE, Partner Management, Consent Manager, and optionally ODK Central.
- **Master Data** — the service within commons-services that holds coded field values, geography, and sample people/farmers; the `ETH` Country Pack provides Ethiopian-specific geography.
- **AWE** — Automated Workflow Engine; handles cluster registrations and change approvals.
- **Country Pack** — a dataset bundle within Master Data scoped to a country (e.g., `ETH` for Ethiopia).
- **Dataset Themes** — a Master Data configuration that determines which domain datasets are loaded (e.g., `agriculture`).
- **Pinned Catalogue Release** — a registry configuration value that freezes crop and season lists at a specific Master Data release rather than always reading the latest.
- **Install Jobs** — Kubernetes Jobs created by the Helm chart (db-seed, activity-samples, sanity, iam-register) that must all reach `1/1` for install to be considered successful.
- **db-seed** — the install Job that loads the registry's configuration and uploads templates to the object store; mandatory for DCI search to function.
- **activity-samples** — the install Job that loads sample crop seasons; only runs when the sample data switch is on.
- **sanity** — the install Job that verifies the partner API is up and serves DCI search.
- **`g2p_activity_odk_forms`** — database table controlling ODK form pull mappings, including whether the mapping is active and which ODK project ID to target.
- **`g2p_activity_odk_failures`** — database table where ODK submissions that fail validation are held for retry.
- **uninstall-registry.sh** — a repository-provided script for full cleanup beyond what `helm uninstall` removes, with `--dry-run` and selective `--keep-*` options.
- **`REGISTRY_PARTNER_API_DCI_BULK_AGGREGATE_PARTNERS`** — environment variable that enables specific partners to query season-level aggregates without per-farmer consent.
- **`csr-odk-credentials`** — the Kubernetes Secret name the chart expects for ODK Central authentication (using the release name as prefix).

## Cross-references

- Crop Sown Registry overview (README.md)
- Deployment overview for Crop Sown Registry (deployment/README.md)
- OpenG2P Commons Helm Chart
- Open Agri Stack deployment guide (install timeout rationale, definition of a successful install)
- Farmer Registry (explicitly not a dependency; shares farmer/land numbering conventions in sample data)
- Consent-aware data sharing feature (Verify Partner Signature / Enforce Consent configuration)
- Activity Register feature (ODK Central pull configuration)
- Crop Sown Registry customisation guide (cluster approval policies)
- [`scripts/activity_definitions.py`](https://github.com/OpenG2P/crop-sown-registry/blob/develop/scripts/activity_definitions.py) in the `crop-sown-registry` repository (ODK field mapping)
- [`scripts/e2e_smoke.py`](https://github.com/OpenG2P/crop-sown-registry/blob/develop/scripts/e2e_smoke.py) in the `crop-sown-registry` repository (end-to-end smoke test)
- [`local/README.md`](https://github.com/OpenG2P/crop-sown-registry/blob/develop/local/README.md) in the `crop-sown-registry` repository (hybrid local run for smoke testing)

## Notes for synthesis

- The requirement for a direct SQL UPDATE to activate the ODK mapping (no UI yet) is an operational gap worth noting in entity pages for the registry — this is a known missing feature.
- The warning about never promoting a demo namespace to production is a significant operational constraint that should surface in any playbook covering registry deployment.
- The sample data is tightly coupled to the `ETH` Master Data country pack and to specific Ethiopian geography; it cannot be used with other country packs. This is a constraint relevant to any multi-country deployment guide.
- The `Pinned Catalogue Release` field implies a versioned crop list mechanism — this may warrant a concept page on seasonal configuration management.
- The relationship between the Farmer Registry and Crop Sown Registry (same farmer/land numbering in sample data, but no runtime dependency) may cause confusion; the source explicitly addresses it but the distinction should be preserved in entity pages for both registries.
- Registry Platform version `0.0.0-develop.847` and older required a separate "Load Templates to Object Store" switch that is no longer shown in newer versions — this backward-compatibility note should be captured if an entity page covers versioning.
