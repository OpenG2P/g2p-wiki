---
title: 'Map Drill-Down: Choropleth Reporting Surface'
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
  - geography
  - platform-services
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 37fe1a0c15459787cb21dd4811b730c5737047428d5b3614bbf7be62590751f9
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/reporting-and-analytics/map-drill-down
---
## Origin

GitBook page at `gitbook/platform/platform-services/reporting-and-analytics/map-drill-down.md`, describing the choropleth map drill-down surface in OpenG2P's reporting layer.

## Summary

The map drill-down surface renders one choropleth per administrative level and lets a reader click through a geographic hierarchy (region → district → ward), with linked figures re-filtering at each level. It reads the same reporting views as dashboards but distinguishes itself by joining each area's figures to its map shape via P-code. A registry ships a content bundle (published as a ConfigMap) containing level SQL files and an `index.md` page definition; each SQL file must return `pcode`, `parent_pcode`, and `area_name` columns — never a field named `name`, which collides with the map component's callable interface and kills the map silently. Geography is modelled positionally (`geo_1..geo_N`) so that the same query structure works across country packs regardless of local administrative terminology. If the ConfigMap setting is left empty, the build silently falls back to reference content, producing a fully themed but entirely empty site.

## Key claims

- The map joins area figures to boundary shapes on P-code, not on name.
- Each level SQL file must return exactly three structural columns: `pcode`, `parent_pcode`, and `area_name`; a field named `name` crashes the map component without a warning.
- Level files are named by depth (`level1_summary.sql`, not `region_summary.sql`) because administrative terminology varies by country pack; level labels are read from `<prefix>_rpt_geo_levels` at runtime.
- Geography is unpacked positionally into `geo_1..geo_N` columns in the reporting views; a source file referencing `geo_5` on a four-level pack returns nothing.
- Boundary shapes (GeoJSON) come from the country pack — uploaded to MinIO during seeding; a level with no boundary file in the pack has no drawable map regardless of SQL output.
- `index.md` is the page definition that controls which measure colours each choropleth, which appear as headline figures, and what breakdown panels show — editing it changes the surface without touching SQL.
- A registry publishes its own ConfigMap and points the build at it; no fork of the registry or platform is needed, and no image is rebuilt.
- If the ConfigMap setting is empty, the build falls back to reference content and compiles reference queries against the live database — every query fails and the site appears as "no data yet" rather than a misconfiguration error.
- The map surface is aggregate only: it cannot show more than one registry at once, and cannot drill to individual records.
- Counts are recommended over rates for actionable officer metrics because rates need a large enough denominator to be meaningful, while counts are exact at any scale.

## Terminology introduced

- **P-code** — the identifier used to join area figures to boundary shapes; the authoritative link between data and geography.
- **`parent_pcode`** — the required column that enables drill-down by linking a unit to its parent in the administrative hierarchy.
- **`area_name`** — the required display-only name column; mandated over `name` to avoid colliding with the map component's callable interface.
- **Country pack** — the country-specific data bundle that defines administrative levels, boundary files (GeoJSON), and level label metadata.
- **`geo_1..geo_N`** — positional geography columns in reporting views that abstract over country-specific administrative terminology.
- **`<prefix>_rpt_geo_levels`** — the table/view carrying a deployment's own level labels, used to title columns without hardcoding country-specific names in SQL.
- **Content bundle** — the registry-specific ConfigMap containing level SQL files and `index.md` that drives the map build.
- **Reference content** — the fallback content the map build uses when no ConfigMap is configured; compiles against the live database and produces an empty but correctly themed site.

## Cross-references

- Reporting views (the same views the map SQL files aggregate over)
- Country Data Architecture (covers P-codes, boundary files, and how country packs are built)
- MinIO (object storage where GeoJSON boundary files are uploaded during seeding)
- Registry helm chart (publishes the content bundle as a ConfigMap)

## Notes for synthesis

- The silent fallback to reference content when the ConfigMap is unset is a significant operator footgun — the empty-site symptom closely resembles a data problem rather than a configuration problem. Worth surfacing prominently in any operator-facing entity or playbook page.
- The prohibition on a column named `name` is a non-obvious constraint with a non-obvious failure mode (map crashes, no warning). Any entity page covering the reporting surface should call this out explicitly.
- The source does not describe what the reporting views themselves look like or how they are defined — that detail lives in the `reporting-views.md` sibling page, which should be ingested separately.
