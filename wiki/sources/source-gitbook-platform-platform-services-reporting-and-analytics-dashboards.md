---
title: Dashboards (Reporting & Analytics)
type: source
slug: source-gitbook-platform-platform-services-reporting-and-analytics-dashboards
sources:
  - gitbook/platform/platform-services/reporting-and-analytics/dashboards.md
related: []
tags:
  - reporting
  - analytics
  - dashboards
  - superset
  - registry
  - helm
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 6c5d447f362a687337ed96573538dc957dbb01fd21bcdaa8696077786d34836e
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/reporting-and-analytics/dashboards
---
## Origin

GitBook page at `gitbook/platform/platform-services/reporting-and-analytics/dashboards.md`, part of the OpenG2P platform services documentation for reporting and analytics.

## Summary

Dashboards in OpenG2P are built in Apache Superset and read from registry-specific reporting views. Superset is installed once per environment as part of `commons-services`, but each registry ships its own dashboard bundle (a Superset export ZIP in a ConfigMap) and imports it via a Helm hook job during the registry's own install. The import runs after reporting views and bulk data are created, ensuring dashboards show figures immediately after install. When multiple installs of the same registry coexist in one namespace, the job rewrites bundle UUIDs and titles to be scoped to the Helm release name, preventing collisions. Dashboards committed to the registry's repository are the source of truth; edits made directly in Superset are overwritten on the next upgrade.

## Key claims

- Apache Superset is installed once per namespace as part of `commons-services`; dashboard bundles are owned by and ship inside each registry's repository.
- The dashboard import runs as a Helm hook job (`<release>-dashboards`) at step 50 in the install chain, after reporting views (45) and bulk sample data (40).
- A failure in an earlier install hook (e.g., bulk generation at step 40) will prevent the dashboard import from ever running.
- The import job is switched by `registry.dashboards.enabled` in a registry's Helm chart (enabled by default in Farmer and Livestock Registries).
- When Superset is unreachable, the import is skipped and the install continues; setting `registry.dashboards.superset.required: true` causes install failure instead.
- Multiple installs in one namespace are supported by rewriting each bundle's UUIDs and titles to be derived from the Helm release name before import.
- An upgrade to a chart with per-release names migrates existing fixed-name dashboards in place, preserving embedded links and permissions.
- Superset roles control dashboard access; row-level security can filter within a connection's datasets.
- Shipped dashboards cover demographics, coverage, data quality, and registry-specific topics; they are reference dashboards, not the final set a country deploys.
- Dashboard embedding is enabled on each dashboard during import, allowing them to appear inside other products' pages.
- Geographic columns in views use `geo_1..geo_N` where N matches the country's Master Data depth; dashboards referencing deep geo columns break in countries with fewer levels.
- Views generated for entities without reference dashboards (livestock, farm inputs, memberships, change requests) are immediately queryable in Superset; no dashboard exists for them out of the box.
- To add or change a dashboard: build in Superset → export → run `dashboards-bundle-from-export.py` to strip release-specific rewrites → commit the bundle → release the chart.
- Disability Registry and National Social Registry still use an older pattern with fixed names (`<release>-dr-dashboards`, `<release>-nsr-dashboards`) switched by `analytics.dashboards.enabled`.

## Terminology introduced

- **Dashboard bundle** — a Superset dashboard export ZIP stored in a ConfigMap and committed in the registry's Helm chart `files/` directory; the source of truth for a registry's dashboards.
- **`<release>-dashboards` Job** — the Helm hook job that imports a registry's dashboard bundle into Superset during install or upgrade.
- **Install chain step ordering (40/45/50)** — the numeric ordering of Helm post-install hooks: 40 = bulk sample, 45 = reporting views, 50 = dashboards.
- **UUID rewriting** — the process by which the import job derives per-release UUIDs from bundle UUIDs and the Helm release name, enabling multiple installs in one Superset.
- **`dashboards-bundle-from-export.py`** — a script in the registry platform repository that converts a Superset export back into a canonical bundle by stripping release-specific rewrites.
- **`geo_1..geo_N`** — geography columns in reporting views whose depth (N) matches the country's Master Data configuration; not a fixed schema.
- **`<prefix>_rpt_geo_levels`** — a small reporting view carrying this deployment's geographic level names and depth, used to build portable dashboards.
- **`registry.dashboards.superset.required`** — Helm values flag that makes dashboard import failure block the install (default: false, install continues on Superset unavailability).

## Cross-references

- Reporting views (the data layer dashboards read from)
- Setting up reporting (broader analytics setup guide)
- Row-level security (filtering dashboard data by viewer)
- commons-services (the shared platform chart that installs Superset)
- Farmer Registry (has dashboards enabled by default)
- Livestock Registry (has dashboards enabled by default)
- Disability Registry (uses older fixed-name dashboard job pattern)
- National Social Registry (uses older fixed-name dashboard job pattern)
- Master Data (determines geo column depth)
- registry-platform repository (contains `dashboards-bundle-from-export.py`)

## Notes for synthesis

- The install chain step ordering (40/45/50) is an important operational detail: a failed bulk-data job silently prevents dashboard import. This is a non-obvious failure mode worth surfacing in any entity page covering reporting or the registry install process.
- The UUID-rewriting mechanism for multi-install namespaces is a non-trivial design decision; entity pages for Farmer Registry or the platform reporting layer should capture the rationale (Superset's UUID-based deduplication would cause collisions without it).
- The older fixed-name pattern for Disability Registry and National Social Registry implies those charts lag behind the main registry platform chart; this may be a stale or transitional state worth flagging for review.
- Geographic portability of dashboards is a cross-country implementation concern that belongs in a concept page about geographic data modelling or reporting variability.
