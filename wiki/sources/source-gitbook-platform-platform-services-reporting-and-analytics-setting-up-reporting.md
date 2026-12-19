---
title: Setting Up Reporting (Platform Services)
type: source
slug: >-
  source-gitbook-platform-platform-services-reporting-and-analytics-setting-up-reporting
sources:
  - >-
    gitbook/platform/platform-services/reporting-and-analytics/setting-up-reporting.md
related: []
tags:
  - reporting
  - analytics
  - superset
  - registry
  - dashboards
  - geo
  - country-pack
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: f887dc3165588babcd83fd9903d0206546e7567200325c737117a64f63e380af
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/reporting-and-analytics/setting-up-reporting
---
## Origin

GitBook page at `gitbook/platform/platform-services/reporting-and-analytics/setting-up-reporting.md`, part of the OpenG2P platform documentation under Platform Services → Reporting and Analytics.

## Summary

This document is a practical end-to-end guide for bringing up reporting on an OpenG2P registry deployment and keeping it working over time. A plain install with `analytics.reportingViews.enabled: true` (the default) automatically produces one view per registry entity, geographic-level naming views, approval-throughput and change-history views, Superset dashboards, and a map — all without any explicit configuration. When a country extension adds its own register tables, the platform auto-generates views for tables that follow the `g2p_register_*` naming convention, but requires a `reporting.yaml` declaration to know parent–child relationships. The guide covers bulk sample data (for testing only, never production), how to respond when the country pack or registry schema changes after initial setup, and how to add custom dashboards or modify the map without forking the base image. A seven-step checklist closes the document for new-country deployments.

## Key claims

- A default registry install (`analytics.reportingViews.enabled: true`) produces views, Superset dashboards, and a map without any configuration, drawing from the registry schema and the Master Data country pack.
- The reporting job withholds personal data from all generated views; if any personal data reaches a view the job **fails** (not warns) and names the offending column.
- Geographic depth (e.g., `geo_1..geo_5`) is read from Master Data at install/upgrade time, not hardcoded; changing the country pack's depth automatically changes view column count on the next install.
- Extension tables are auto-discovered if they follow `g2p_register_*` naming and carry `internal_record_id` / `link_internal_record_id`; the parent–child relationship must be declared in `reporting.yaml`.
- The generator script `generate_reporting_views.py --discover` drafts a `tree:` block from live data as a starting point for the declaration, but the output must be reviewed because data may be unrepresentative.
- Views are dropped and recreated on every install/upgrade; Superset datasets are **not** re-synced automatically and require manual re-sync to pick up new columns.
- Materialized views hold a snapshot; non-materialized views reflect live data with no additional action needed when only data (not schema) changes.
- Bulk sample data is a test-only feature (`analytics.bulkSample.enabled: false` for production); an empty register still produces all views (built from schema, not data), making an empty-data state look identical to a broken install.
- Dashboards survive reinstalls only when exported as a zip committed into the registry's repository bundle; edits made only inside Superset are lost on reinstall.
- Boundary shapes and figures in the map must come from the same country pack; a mismatch renders the map silently empty rather than raising an error.

## Terminology introduced

- **Reporting job** — the platform component that generates views, verifies PII exclusion, and logs what it created; run at install/upgrade time.
- **Country pack** — Master Data bundle supplying the geographic hierarchy (level names, depths) and boundary shapes; drives geographic column count in views.
- **`reporting.yaml`** — per-registry declaration file specifying the `tree:` of register tables, column derivations, inheritance, filters, and materialisation settings.
- **`<prefix>_rpt_geo_levels`** — auto-generated view naming the country's geographic levels at their respective depths.
- **`<prefix>_rpt_change_request` / `<prefix>_rpt_record_history`** — auto-generated views for approval throughput and record change history respectively.
- **`geo_1..geo_N`** — dynamically numbered geographic columns in views, where N equals the depth of the country's geographic hierarchy.
- **Bulk sample** — a chart-shipped generator of invented test records for exercising dashboards before real registration begins; controlled by `analytics.bulkSample.enabled`.
- **Materialized view** — a view variant that holds a snapshot of data at last-refresh time, as opposed to querying live data on each access.
- **Content bundle** — a ConfigMap-based packaging unit for dashboards or map configuration, committed to the registry repository so it survives reinstalls.

## Cross-references

- Master Data Service (geographic hierarchy, country packs, geographic depth)
- Superset (dashboard hosting, dataset sync, map datasource)
- Farmer Registry, National Social Registry (concrete registry implementations that use this setup path)
- OpenAgriStack registries (noted as examples without built-in bulk generators)
- Reporting Views page (deeper declaration reference — `reporting-views.md`)
- Dashboards page (full round-trip export/import guide — `dashboards.md`)
- Map drill-down page (map SQL and ConfigMap editing — `map-drill-down.md`)
- Country data and seeding documentation (prerequisite for bulk data generation)

## Notes for synthesis

- Three sibling pages are referenced but not ingested here: `reporting-views.md`, `dashboards.md`, and `map-drill-down.md`. The synthesis pass for any reporting entity page should wait for or note those gaps.
- The PII-fail-fast behaviour (job fails rather than warns when personal data reaches a view) is a significant security/compliance design decision worth surfacing in a concept or entity page on reporting.
- The asymmetry between views (auto-recreated on upgrade) and Superset datasets (not auto-synced) is a known operational footgun worth flagging in an entity page on the reporting subsystem.
- The document references `generate_reporting_views.py --discover` as a generator script but does not state where this script lives in the codebase; a future entity page should locate it.
