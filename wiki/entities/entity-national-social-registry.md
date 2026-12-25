---
title: National Social Registry (NSR)
type: entity
slug: entity-national-social-registry
commit_sha: 66e1bd9295a71edbc70bf8c778f9ea96e96da4af
sources:
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/app-readme.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/questions.own.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/analytics-jobs.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/reporting-views-refresh.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/maps-content-configmap.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/dashboard-bundle-configmap.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/superset-service-account-secret.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/files/maps/sources/level1_summary.sql
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/files/maps/sources/level2_summary.sql
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/files/maps/sources/level3_summary.sql
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/files/maps/sources/level2_quintiles.sql
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/files/maps/pages/index.md
related: []
tags:
  - registry
  - social-registry
  - nsr
  - analytics
  - helm
  - reporting
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/66e1bd9295a71edbc70bf8c778f9ea96e96da4af/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/66e1bd9295a71edbc70bf8c778f9ea96e96da4af/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/66e1bd9295a71edbc70bf8c778f9ea96e96da4af/helm/openg2p-nsr/app-readme.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/66e1bd9295a71edbc70bf8c778f9ea96e96da4af/helm/openg2p-nsr/values.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/66e1bd9295a71edbc70bf8c778f9ea96e96da4af/helm/openg2p-nsr/questions.own.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/66e1bd9295a71edbc70bf8c778f9ea96e96da4af/helm/openg2p-nsr/templates/analytics-jobs.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/66e1bd9295a71edbc70bf8c778f9ea96e96da4af/helm/openg2p-nsr/templates/reporting-views-refresh.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/66e1bd9295a71edbc70bf8c778f9ea96e96da4af/helm/openg2p-nsr/templates/maps-content-configmap.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/66e1bd9295a71edbc70bf8c778f9ea96e96da4af/helm/openg2p-nsr/templates/dashboard-bundle-configmap.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/66e1bd9295a71edbc70bf8c778f9ea96e96da4af/helm/openg2p-nsr/templates/superset-service-account-secret.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/66e1bd9295a71edbc70bf8c778f9ea96e96da4af/helm/openg2p-nsr/files/maps/sources/level1_summary.sql
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/66e1bd9295a71edbc70bf8c778f9ea96e96da4af/helm/openg2p-nsr/files/maps/sources/level2_summary.sql
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/66e1bd9295a71edbc70bf8c778f9ea96e96da4af/helm/openg2p-nsr/files/maps/sources/level3_summary.sql
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/66e1bd9295a71edbc70bf8c778f9ea96e96da4af/helm/openg2p-nsr/files/maps/sources/level2_quintiles.sql
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/66e1bd9295a71edbc70bf8c778f9ea96e96da4af/helm/openg2p-nsr/files/maps/pages/index.md
input_hash: e3928b98dd576dbeb327909929b412dc8e428880cf2bfdb69c60d9de19aa6326
---
## Purpose

The National Social Registry (NSR) is a production-ready, country-deployable Social Registry built as a thin domain extension of the OpenG2P registry platform. It follows an **inverted build model**: the `registry-platform` repo publishes the runnable base images and the `openg2p-registry` Helm chart; this repo adds only the NSR domain on top — Individual and Household registers, their sub-registers, seed metadata, DCI templates, and an analytics layer specific to NSR's schema. The NSR sits at the top of the OpenG2P stack as the deployable product that government operators install; the platform below it is infrastructure that it consumes but does not own.

## Public surface

NSR exposes no API endpoints of its own. The staff portal API and partner API are entirely inherited from the `openg2p-registry` platform subchart, loaded via the `REGISTRY_EXTENSION_MODULE` environment variable (Option C extension pattern). The only public-facing configuration surface NSR owns is an analytics configuration set — two Helm `questions.own.yaml` questions: whether to build reporting views and on what refresh schedule.

