---
title: Dashboards — Reporting and Analytics (GitBook)
type: source
slug: source-gitbook-platform-platform-services-reporting-and-analytics-dashboards
sources:
  - gitbook/platform/platform-services/reporting-and-analytics/dashboards.md
related: []
tags:
  - reporting
  - analytics
  - superset
  - dashboards
  - registry
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 84c272d26f87188347c04cf4756e7cda6868710f3e65acd047a3062a2efae567
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/reporting-and-analytics/dashboards
---
## Origin

GitBook page at `gitbook/platform/platform-services/reporting-and-analytics/dashboards.md`, part of the OpenG2P platform documentation covering Apache Superset dashboard delivery and customisation.

## Summary

Apache Superset is installed once per environment as part of `commons-services`; the dashboards themselves ship in each registry's own repository and are imported during that registry's install chain. The import runs as step 50, after reporting views (45) and optional bulk data (40), so dashboards have data behind them immediately after install. Dashboards are reference artefacts — correct out of the box but expected to diverge as a country customises them. Edits made directly in Superset do not survive a reinstall; the registry repository is the source of truth and anything to be kept must be exported back to it. Geographic columns in views are depth-variable (`geo_1..geo_N`), which creates portability constraints for dashboards built against deeper-level columns.

## Key claims

- Superset is installed once per environment as part of `commons-services`; dashboard bundles belong to individual registries, not to the analytics platform.
- Dashboard import is the last step (step 50) of the registry install chain, after reporting views (45) and bulk sample data (40); a failure at step 40 prevents steps 45 and 50 from running.
- A registry can be installed without the analytics platform and still have its dashboards, provided Superset is reachable.
- The import job is gated by `analytics.dashboards.enabled` and waits for Superset rather than failing immediately on an unready Superset.
- Embedding is enabled on each dashboard during import, allowing dashboards to appear inside another product's page.
- Edits made directly in Superset do not survive a reinstall — the import job overwrites from the bundle; the repository is the source of truth.
- The workflow to persist a changed dashboard is: edit in Superset → export zip (YAML: dashboard, charts, datasets, DB reference) → commit zip to registry repo → rebuild db-seed image.
- Views for entities not covered by reference dashboards (livestock, farm inputs, memberships, change requests) are immediately queryable in Superset; only the curated dashboards are absent, not the data.
- Views carry `geo_1..geo_N` where N equals the country's actual geographic depth; a dashboard referencing `geo_4` breaks in a country with only three levels.
- The view `<prefix>_rpt_geo_levels` carries the deployment's own level names and depths and can be used to build country-portable dashboards.

## Terminology introduced

- **commons-services** — the shared platform layer where Superset is installed (once per environment).
- **db-seed image** — the registry image that carries the dashboard bundle and runs the import job during install.
- **`analytics.dashboards.enabled`** — feature flag controlling whether the dashboard import step runs.
- **`*_rpt_*` dataset** — the Superset dataset naming convention for reporting views; charts must be built against these datasets.
- **`<prefix>_rpt_geo_levels`** — a small view exposing the deployment's geographic level names and depths, used for building portable dashboards.
- **`geo_1..geo_N`** — geographic column naming convention in reporting views, where N is the country's actual administrative depth from Master Data.
- **reference dashboards** — the shipped dashboard set: correct and useful as a starting point, not intended to be the final set a country runs.

## Cross-references

- Reporting views (the layer dashboards read from; a new view needed for a chart is a reporting-views change, not a dashboard change)
- Setting up reporting (install-time configuration)
- Row-level security (filtering a dashboard by viewer identity)
- Master Data (source of geographic depth, which determines geo_N)
- Apache Superset (the dashboard editor and host)

## Notes for synthesis

- The install-chain ordering (40 → 45 → 50) is an important operational fact: Superset showing no dashboards after install is a symptom to look upstream at step 40, not at Superset itself.
- The "registry owns its bundle" model is counter-intuitive and explicitly called out as surprising in the source; entity and playbook pages covering registry deployment should surface this.
- The geo portability constraint (`geo_N` columns) is a cross-cutting concern for any multi-country deployment — worth capturing in a concept or comparison page on geographic data modelling if one exists.
- The source does not specify which registries ship reference dashboards or enumerate their exact dashboard names; those details are implied to live in individual registry repositories.
