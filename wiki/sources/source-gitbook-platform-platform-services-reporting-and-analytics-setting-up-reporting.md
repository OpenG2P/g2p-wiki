---
title: Setting Up Reporting (GitBook)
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
  - dashboards
  - registry
  - country-pack
  - master-data
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 8e81c6e1eb52ce0c54e936c2847c7272a28812157814662b93cca22a150bb48b
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/reporting-and-analytics/setting-up-reporting
---
## Origin

GitBook page at `gitbook/platform/platform-services/reporting-and-analytics/setting-up-reporting.md`, part of the OpenG2P platform documentation under Reporting and Analytics.

## Summary

This page is a practical guide for bringing up reporting on a newly deployed OpenG2P registry and keeping it working as the country pack or registry schema evolves. A plain install with `analytics.reportingViews.enabled: true` (the default) automatically produces per-entity views, geo-level naming tables, change-request and record-history views, Superset dashboards, and a map — all without any explicit configuration. When a registry adds its own tables following platform conventions, views are generated for them automatically once the parent relationship is declared in `reporting.yaml`. The page also covers bulk sample data (test-only), how to respond to country-pack depth changes, schema changes, upgrades, and Superset dataset re-syncs, and ends with a deployment checklist for a new country.

## Key claims

- Installing any registry (Farmer Registry, National Social Registry, or custom) with `analytics.reportingViews.enabled: true` produces a full set of reporting views, dashboards, and a map with zero additional configuration.
- The reporting job withholds personal data columns from all generated views; if any personal data reaches a view, the job **fails** and names the offending column — this is intentional behaviour, not a fault.
- Views are built from the registry schema and Master Data's country pack, not from data — an empty register still produces all views, but they return no rows, which is indistinguishable from a broken install without testing with bulk data first.
- Country extension tables following the `g2p_register_*` naming convention, with `internal_record_id` and `link_internal_record_id` columns, receive auto-generated views; only the parent relationship must be declared by the developer.
- The `generate_reporting_views.py --discover` tool can draft the `tree:` block for `reporting.yaml` from a populated environment, but output should be reviewed before use because data can be unrepresentative.
- Geographic depth is read from Master Data at install time, not hardcoded — a country pack change (e.g., four levels to five) propagates to views on the next install or upgrade.
- Dashboard source files and boundary shapes must come from the same country pack, joined on P-code; a mismatch renders the map empty without raising an error.
- Views are dropped and recreated on every install and upgrade; Superset datasets are **not** re-synced automatically and must be manually re-synced in Superset to see new columns.
- Materialized views hold a snapshot; refreshes must be scheduled separately.
- Bulk sample data (`analytics.bulkSample.enabled`) must be **off** before a live environment carries real registrations; bulk generation requires Master Data to be seeded first.

## Terminology introduced

- **country pack** — the Master Data bundle that defines a country's geographic hierarchy levels and boundary shapes; drives geo column depth in reporting views.
- **`<prefix>_rpt_geo_levels`** — a generated view that names a country's own geographic levels at their respective depths.
- **`<prefix>_rpt_change_request` / `<prefix>_rpt_record_history`** — auto-generated views for approval throughput and change history.
- **`reporting.yaml`** — per-registry declaration file where custom table parent relationships (`tree:`), column semantics (`derived`), inherited parent attributes (`inherit`), row filters (`filter`), and materialisation choices are declared.
- **`generate_reporting_views.py --discover`** — platform tool that drafts the `tree:` block by inspecting a live database; output requires human review before committing.
- **bulk sample data** — invented records generated at scale for dashboard and map testing before real registration begins; controlled by `analytics.bulkSample.enabled`.
- **materialized view** — a reporting view holding a point-in-time snapshot rather than a live query; requires a scheduled refresh.

## Cross-references

- Master Data (geographic hierarchy and boundary shapes — prerequisite for reporting setup)
- Country Data Architecture (seeding Master Data before reporting can function)
- Superset (dashboard import, publishing, and dataset re-sync)
- Reporting views (`reporting.yaml` declaration, materialisation options)
- Dashboards (export/import round-trip, why Superset-only edits don't survive reinstall)
- Map drill-down (editing SQL and map content bundle without forking or rebuilding images)
- Farmer Registry, National Social Registry (named as example registry manifestations)

## Notes for synthesis

- The claim that a broken install and an empty register are visually indistinguishable is operationally significant — operators need to be told to validate with bulk sample data in test before going live.
- The P-code join requirement for map/boundary alignment is a silent failure mode (empty map, no error) worth surfacing in any entity page for the Map or Master Data components.
- The Superset dataset re-sync gap (views updated on upgrade, datasets not) is a known operational friction point worth noting in any entity or playbook covering upgrades.
- The page references `reporting-views.md`, `dashboards.md`, `map-drill-down.md`, and `country-data-architecture.md` as companion pages — those should be ingested and cross-linked.