For the platform API surface (staff portal, partner ingest, DCI sync-search), read the `openg2p-registry` subchart's OpenAPI spec. For NSR's analytics configuration surface, see [`helm/openg2p-nsr/questions.own.yaml`](https://github.com/OpenG2P/national-social-registry/blob/develop/helm/openg2p-nsr/questions.own.yaml).

## Data model

NSR owns two layers of data:

**Register layer** (in `nsr-extension/`, schema inherited by the platform's ORM):
- **Individual register** — persons enrolled or tracked; extends the platform's generic registrant model with NSR-specific fields.
- **Household register** — household units; each household contains one or more individuals. The register is the primary unit for targeting and enrollment decisions.
- **Sub-registers** — specialised views or sub-sets within Individual and Household registers, for segmentation. Structure is in the extension package; see `nsr-extension/`.

**Reporting layer** (materialized views owned by this repo):
- `nsr_rpt_household` — household-level snapshot: poverty score, poverty quintile (1 = poorest), enrollment status, female-headed flag, water access, geographic hierarchy (geo_2 through geo_4), payment-readiness indicator (share of members with no foundational ID). The quintile is `ntile(5)` ordered descending so Q1 is always the poorest.
- `nsr_rpt_individual` — individual-level snapshot: age, sex, foundational ID presence, household FK. The `with_id` count per household is the payment-readiness denominator in the household view.

Geography is stored positionally (geo_2/geo_2_id through geo_4/geo_4_id) rather than by level name, so the same schema serves any country's administrative hierarchy. The actual geographic values come from the Master Data Service at seed time, not from this repo. See `helm/openg2p-nsr/files/maps/sources/` for the reporting SQL and `nsr-extension/` for the ORM schema.

## Rationale

**Inverted build model (thin extension over platform).** NSR owns no service templates, no Keycloak wiring, no sanity harness, and no ingress config — all of that lives once in `openg2p-registry`. NSR adds only domain semantics. This means a platform improvement (IAM upgrade, new DCI endpoint, sanity suite fix) flows to NSR by bumping one version pin, not by porting changes across two codebases. The tradeoff is tight coupling: NSR images and the chart dependency pin must move in lockstep, enforced by `bump-rp-version.sh` and `test/test_rp_pin_lockstep.py`.

**Analytics layer owned by NSR, not the platform.** The reporting views and dashboards are specific to NSR's schema (`nsr_rpt_household`, `nsr_rpt_individual`); the platform has no concept of them. Placing them in the platform chart would leak NSR schema details upward and make every other registry carry NSR's analytics jobs. NSR's Helm chart adds the analytics templates on top of the inherited service templates.

**Maps content as ConfigMap, not container image.** The maps SQL and Evidence pages are registry-specific (~30 KB of text). The previous design baked them into an Insights container image, which meant NSR's analytics content required an Insights release to update — the dependency was pointing the wrong way. As a ConfigMap, NSR ships its own maps content and G2P Insights mounts it. Insights may be installed before or after NSR; an unread ConfigMap costs nothing.

**Geography named by depth, not level name.** SQL files are `level1/2/3_summary.sql`, not `region/zone/woreda_summary.sql`. Ethiopia has regions/zones/woredas; Kosovo has regions/districts/wards. Using depth indices makes the same NSR chart and reporting views work for any country pack without renaming.

**Counts, not suppression-sensitive rates, in map summaries.** The maps SQL comments explain the design decision: rates over small area units require suppression thresholds (meaningless below ~30 households), while counts are exact at any size and are what an administrator can act on ("28 poorest households, none enrolled" is a work order; "12.4% covered" is not).

**MDS via API, never database.** Analytics jobs read Master Data through its Keycloak client-credentials API, never the database. This preserves loose coupling between the registry and Master Data's internal schema.

## State and lifecycle

The reporting views are **materialized** — they hold a snapshot taken when the post-install Job created them, and PostgreSQL never updates them automatically. This is the critical operational state machine:

- **Install** → `nsr-reporting-views` Job (hook weight 45) runs `CREATE OR REPLACE` on `reporting_views.sql`, then optionally runs `generate_reporting_views.py` for mechanical per-entity views. Views are populated with data present at that moment.
- **Running** → Views are frozen. Households and individuals registered after install are invisible in all dashboards, maps, and the Ask tab until the next refresh.
- **Scheduled refresh** → `nsr-reporting-views-refresh` CronJob (default: `0 * * * *`, hourly) resolves view dependency order from `pg_depend` at runtime, then runs `REFRESH MATERIALIZED VIEW CONCURRENTLY` for each in dependency order. If CONCURRENTLY fails (view lacks a unique index), falls back to plain `REFRESH` with a warning and continues.
- **Upgrade** → `CREATE OR REPLACE` on the Job re-applies the DDL (a plain `REFRESH` would not pick up an edited view definition).

The hook weight chain for a fresh install is: MDS geo seed (5) → db-seed fixtures (10) → IAM register (19/20) → sanity suite (25) → bulk sample (40) → reporting views (45) → dashboard import (50). The sanity suite intentionally runs before the bulk sample so it asserts against the seeded fixture, not 50k generated records.

## Dependencies

**Internal (OpenG2P):**
- `openg2p-registry` — platform subchart, pinned by exact version in `Chart.yaml`; NSR images `FROM` the matching base image. Version is locked via `bump-rp-version.sh`.
- Master Data Service (MDS) — geography and code lists, accessed via API only (never database), using this registry's own Keycloak client credentials.
- AWE (Automated Workflow Engine) — approval workflow for change requests; referenced in the e2e sanity description.

**External:**
- PostgreSQL (commons-postgresql) — primary data store for register data and materialized views.
- Keycloak — IAM, realm `staff`, client-credentials grant for MDS access.
- Superset — dashboard hosting; NSR imports a bundled dashboard ZIP (`nsr-dashboards.zip`, ~46 KB) via the `nsr-reporting-views` hook chain.
- G2P Insights — maps surface; mounts NSR's `maps-content` ConfigMap for Evidence-based drill-down maps.
- Garage/MinIO (commons-garage) — object storage, via `s3*` globals.

## Cross-layer flows

- DCI sync-search and change-request → AWE approval flow — no flow page exists yet.
- Bulk sample seed → reporting views → dashboard import install chain — no flow page exists yet.

## Deployment shape

Single Helm release (`helm install nsr ./helm/openg2p-nsr`). The chart owns no service templates — those are entirely in the `openg2p-registry` subchart. NSR's chart adds:

- 4 hook Jobs and 1 CronJob (analytics chain)
- 2 ConfigMaps (dashboard bundle, maps content)
- 1 Secret (Superset service-account password, generated once, kept on delete)

The release runs 5 NSR-built images (staff-api, partner-api, celery, celery-beat, db-seed/sanity) all at the same lockstep tag, plus the platform's staff-ui and beneApi images unchanged from subchart defaults. One PostgreSQL database per release (`{{ .Release.Name }}` with `_` substituted for `-`).

See [`helm/openg2p-nsr/Chart.yaml`](https://github.com/OpenG2P/national-social-registry/blob/develop/helm/openg2p-nsr/Chart.yaml) for the subchart dependency and [`helm/openg2p-nsr/values.yaml`](https://github.com/OpenG2P/national-social-registry/blob/develop/helm/openg2p-nsr/values.yaml) for the full values overlay.

## Where to read deeper

- [`raw/repos/national-social-registry/README.md`](https://github.com/OpenG2P/national-social-registry/blob/develop/README.md) — repo layout, extension model, deploy steps, lockstep versioning mechanics
- [`raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml`](https://github.com/OpenG2P/national-social-registry/blob/develop/helm/openg2p-nsr/Chart.yaml) — subchart dependency pin, analytics template ownership rationale
- [`raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml`](https://github.com/OpenG2P/national-social-registry/blob/develop/helm/openg2p-nsr/values.yaml) — full values overlay: images, MDS wiring, ID generator pools, analytics config
- [`raw/repos/national-social-registry/helm/openg2p-nsr/templates/analytics-jobs.yaml`](https://github.com/OpenG2P/national-social-registry/blob/develop/helm/openg2p-nsr/templates/analytics-jobs.yaml) — hook weight chain, bulk sample generator, reporting view creation, dashboard import
- [`raw/repos/national-social-registry/helm/openg2p-nsr/templates/reporting-views-refresh.yaml`](https://github.com/OpenG2P/national-social-registry/blob/develop/helm/openg2p-nsr/templates/reporting-views-refresh.yaml) — materialized view refresh CronJob, dependency ordering via `pg_depend`, CONCURRENTLY/fallback logic
- `raw/repos/national-social-registry/helm/openg2p-nsr/files/maps/sources/` — reporting SQL for maps: poverty scoring, quintile composition, payment readiness, counts-not-rates design decision
- [`raw/repos/national-social-registry/helm/openg2p-nsr/files/maps/pages/index.md`](https://github.com/OpenG2P/national-social-registry/blob/develop/helm/openg2p-nsr/files/maps/pages/index.md) — Evidence drill-down map page and the depth-not-level-name convention
