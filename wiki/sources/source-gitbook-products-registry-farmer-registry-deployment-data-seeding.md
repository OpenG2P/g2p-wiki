---
title: 'Farmer Registry Deployment: Data Seeding'
type: source
slug: source-gitbook-products-registry-farmer-registry-deployment-data-seeding
sources:
  - gitbook/products/registry/farmer-registry/deployment/data-seeding.md
related: []
tags:
  - farmer-registry
  - deployment
  - data-seeding
  - sample-data
  - superset
  - reporting
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: a47b1608c2716523e5b1707b9ce1d00d9abb7d019c21d82df4b2c86d7fa38cdd
source_urls:
  - https://docs.openg2p.org/products/registry/farmer-registry/deployment/data-seeding
---
## Origin

GitBook page at `gitbook/products/registry/farmer-registry/deployment/data-seeding.md`, documenting the install-time data seeding options, Kubernetes Job sequence, and reporting/dashboard setup for the Farmer Registry.

## Summary

The Farmer Registry's `db-seed` Job unconditionally seeds the registry's own configuration (registers, screens, DCI templates, AWE policy key bindings). All other seeding is optional and off by default: sample farmers and livestock, reporting views, and Superset dashboard imports. Sample farmers are sourced entirely from Master Data's sample people — if Master Data is unreachable or holds no sample people, `db-seed` fails with a logged reason and blocks the rest of the install. Install Jobs are ordered by weight; a failed Job prevents all higher-weight Jobs from running, so a failed reporting-views Job (weight 45) will silently prevent the dashboard import (weight 50) from starting.

## Key claims

- The `db-seed` Job always runs (controlled by **Enable DB Seed**, on by default) and always seeds registry configuration; sample data is a separate toggle (**Load Sample Data**).
- Sample farmers are Master Data's sample people with no fallback — the prerequisite is `commons-services` having **Load Sample People** on and a country pack with samples; packs like `XKM` that have no samples cause `db-seed` to stop.
- Sample livestock is loaded from `packs/<country>/samples/animals.json` in the `openg2p-data` repo (baked into the image at build time); herds are grouped per owner by species, breed, and livestock system on the owner's first land. The Livestock Registry loads the same animals individually, so the two are consistent.
- The household-members register holds only non-farming members, so it receives no sample rows when **Load Sample Data** is on.
- Reporting views are on by default (**Build reporting views**); the refresh interval is configurable as a cron expression (default: hourly); leaving it empty disables refresh entirely.
- Dashboards are imported into the namespace's Superset at install time, named `<release> · <title>`; multiple Farmer Registry installs can coexist in one Superset under separate release-prefixed connections.
- If Superset is not reachable at install, the dashboard import Job **skips** (not fails); upgrade the registry once Superset is up. To make it fail instead, set `registry.dashboards.superset.required: true`.
- Master Data must be seeded before `db-seed` (weight 10); Superset must be reachable for dashboards (weight 50). Both are cross-release dependencies that Helm cannot order natively — the Jobs handle waiting and failure messaging themselves.
- For production: keep **Load Sample Data** and **Load Sample Images** off; keep **Enable DB Seed** on (it also uploads templates). On Registry Platform `0.0.0-develop.847` or older, additionally keep **Load Templates to Object Store** on.
- An install done before the livestock-herds change retains its old sample herds (which are unrelated to the Livestock Registry's data) until the registry is reinstalled.

## Terminology introduced

- **db-seed Job** — the Kubernetes Job that seeds both mandatory registry configuration and optional sample data at install time.
- **Load Sample Data** — Helm form toggle that enables loading sample farmers, livestock herds, approval policies, and demo staff users.
- **Load Sample Images** — Helm form toggle for loading profile photos alongside sample farmers.
- **Load Sample People** / **Load Datasets** / **Dataset Themes** — `commons-services` form toggles that must be on (with `agriculture` theme) for Farmer Registry sample data to load successfully.
- **AWE policy keys** — Approval Workflow Engine policy key bindings; seeded by `db-seed` as part of mandatory configuration.
- **AWE Approver User Password** — the initial password set for demo staff users (e.g. `alex.carter`, `nina.patel`) loaded with the sample approval policies.
- **Build reporting views** — Helm form toggle for the `<release>-fr-reporting-views` Job and its associated CronJob refresh.
- **Reporting data refresh** — cron expression controlling how often the reporting view CronJob runs (default: hourly).
- **openg2p-data** — the GitHub repository (`OpenG2P/openg2p-data`) holding country-specific data packs, including `packs/<country>/samples/animals.json` for livestock sample data.
- **`<release>-staff-portal` Keycloak client** — the Keycloak client used by the Farmer Registry's Jobs to authenticate against Master Data's `/catalogue` and `/samples` endpoints.

## Cross-references

- Master Data (registry module; prerequisite for Farmer Registry sample data seeding)
- Commons Services (platform service providing shared people, geography, and catalogue data)
- Livestock Registry (sibling registry; shares sample animals with Farmer Registry but stores them differently)
- Superset (reporting and analytics platform; target for dashboard import)
- Keycloak (identity service; provides the `<release>-staff-portal` client used by install Jobs)
- Approval Workflow Engine / AWE (workflow engine whose policy keys are bound by `db-seed`)
- Registry Platform (versioned platform layer; version `0.0.0-develop.847` has a known template-loading difference)
- openg2p-data GitHub repo (country pack source for livestock sample animals)

## Notes for synthesis

- The skip-vs-fail asymmetry for Superset (skip if unreachable, fail if reporting-views Job failed first) is easy to miss and is a common operator confusion point — worth surfacing in any deployment playbook.
- The livestock herds migration note (old installs keep old herds until reinstall) implies a data-consistency risk when both Farmer Registry and Livestock Registry coexist and the Farmer Registry has not been reinstalled since the herds change. Synthesis should flag this if a Livestock Registry entity page exists.
- The document cross-references several sibling pages (`country-data-and-seeding.md`, `README.md#kubernetes-jobs`) for Job weight ordering and the full switch table — those pages carry the authoritative install-sequence detail; this page is intentionally a summary.
- The `XKM` pack reference (a pack without sample people) is an unnamed country code; synthesis should not treat it as a known geography without further corroboration.

## Links in the source

- [openg2p-data](https://github.com/OpenG2P/openg2p-data)
