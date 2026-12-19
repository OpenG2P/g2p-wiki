---
title: 'Map Drill-Down: Choropleth by Administrative Level'
type: source
slug: >-
  source-gitbook-platform-platform-services-reporting-and-analytics-map-drill-down
sources:
  - gitbook/platform/platform-services/reporting-and-analytics/map-drill-down.md
related: []
tags:
  - reporting
  - analytics
  - map
  - choropleth
  - country-pack
  - master-data
  - registry
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: f8e1fb339a636bef20d1cdfa81048e5cd4e507b5e5e21837667325dbc15d9e5a
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/reporting-and-analytics/map-drill-down
---
## Origin

GitBook page at `gitbook/platform/platform-services/reporting-and-analytics/map-drill-down.md`, part of the OpenG2P platform services reporting and analytics documentation.

## Summary

The map drill-down surface renders a choropleth per administrative level and allows a reader to click through a hierarchy (region → district → ward) with linked figures that re-filter as they navigate. It reads the same reporting views as dashboards but joins each area's figures to its boundary shape on P-code rather than on name. A registry ships its map content as a ConfigMap containing one SQL file per level and an `index.md` page definition; each SQL file must return exactly three structural columns (`pcode`, `parent_pcode`, `area_name`) plus whatever measures the implementer adds. Boundary shapes are fetched at build time from Master Data's object store; shapes and figures must originate from the same country pack or the join will silently produce an empty map. The map surface is intentionally aggregate-only and single-registry.

## Key claims

- Each area's figures are joined to its boundary shape on **P-code**, never on name.
- A registry ships a content bundle as a Kubernetes ConfigMap containing `maps/sources/*.sql` and `maps/pages/index.md`; the map build is told which ConfigMap to read.
- Each SQL source file must return exactly three structural columns: `pcode`, `parent_pcode`, `area_name`. Any remaining columns are treated as measures.
- A column named `name` will silently collide with JavaScript's `Function.prototype.name` property and kill the map with no warning; implementers must use `area_name`.
- Level files are named by depth (`level1_summary.sql`, `level2_summary.sql`, ...), not by country-specific administrative names, so the same query pattern works for any country pack.
- Reporting views expose geography positionally as `geo_1..geo_N`; the deployment-specific level labels are stored in `<prefix>_rpt_geo_levels`.
- Boundary shapes (one GeoJSON per level) are uploaded to the object store when Master Data is seeded and are fetched at map build time.
- If the build cannot reach Master Data it falls back to the shapes baked into its image (the default pack) and logs a warning; for any other country this yields an empty map.
- If the ConfigMap setting is left empty, the build falls back to reference content and compiles reference queries against the deployment's database — every query fails, producing a correctly themed site with every panel empty, which reads as "no data yet" rather than as a misconfiguration.
- Shapes and figures must come from the same country pack; a pack mismatch produces an empty map with no error because every P-code join misses.
- The map cannot show more than one registry at once; a combined view across registries is not supported.
- The map cannot drill below the pack's deepest level or to individual records; it is an aggregate-only surface.

## Terminology introduced

- **P-code** — the geographic unit code that joins boundary shapes to aggregate figures; the authoritative join key on the map surface.
- **choropleth** — a map type where administrative areas are shaded by a measure value; the visual primitive the map surface uses.
- **country pack** — a bundle containing GeoJSON boundary files (one per administrative level) and level-label metadata for a specific country's administrative geography.
- **ConfigMap** (map content bundle) — a Kubernetes ConfigMap published by the registry's Helm chart containing the SQL source files and `index.md` page definition for that registry's map surface.
- **map build** — the build process that fetches boundary shapes from Master Data and extracts figures from reporting views to publish the final map site.
- **`geo_1..geo_N`** — positional geography columns in reporting views; `N` is bounded by the country pack's depth.
- **`<prefix>_rpt_geo_levels`** — a table carrying this deployment's administrative level labels, used so page titles can name levels correctly without country-specific logic in SQL.

## Cross-references

- Reporting views (the shared aggregate views that both dashboards and the map surface read)
- Country Packs (Master Data service component that owns boundary files, P-codes, and level metadata)
- Master Data service (stores and serves boundary GeoJSON files at map build time)
- Registry (the module that ships the map content ConfigMap and whose database the SQL queries run against)

## Notes for synthesis

- Three distinct silent-failure modes are documented and worth surfacing prominently in any entity or playbook page covering the map build: (1) `name` column collision kills the map silently, (2) pack mismatch produces an empty-but-valid-looking site, (3) missing ConfigMap setting also produces an empty-but-valid-looking site. All three share the property of appearing like "no data" rather than a misconfiguration.
- The positional geography convention (`geo_1..geo_N`) is a cross-cutting pattern shared with other reporting surfaces; worth capturing in a concept or entity page for reporting views.
- The single-registry limitation is explicitly called out as a current constraint, not a design principle — worth flagging in a research-queue entry if multi-registry map views are a known future requirement.
