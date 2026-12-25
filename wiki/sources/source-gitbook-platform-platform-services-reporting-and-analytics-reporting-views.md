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
  - registry
  - platform-services
  - pii
  - materialized-views
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: c81226136e558a2ef4f86c0edfccd303365472350f00c6b6a1221f19c1b35b76
source_urls:
  - https://docs.openg2p.org/platform/platform-services/reporting-and-analytics/reporting-views
---
## Origin

GitBook page at `gitbook/platform/platform-services/reporting-and-analytics/reporting-views.md`, part of the OpenG2P platform documentation for reporting and analytics.

## Summary

Reporting views are the sole read surface for all dashboards, map panels, and ad-hoc queries — no tool reads a registry table directly. The platform auto-generates one flat view per entity at install time, drawing from the registry schema and Master Data's country pack; the registry supplements this with a short `reporting.yaml` declaration for tree structure, PII overrides, derived columns, rollups, and materialisation settings. Personal data is withheld by default via a type-aware classifier, and an independent post-generation pass re-reads each view to fail the install if any withheld column leaked through. Generated views carry workflow audit columns (`record_status`, approval timestamps) and geography inherited from the parent entity; two bonus views cover change-request throughput and full record history. Materialised views are opt-in and refreshed on a configurable cron schedule.

## Key claims

- Views follow the naming convention `<prefix>_rpt_<entity>` (e.g., `fr_rpt_farmer`, `nsr_rpt_individual`), one row per record.
- The reporting layer has three tiers: platform-generated (one view per entity), registry-declared (`reporting.yaml`), and hand-written (`reporting_views.sql`).
- Generation was introduced to replace hand-written per-registry files because hand-written coverage was incomplete — entities nobody anticipated produced no view and no gap report.
- Views are computed from registry schema + Master Data country pack + declaration only; never from row data, so they are correct on an empty production registry at install.
- Geographic levels come from Master Data's geo levels API; a four-level country pack yields `geo_1..geo_4`, a six-level pack yields six columns — nothing is hard-coded.
- Parent-entity geography is inherited by child rows (e.g., livestock inherits the parcel's geography) to avoid a second join that could disagree with the parent.
- Workflow columns included: `created_at`, `created_by`, `record_status`, `last_approved_at`, `last_approved_by`, `record_status_reason`.
- Age is substituted for birth date: the identifier is dropped but the analytic value retained.
- Two free views are always generated: `<prefix>_rpt_change_request` (with `approval_hours` pre-computed) and `<prefix>_rpt_record_history` (all entity changes with `entity` column).
- PII classifier is type-aware: a boolean like `has_personal_phone` is kept; a raw phone number column is dropped.
- A second pass after view creation re-reads the views and fails the install if any withheld column is reachable — boundary enforcement is structural.
- `pii.allow` / `pii.deny` in `reporting.yaml` let the registry correct false-positives and false-negatives.
- `tree` in `reporting.yaml` is the authority for which entity hangs off which parent; `--discover` on a populated environment prints a draft `tree:` block to review (not an authoritative infer).
- `tree` supports multiple parents per child; omitting one parent silently drops its geography join.
- `derived` expressions are evaluated over the already-filtered (PII-withheld) view — referencing a withheld column fails the install rather than leaking data.
- Materialised views are plain views by default; declaring one materialised also creates the unique index required for `REFRESH ... CONCURRENTLY`.
- Refresh order is resolved from the Postgres catalog so dependent views are always refreshed after their dependencies.
- The refresh schedule is configured per-registry in Helm values (`analytics.reportingViews.refreshSchedule`); empty string disables the CronJob.
- Between refreshes, newly registered records do not appear in any report.

## Terminology introduced

- **Reporting view** — a generated or hand-written SQL view that is the sole read surface for analytics; never the register's raw tables.
- **`<prefix>_rpt_<entity>`** — naming convention for generated reporting views.
- **Generated tier** — views auto-emitted by the platform generator at install time, one per entity.
- **Declared tier** — the registry's `reporting.yaml` file; provides tree structure, PII corrections, derived columns, rollups, materialisation flags.
- **Hand-written tier** — `reporting_views.sql` for genuinely bespoke SQL the generator cannot express.
- **`reporting.yaml`** — the registry's declaration file, shipped in the db-seed image; all keys optional.
- **`tree`** — `reporting.yaml` key declaring parent–child entity relationships; the authoritative source, not inferred from data.
- **`pii.allow` / `pii.deny`** — `reporting.yaml` corrections to the platform-level PII classifier.
- **`derived`** — computed columns declared in `reporting.yaml`, evaluated over the already-PII-filtered view.
- **`rollups`** — `reporting.yaml` key for figures summarised up from a child entity.
- **`materialized`** — `reporting.yaml` key marking which views hold a snapshot and declaring their indexes.
- **`filter`** — `reporting.yaml` key for a row-level predicate controlling which records appear in a view.
- **`inherit`** — `reporting.yaml` key for parent attributes to carry down onto child rows.
- **`--discover`** — generator flag that, on a populated environment, prints a draft `tree:` block by counting how often child links resolve to each candidate parent.
- **`<prefix>_rpt_change_request`** — bonus view covering approval throughput and backlog, with `approval_hours` pre-computed.
- **`<prefix>_rpt_record_history`** — bonus view covering every recorded change across every entity, with an `entity` column for per-type breakdown.

## Cross-references

- Registry (generic) — the register whose schema drives view generation; examples cite Farmer Registry and National Social Registry.
- Master Data Service (MDS) — provides the country pack and geo levels API used to determine how many geography columns to emit.
- Platform installer / db-seed — runs the generator immediately after the registry's own SQL.
- Helm chart — holds `analytics.reportingViews.refreshSchedule` for configuring the refresh CronJob.
- Farmer Registry (`github.com/OpenG2P/farmer-registry`) — cited as a worked example for `reporting.yaml`.
- National Social Registry (`github.com/OpenG2P/national-social-registry`) — cited as a worked example for `reporting.yaml`.
- Dashboards, Map drill-down, Setting up reporting — sibling pages in the same reporting-and-analytics section.

## Notes for synthesis

- The PII withholding mechanism is two-layered (classifier + independent re-read pass); the distinction matters for entity pages covering the platform installer — it is not just an allow-list but a structural boundary verified post-generation.
- The `tree` multi-parent behaviour (a child may name more than one parent) is a non-obvious edge case that caused silent data loss (missing geography) in the Farmer Registry example; worth flagging in any entity page covering the Farmer Registry or the reporting layer.
- `derived` column evaluation over the already-filtered view is a security property, not just an implementation detail — it prevents declared expressions from accidentally re-exposing withheld data.
- The source does not name specific registry entities (column names, table counts beyond the "31 tables" aside) — synthesis should not infer schema details from this page.
- No contradiction with other known sources detected; this is the primary documentation for the reporting view architecture.

## Links in the source

- [Farmer Registry](https://github.com/OpenG2P/farmer-registry/blob/develop/docker/db-seed/reporting.yaml)
- [National Social Registry](https://github.com/OpenG2P/national-social-registry/blob/develop/docker/db-seed/reporting.yaml)
