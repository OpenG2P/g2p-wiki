---
title: Reporting & Analytics — Platform Services README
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
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 0cecf2a408a6b2b14999218186ab67c34979727dff59a25878fe9a09ba6bb2d5
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/reporting-and-analytics
---
## Origin

GitBook page at `platform/platform-services/reporting-and-analytics/README.md` in the OpenG2P documentation repository.

## Summary

The Reporting & Analytics section describes the layer that sits between a normalised registry and what users see in dashboards and maps. A registry stores personal, opaque, keyed records; reporting asks aggregate questions of the same data, so a separate reporting layer is generated — one view per registry entity — that carries geography and workflow state while withholding personal detail. On top of those views sit Apache Superset dashboards (each registry ships its own bundle) and a choropleth map drill-down that steps through administrative levels by P-code. Row-level security filters each dataset to the viewer's own region or department, letting one dashboard serve every office. The page is an orientation; its sub-pages cover each piece in detail.

## Key claims

- A reporting layer is generated automatically at install from the registry's own schema, so no hand-written SQL is needed for the standard case.
- The reporting layer exposes one view per entity in the registry at record grain, carrying geography and workflow state, with personal data withheld.
- Apache Superset is the dashboard tool; each registry ships its own dashboard bundle and imports it during install, so dashboards arrive pre-connected to data.
- A map drill-down (choropleth) is provided, stepping through administrative levels (region → district → ward), joining views to boundary shapes on P-code.
- Row-level security filters datasets by attributes on the viewer's login (region, district, department) so one dashboard serves all offices without creating a role per office.
- What cannot be inferred from the schema — country-specific concepts like "uses modern inputs" or age bands — is declared in a small configuration file the registry ships.

## Terminology introduced

- **Reporting views** — generated SQL views (one per registry entity) that form the reporting layer; named with the `fr_rpt_` prefix in the diagram example.
- **Map drill-down** — a choropleth visualisation navigable by administrative level, driven by SQL files the registry supplies.
- **Row-level security (RLS)** — Superset feature filtering a dataset by attributes carried on the viewer's login, scoping access without per-office roles.
- **Country pack** — a registry-level configuration artefact that carries country-specific declarations (age bands, custom field meanings) used by the reporting layer.
- **P-code** — administrative boundary code used to join reporting views to geographic boundary shapes.

## Cross-references

- Apache Superset (dashboard tool consuming reporting views)
- MinIO (stores boundary shapes used by map drill-down)
- Master Data / geographic hierarchy (source of P-code and administrative level data)
- Country Data Architecture page (`platform/country-data-architecture.md`) — covers where country data, P-codes, and boundary shapes come from
- Setting up reporting sub-page — practical guide for registry bring-up
- Reporting views sub-page (`reporting-views.md`)
- Dashboards sub-page (`dashboards.md`)
- Map drill-down sub-page (`map-drill-down.md`)
- Row-level security sub-page (`row-level-security.md`)

## Notes for synthesis

- This page is an overview/index; the substantive detail lives in its four sub-pages. Synthesis of entity or concept pages for reporting should read those sub-pages as well.
- The `fr_rpt_` view naming convention appears only in the diagram; it may or may not be the actual prefix used — worth verifying against the views sub-page or schema files.
- The claim that views are "mostly generated" implies some views require manual SQL; the boundary between auto-generated and hand-declared is not fully specified here.
- The page explicitly defers all discussion of data origin (country packs, P-codes, boundary shapes, sample data) to the Country Data Architecture page — synthesis should not conflate the two sections.
