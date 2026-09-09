---
title: 'Disability Registry: Dashboards and Maps'
type: source
slug: source-gitbook-products-registry-disability-registry-dashboards
sources:
  - gitbook/products/registry/disability-registry/dashboards.md
related: []
tags:
  - disability-registry
  - analytics
  - superset
  - dashboards
  - reporting-views
  - maps
  - g2p-insights
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: f8e5215471824aa7aab4e20eef030ab7d02a98870a4eaf96ffbbb2addb9f8914
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/disability-registry/dashboards
---
## Origin

GitBook page at `gitbook/products/registry/disability-registry/dashboards.md`, describing the seven Superset dashboards, reporting views, and G2P Insights map surface shipped with the Disability Registry.

## Summary

The Disability Registry ships a complete analytics layer consisting of fifteen reporting views (two hand-written, thirteen generated), seven Superset dashboards totalling 59 charts, and four SQL queries contributing to the G2P Insights map surface. Charts always read materialized views rather than the register tables directly, and those views are rebuilt hourly by a CronJob. Dashboards are bundled as a deterministic zip asset imported on every install or upgrade; UUIDs are derived via `uuid5` so re-imports update in place rather than duplicating. The map surface colours areas by unmet need (never population density) and drills down by clicking through three administrative levels. Superset is optional — an absent Superset causes the import to be skipped rather than failing the registry install.

## Key claims

- Fifteen reporting views underpin all charts; charts never query register tables directly.
- `dr_rpt_person` (one row per registrant) derives age bands, certificate-expired flags, reassessment-overdue flags, and an `unmet_need_and_unenrolled` coverage-gap indicator.
- `dr_rpt_support_need` (one row per support record) is a hand-written union across all five support sub-registers with a shared definition of `is_unmet`; the schema generator cannot produce a cross-entity union, making hand-authorship necessary.
- Thirteen views are generated mechanically from the schema, one per entity, with geography inherited from the parent and personal data withheld.
- Geography is positional: views unpack `geo_code_hierarchy_json` into `geo_1..geo_5` by ordinality so the same chart works across countries with different administrative level names.
- Reporting views are materialized; a CronJob controlled by `analytics.reportingViews.refreshSchedule` rebuilds them hourly. Between refreshes, newly registered people are invisible in reports with no error surfaced.
- Seven dashboards cover: Unmet Support Need (8 charts), Support Provision (7), Registry Profile (11), Programme Coverage (7), Inclusion & Independent Living (11), Care Network (7), Register Health (8).
- Every dashboard carries native filters for sex and area, reducing chart count by avoiding per-demographic duplication.
- Only Superset viz types present in both 4.0.1 and 6.x are used (`big_number_total`, `pie`, `echarts_timeseries_bar`, `table`); `dist_bar` is deliberately avoided because it was removed with the NVD3 plugin in 6.x.
- Dashboards are imported from `files/dr-dashboards.zip` mounted as a ConfigMap; `uuid5`-derived asset UUIDs make re-import idempotent.
- The bundle must be rebuilt via `build_bundle.py` (never hand-edited) whenever reporting views change; the builder reads real column lists from a live database.
- Superset URL defaults to `http://commons-services-superset:8088`; an absent Superset skips the import. Set `analytics.dashboards.superset.required=true` where dashboards are load-bearing.
- The G2P Insights map surface receives four queries: level-1, level-2, level-3 summaries, and a level-2 unmet-need breakdown by support domain including `top_unmet_type` (the single most-requested item per area).
- Map colouring uses unmet need, not population, because density maps show where people live rather than actionable gaps.
- The by-domain query exists because different support types (assistive technology, housing, human assistance) involve different budgets and ministries.
- Rates are suppressed at level 3; only counts are shown, because small denominators reduce a percentage to one person's record.

## Terminology introduced

- **Reporting views** — materialized Postgres views that flatten register tables into chart-ready rows; the analytics layer's read surface.
- **`dr_rpt_person`** — the per-registrant reporting view; carries derived age bands and compliance flags.
- **`dr_rpt_support_need`** — the per-support-record reporting view; a hand-written union across all five support sub-registers.
- **`unmet_need_and_unenrolled`** — a coverage-gap indicator derived in `dr_rpt_person` flagging registrants with an unmet need who are not enrolled in any programme.
- **`is_unmet`** — shared boolean definition applied uniformly across all support sub-registers in `dr_rpt_support_need`.
- **Positional geography** — the pattern of unpacking `geo_code_hierarchy_json` into `geo_1..geo_5` by ordinality rather than by named administrative level.
- **`analytics.reportingViews.refreshSchedule`** — Helm/config key controlling the CronJob schedule for materializing the reporting views.
- **`dr-dashboards.zip`** — the dashboard bundle asset shipped in the Helm chart and mounted as a ConfigMap.
- **`uuid5`-derived UUIDs** — deterministic asset identifiers that make dashboard imports idempotent across installs and upgrades.
- **`analytics.dashboards.superset.required`** — config flag that changes Superset absence from a skip to a failure during install.
- **`top_unmet_type`** — the single most-requested unmet support item per administrative area, surfaced in the level-2 map query.
- **G2P Insights map surface** — the mapping component that consumes the four SQL queries contributed by the Disability Registry.
- **Register Health dashboard** — one of the seven dashboards; tracks expired certificates, overdue reassessments, records awaiting assessment, and missing impairment detail.

## Cross-references

- Disability Registry (the module that ships these dashboards)
- G2P Insights (the map surface that consumes the four SQL queries)
- Apache Superset (the BI tool hosting the dashboards; versions 4.0.1 and 6.x are explicitly in scope)
- Helm chart for `openg2p-disability-registry` (where `files/dr-dashboards.zip` is mounted as a ConfigMap)
- Support sub-registers (five of them, unioned in `dr_rpt_support_need`)
- UNCRPD outcomes (the framework behind the Inclusion & Independent Living dashboard)

## Notes for synthesis

- The materialized-view refresh pattern (hourly CronJob, silent staleness between refreshes) is a deliberate design choice with a user-visible consequence: newly registered people are invisible in all reports until the next refresh, with no error raised. This should be surfaced in any entity page covering the Disability Registry's analytics layer and flagged as an operator gotcha.
- The `dist_bar` avoidance is a Superset version-compatibility constraint that has already caused at least one silent failure mode (saves fine, renders blank). Worth capturing in any comparison or entity page covering analytics tooling choices.
- The positional geography pattern (`geo_1..geo_5` by ordinality) is a registry-wide convention, not specific to analytics. If other registry modules (e.g., the Social Registry) use the same convention, a concept page on geography representation would be warranted.
- The map deliberately omits rates at level 3 to avoid exposing individual records. This is a privacy/data-suppression policy choice that synthesis should flag if a concept page on privacy in analytics is written.
- The `build_bundle.py` requirement to have a live database available at bundle-build time is an operational constraint that affects CI/CD pipelines rebuilding the chart after view changes.
