---
title: Reporting Views — Platform Services
type: source
slug: >-
  source-gitbook-platform-platform-services-reporting-and-analytics-reporting-views
sources:
  - >-
    gitbook/platform/platform-services/reporting-and-analytics/reporting-views.md
related: []
tags:
  - reporting
  - analytics
  - views
  - pii
  - materialized-views
  - registry
  - platform-services
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: c226f45fe06baa48663445f348524e236c0a2f12fc2043b6f79446edba619db4
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/reporting-and-analytics/reporting-views
---
## Origin

GitBook page at `gitbook/platform/platform-services/reporting-and-analytics/reporting-views.md`, part of the OpenG2P platform-services reporting and analytics section.

## Summary

Every dashboard, map panel, and ad-hoc query in OpenG2P reads a reporting view (`<prefix>_rpt_<entity>`), never the register directly. The reporting layer is split into three parts: views generated automatically by the platform at install time from the registry's schema, a short `reporting.yaml` declaration for things the generator cannot infer (column meanings, tree structure, materialization), and hand-written bespoke SQL. The generator runs after the registry's own SQL, produces one view per entity, and withholds personal data by default; this means a registry that declares nothing still gets a complete, PII-safe reporting layer. Views are a function of schema and declaration only — never of row data — because a production registry is installed empty. An independent post-install pass re-reads each view and fails the install if any withheld column reached it, making the PII boundary structural rather than conventional.

## Key claims

- Reporting views are named `<prefix>_rpt_<entity>` — one per entity, one row per record.
- The generator runs during install, reads the registry schema, and emits a view for each entity; no declaration is required to get a PII-safe reporting layer.
- Views depend on schema, Master Data's country pack (`g2p_geo_levels`), and the registry's declaration — never on registered row data — because the registry is empty at install time.
- Geographic levels (e.g., `geo_1..geo_4`) come from `g2p_geo_levels` in the country pack; no level is hard-coded, and a view never carries a column for a level the country does not have.
- Each generated view carries: its own non-PII columns, its parent's id, geography inherited from the parent, workflow metadata (`created_at`, `created_by`, `record_status`, `last_approved_at`, `last_approved_by`, `record_status_reason`), and age derived from birth date (birth date is withheld, age is kept).
- Two additional views come free: `<prefix>_rpt_change_request` (approval throughput and backlog, with `approval_hours` computed) and `<prefix>_rpt_record_history` (every recorded change across all entities).
- The PII classifier drops names, phone numbers, emails, birth dates, foundational IDs, free-text blobs, and address lines; it is type-aware and won't withhold boolean statistics like `has_personal_phone`.
- After view creation, an independent pass re-reads each view and fails the install if a withheld column is reachable; the PII boundary is therefore structural, not trust-based.
- `reporting.yaml` (shipped in the registry's db-seed image) is entirely optional; recognized keys: `prefix`, `tree`, `custom`, `pii.allow`/`pii.deny`, `filter`, `inherit`, `derived`, `rollups`, `materialized`.
- `tree` can declare multiple parents for a single entity; without this, a child joined to only one parent silently drops rows belonging to the other parent.
- `derived` expressions are evaluated over the already-filtered (PII-stripped) view, so they cannot reach withheld columns — attempts fail at install, not silently.
- Views are plain (non-materialized) by default; declaring `materialized` also creates the unique index that `REFRESH CONCURRENTLY` requires.
- Materialized view refresh schedule is set per-registry in Helm values (`analytics.reportingViews.refreshSchedule`); refresh order is resolved from the catalog, not a declared list.
- The `--discover` flag on the generator prints a draft `tree:` block by counting how actual link foreign keys resolve; it is a drafting aid only — on an empty register it resolves nothing.
- The install-time declaration-vs-data check warns (never fails) when the declared parent disagrees with where links actually resolve, because a wrong parent join returns nothing, indistinguishable from an empty table.
- The rationale for generation over hand-written views: hand-written files cover entities somebody anticipated; generation makes coverage structural and verifiable, closing gaps that would otherwise go unreported (cited example: 132,824 livestock records unreportable by species in the Farmer Registry).

## Terminology introduced

- **Reporting view** — a wide, flat, PII-stripped SQL view consumed by dashboards and analytics, named `<prefix>_rpt_<entity>`.
- **Generated view** — a view emitted automatically by the platform generator at install time from the registry schema.
- **Declared layer** — the `reporting.yaml` file that supplies what the generator cannot infer: entity hierarchy (`tree`), materialization, PII corrections, derived columns, rollups, and row filters.
- **`reporting.yaml`** — the registry's optional declaration file, shipped in the db-seed image.
- **`tree`** — the `reporting.yaml` key that declares the parent–child entity hierarchy authoritatively; the generator uses it for join and geography inheritance, not inference from live data.
- **`pii.allow` / `pii.deny`** — overrides that correct the platform's PII classifier for a specific registry.
- **`derived`** — computed columns declared in `reporting.yaml`, evaluated over the already-PII-filtered view.
- **`rollups`** — figures summarised up from child entities, declared in `reporting.yaml`.
- **`materialized`** — declaration that a view should hold a snapshot with a concurrent-refresh-safe unique index.
- **`g2p_geo_levels`** — Master Data table in the country pack that defines the number and names of geographic levels.
- **`--discover`** — generator CLI flag that prints a draft `tree:` block by analysing how existing FK links resolve.
- **`<prefix>_rpt_change_request`** — auto-generated view covering approval throughput and backlog.
- **`<prefix>_rpt_record_history`** — auto-generated view covering every recorded change across all entities.
- **`refreshSchedule`** — Helm values key (`analytics.reportingViews.refreshSchedule`) that controls the materialized-view refresh CronJob interval.

## Cross-references

- Farmer Registry (`OpenG2P/farmer-registry`) — cited as a worked example with `reporting.yaml` at `docker/db-seed/reporting.yaml`.
- National Social Registry (`OpenG2P/national-social-registry`) — cited as a second worked example.
- Master Data / country pack — supplies `g2p_geo_levels` used by the view generator for geographic column structure.
- Platform registry (the 31-table, FK-free schema that reporting views sit on top of).
- Dashboards, Map drill-down, Setting up reporting — referenced as next topics in the same GitBook section.

## Notes for synthesis

- The claim that a production registry is installed empty is architecturally significant: it rules out any ingest-time inference from row data, and this design constraint should be captured in entity or concept pages for the reporting layer and the registry platform.
- The Farmer Registry livestock example (132,824 records with no species breakdown) is a concrete illustration of why generated coverage beats hand-written coverage; worth surfacing in a concept or comparison page on reporting design.
- The structural PII boundary (post-install verification pass that fails the install) is stronger than typical access-control conventions and is worth highlighting in any security or privacy concept page.
- `subject_entity` column (added when `tree` declares multiple parents) is a non-obvious column that analytics consumers need to know about; worth noting in any entity page for registries with complex hierarchies.
- The warning-not-fail policy on declaration-vs-data mismatch (empty register has nothing to say) may surprise operators who expect hard validation; worth capturing in a pitfalls or operations note.
