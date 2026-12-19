---
title: Reporting & Analytics README (Platform Services)
type: source
slug: source-gitbook-platform-platform-services-reporting-and-analytics-readme
sources:
  - gitbook/platform/platform-services/reporting-and-analytics/README.md
related: []
tags:
  - reporting
  - analytics
  - superset
  - dashboards
  - registry
  - platform-services
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 2f29410bc9dcaa0ec5b38fb87599a60038bb2f1280b2ea2522194226a4f04c2c
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/reporting-and-analytics
---
## Origin

GitBook page at `platform/platform-services/reporting-and-analytics/README.md` — the top-level overview of the Reporting & Analytics platform service.

## Summary

The Reporting & Analytics service sits between a registry's normalised relational tables and the dashboards and maps that programme staff use. Because a register is keyed by opaque IDs and contains personal detail no report should carry, an intermediate reporting layer of one view per entity mediates the two. The views are mostly auto-generated at install time from the registry's own schema; country-specific semantics (age bands, definitions of "modern inputs") are declared in a small file the registry ships. Apache Superset reads these views and each registry ships its own dashboard bundle imported during install. A choropleth map drill-down works from region to ward by joining the same views to boundary shapes on P-code. Row-level security restricts what each Superset viewer sees by filtering on attributes (region, district, department) carried in their login token.

## Key claims

- A reporting layer of views sits between the raw registry tables and the dashboards; personal data is withheld at this layer.
- Reporting views are one-per-entity, generated at install from the registry's own schema — no hand-written SQL required for the standard case.
- Country-specific semantics that cannot be inferred (age bands, field definitions) are declared in a small file the registry ships.
- Apache Superset is the dashboard tool; each registry ships its own Superset bundle and imports it during install.
- Map drill-down is a choropleth per administrative level, driven by SQL files the registry supplies, joined to boundary shapes via P-code.
- Row-level security filters Superset datasets by attributes on the viewer's login, so one dashboard serves every regional office without a role per office.
- The example schema shows ~31 registry tables feeding one view each in the reporting layer.

## Terminology introduced

- **Reporting views** — generated SQL views, one per registry entity, carrying geography and workflow but withholding personal data.
- **P-code** — administrative boundary codes used to join reporting views to geographic boundary shapes for the map drill-down.
- **Row-level security (RLS)** — Superset feature that filters a dataset by attributes on the viewer's login (region, district, department).
- **Country pack** — a registry-shipped bundle that includes country-specific semantic declarations, dashboard definitions, and P-codes/boundary shapes.

## Cross-references

- Apache Superset (dashboard visualisation tool)
- Master Data Service / Country Packs (source of P-codes, geographic hierarchy, boundary shapes)
- Registry deployment (bulk sample data generation and country data seeding)
- Reporting views sub-page
- Dashboards sub-page
- Map drill-down sub-page
- Row-level security sub-page
- Setting up reporting guide sub-page

## Notes for synthesis

- The reporting layer architecture (registry tables → generated views → Superset) is a cross-cutting pattern worth capturing in a concept page on reporting separation-of-concerns.
- The claim that views are "mostly generated" implies some are not — the boundary between generated and hand-written views is not fully specified in this README alone; the `reporting-views.md` sub-page likely clarifies.
- Row-level security is described only at the Superset layer; it is unclear whether the views themselves enforce any access control independently.
