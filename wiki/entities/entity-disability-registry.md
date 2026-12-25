---
title: Disability Registry
type: entity
slug: entity-disability-registry
commit_sha: 1208a6fed5d2e69fed09636406b76c92339afec5
sources:
  - raw/repos/disability-registry/README.md
  - raw/repos/disability-registry/helm/openg2p-disability-registry/Chart.yaml
  - raw/repos/disability-registry/helm/openg2p-disability-registry/values.yaml
  - raw/repos/disability-registry/helm/openg2p-disability-registry/app-readme.md
  - >-
    raw/repos/disability-registry/helm/openg2p-disability-registry/templates/analytics-jobs.yaml
  - >-
    raw/repos/disability-registry/helm/openg2p-disability-registry/templates/reporting-views-refresh.yaml
  - >-
    raw/repos/disability-registry/helm/openg2p-disability-registry/templates/maps-content-configmap.yaml
  - >-
    raw/repos/disability-registry/helm/openg2p-disability-registry/files/maps/pages/index.md
  - >-
    raw/repos/disability-registry/helm/openg2p-disability-registry/files/maps/sources/level1_summary.sql
  - >-
    raw/repos/disability-registry/helm/openg2p-disability-registry/files/maps/sources/level2_unmet_by_domain.sql
  - >-
    raw/repos/disability-registry/helm/openg2p-disability-registry/questions.own.yaml
related:
  - entity-registry-platform
  - entity-master-data-service
  - entity-consent-management
  - entity-audit-manager
  - entity-awe
tags:
  - disability
  - spdci
  - dci
  - registry
  - analytics
  - unmet-need
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/README.md
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/values.yaml
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/app-readme.md
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/templates/analytics-jobs.yaml
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/templates/reporting-views-refresh.yaml
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/templates/maps-content-configmap.yaml
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/files/maps/pages/index.md
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/files/maps/sources/level1_summary.sql
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/files/maps/sources/level2_unmet_by_domain.sql
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/questions.own.yaml
input_hash: b90f6a15a575e2c9ff7e3c394da657ff5495ffab879ffbababf0eff1972b0da6
---
## Purpose

The Disability Registry is a country-agnostic, individual-subject registry of persons with disability, built as an extension layer on top of the OpenG2P Registry Platform and modelled on the SPDCI Disability Registry data objects (DO.DR.01 – DO.DR.10). It is a **single-register registry**: the subject is always the individual, never a household or group. Its singular operational question is **"Who needs support they are not getting, and where are they?"** — every architectural decision in the domain layer, from the `has_unmet_support_need` derived flag to the five support sub-registers to the geo-aware analytics surface, is shaped around answering that question actionably at each geographic level. Geography and code lists are injected entirely from the environment's Master Data Service; nothing in this repository names a country, administrative level, or national programme.

## Public surface

The registry inherits the full platform API (staff portal RPC surface, DCI search, subscribe, notify, status) unchanged. It contributes three disability-specific endpoints to the partner API (SPDCI API.DR.05 – 07), served from `partner_api/dr_controller.py` and attached to the platform's partner API at start-up — they reuse the platform's existing signature and consent checks without duplicating them:

- `POST /dci/registry/sync/get-disability-status` — live certificate-expiry evaluation. Unlike the template-rendered responses elsewhere, this endpoint computes `EXPIRED` from `certificate_expiry_date` at query time. This is a deliberate workaround for a known platform gap: the Jinja template renderer does not receive a current date, so stored status alone cannot reflect expiry (the CD.DR.14 "Expired" code appears in a search response only when the stored field is explicitly `EXPIRED`).
- `POST /dci/registry/sync/get-disability-details` — impairment and functional record block (DO.DR.04).
- `POST /dci/registry/sync/get-disability-support` — the five-domain support block (DO.DR.05 container grouping DO.DR.06–10).

DCI expression search (API.DR.01) is extended with a disability-specific allow-list of ~27 filterable fields covering functional status flags (`disability_status_level`, `has_unmet_support_need`, `support_needs_level`) and per-level geo codes (`geo_level_1..5_value_id`). The full allow-list lives in `values.yaml` under `registry.partnerApi.envVars.REGISTRY_PARTNER_API_DCI_EXPRESSION_ALLOWED_FIELDS`.

## Data model

Nine registers map to SPDCI DO.DR objects:

| Register | SPDCI object(s) | Role in the domain |
|---|---|---|
| `PersonWithDisability` | DO.DR.01 + 02 + 03 | Master record; carries all derived flags, functional-ID generation, geographic codes |
| `DisabilityDetail` | DO.DR.04 | Impairment records and assessment certificates |
| `HumanAssistance` | DO.DR.06 | Caregiver and personal support records |
| `AssistiveTechnology` | DO.DR.07 | Device and equipment records |
| `MedicalCare` | DO.DR.08 | Medical treatment and therapy records |
| `HousingSupport` | DO.DR.09 | Accommodation and accessibility adaptation records |
| `AnimalAssistance` | DO.DR.10 | Service and assistance animal records |
| `RelatedPerson` | DO.DR.02 `related_person` | Guardians, caregivers, emergency contacts — relationally recorded, not inferred from co-residence |
| `ProgramEnrolment` | DO.DR.03 `programs_enrolments` | Active programme memberships; gap with `has_unmet_support_need` drives the work list |

DO.DR.05 (`DisabilitySupport`) is a container in the standard, not a stored entity — it surfaces as the `disability_support` block in the outbound DCI record, grouping the five support sub-registers listed above.

The five support sub-registers share a single definition of "unmet": `support_status = REQUIRED` with no matching `RECEIVING` or `RECEIVED` record. That definition appears in exactly four places (models, section metadata, DCI templates, reporting views) and is maintained in lockstep deliberately — a mismatch is a known silent failure mode (see Deployment shape). `utils/support_summary.py` is the canonical implementation; `dr_rpt_support_need` is its reporting projection.

Reporting is served by two hand-written materialized views (`dr_rpt_person`, `dr_rpt_support_need`) plus generated per-entity views created by the platform's `generate_reporting_views.py`. These are snapshots: a person registered after the last refresh is invisible to dashboards and the maps surface until the CronJob runs. `dr_rpt_support_need` reads `dr_rpt_person`, so dependency-order refresh matters; the CronJob resolves that order from `pg_depend` rather than a hand-maintained list.

Point at: migration files inside `disability-extension` for column details; `helm/.../files/maps/sources/` for the reporting SQL; `register_domain/models/dci_crosswalk.py` for SPDCI code-list tables.

## Rationale

**Single register, individual subject.** The design explicitly rejects household grouping: the people who matter to a disability case (guardians, caregivers, emergency contacts) frequently do not co-reside with the subject. Related persons are recorded relationally via `RelatedPerson`, not inferred from shared address.

**Thin overlay, platform machinery.** The Helm chart owns no service templates — it declares the platform chart as a pinned dependency and supplies only variant identity, images, analytics jobs, and a values overlay. All service wiring, IAM/Keycloak, db-seed machinery, and sanity harness are inherited unchanged, minimising the surface area that can drift from the platform. The platform pin is hardcoded in `Chart.yaml` (not CI-rewritten) and enforced by `test/test_rp_pin_lockstep.py`, which fails the build if the chart version and Dockerfile `ARG RP_VERSION` ever diverge.

**Code lists as a single source of truth.** The SPDCI standard defines 15+ code lists (CD.DR.01 – CD.DR.15 plus CD.COM). These are maintained as one Python table per list in `dci_crosswalk.py` and copied into both Jinja templates by a generator script. A round-trip test (`test/test_dci_crosswalk.py`) renders every standard value through both templates and fails the build on any that do not round-trip, preventing inbound/outbound drift.

**Counts, not rates, on the maps surface.** The SQL files carry explicit rationale: map colours use absolute counts (`unmet_need`, `registrants`) because counts are exact regardless of unit population, sum up the geographic hierarchy cleanly, and are actionable ("84 people with unmet need, none enrolled" is a work order; "12.4% covered" is not). Rates appear only at level 2 where the denominator — this unit's registrant count — is shown adjacently, making the implied sample size visible.

**Dashboard bundle committed as a binary.** The 7-dashboard, 59-chart Superset ZIP is committed to the chart because CI packages it with no live database, making it impossible to build the bundle at package time. The mitigation is to always rebuild from the reporting views using `build_bundle.py` rather than hand-editing. Asset UUIDs are derived via `uuid5` over stable keys, so re-import updates dashboards in place rather than duplicating them.

**Maps content as ConfigMap, not image.** G2P Insights integration previously shipped the map queries and page as a container image built FROM the Insights Evidence builder, which created a reverse dependency: a registry pipeline failed if Insights had not published a matching image. The content (four SQL files and a markdown page, ~30 KB) now travels as a ConfigMap; Insights mounts it as an overlay. Insight may be installed before or after the registry, or not at all — an unread ConfigMap costs nothing.

## State and lifecycle

**Support status** (per sub-register row):
`REQUIRED` → `RECEIVING` → `RECEIVED`

The gap between `REQUIRED` and `RECEIVING`/`RECEIVED` is unmet need. The derived `has_unmet_support_need` flag on `PersonWithDisability` aggregates this across all five domains. `unmet_need_and_unenrolled` is a secondary derived flag: unmet need AND no active `ProgramEnrolment` row — the actionable work list.

**Certificate lifecycle**: `certificate_expiry_date` is stored on `DisabilityDetail`. The template-rendered partner API responses reflect `EXPIRED` only when the stored status field is explicitly `EXPIRED` (platform gap). The `get-disability-status` endpoint bypasses this by evaluating `certificate_expiry_date` at query time. `reassessment_overdue` is a separate derived flag surfaced in maps and dashboards as a register health indicator.

**Record status**: `ACTIVE` (the only status surfaced in reporting views; records with any other status are excluded from all analytics and maps).

## Dependencies

**Internal (OpenG2P stack):**
- Registry Platform (`openg2p-registry` chart, pinned at `0.0.0-develop.625`) — all service templates, IAM wiring, db-seed machinery, sanity harness; images built here extend the same base image at this exact pin
- Master Data Service — country pack providing the geographic hierarchy (depth and codes) and seeding SPDCI code lists; the reporting-view generator reads MDS's geo depth to determine how many `geo_level_N` materialized columns to create
- Consent / Partner Management — platform-inherited; all partner API calls pass through the platform's signature and consent check pipeline
- Audit Manager, AWE — platform-inherited infrastructure

**External:**
- PostgreSQL — registry DB; a separate MDS DB that may share the same instance but is accessed with a distinct user/secret
- Keycloak — IAM/OIDC, managed by the platform subchart
- MinIO / object storage — DCI Jinja templates; without loaded templates every partner API response is an empty `HTTP 200 {}` (no error surfaced)
- Superset — optional analytics sink; dashboard import skips gracefully when unreachable unless `analytics.dashboards.superset.required=true`

## Cross-layer flows

No dedicated flow pages exist for this entity yet. Flows worth creating:

- Partner DCI expression search with disability field filtering (request → platform auth/consent → allow-list validation → DCI envelope construction → Jinja template render → MinIO template fetch) — no flow page exists yet
- Unmet-need reporting cycle (register write → materialized view CronJob → `dr_rpt_person`/`dr_rpt_support_need` refresh → Superset dashboards / G2P Insights maps surface) — no flow page exists yet
- Disability-specific DCI endpoint vs. template-rendered path (live cert check at `get-disability-status` vs. stored-status path) — no flow page exists yet

## Deployment shape

Five Docker images are built from this repository (each `FROM` the matching `openg2p-registry` base image at the pinned platform version; CI rewrites image tags in lockstep):

- `openg2p-disability-registry-staff-api`
- `openg2p-disability-registry-partner-api`
- `openg2p-disability-registry-celery` (shared for worker and beat)
- `openg2p-disability-registry-db-seed` (also mounted by analytics hook Jobs)
- `openg2p-disability-registry-sanity-tests`

The Helm chart adds three Helm hook Jobs beyond what the platform subchart provides: reporting-views creation (hook weight 45), dashboard ZIP import (weight 50), and a CronJob for scheduled view refresh (default: `0 * * * *`, hourly). Maps content is published as a ConfigMap for G2P Insights to mount.

Default install is sandbox-mode: demo data on, sanity suite enabled. Production deployment requires at minimum flipping `loadSampleData: false`, `sanity.enabled: false`, `partnerSignatureValidationEnabled: true`, `consentEnforcementEnabled: true`. Never promote a sandbox namespace to production — demo records cannot be cleanly separated afterwards.

**Three documented silent failure modes** — nothing logs, nothing 500s:
1. **Four-way field name contract**: a column name must be consistent across `models/`, section metadata JSON, DCI Jinja templates, and reporting views. A mismatch produces blank fields. Guard: `test/test_metadata_consistency.py` turns each into a build failure.
2. **Consent scope naming an absent template key**: the partner receives `HTTP 200 {}`. Guard: sanity scope check in `values.yaml` under `registry.sanity.dataScopes`.
3. **Seed SQL on upgrade with `ON_ERROR_STOP=0`**: an `INSERT` without `ON CONFLICT` aborts its file silently on the second install. Guard: a build-time check in the sanity suite.

Point at `helm/openg2p-disability-registry/` for the chart; `docker/` for the five Dockerfiles and their build contexts.

## Where to read deeper

- [`raw/repos/disability-registry/README.md`](https://github.com/OpenG2P/disability-registry/blob/develop/README.md) — purpose, design decisions, three failure modes, working-on-it commands
- [`raw/repos/disability-registry/helm/openg2p-disability-registry/Chart.yaml`](https://github.com/OpenG2P/disability-registry/blob/develop/helm/openg2p-disability-registry/Chart.yaml) — platform pin version, alias, Rancher catalog annotations
- [`raw/repos/disability-registry/helm/openg2p-disability-registry/values.yaml`](https://github.com/OpenG2P/disability-registry/blob/develop/helm/openg2p-disability-registry/values.yaml) — full overlay: DCI expression allow-list, image references, ID pool config, analytics settings
- [`raw/repos/disability-registry/helm/openg2p-disability-registry/app-readme.md`](https://github.com/OpenG2P/disability-registry/blob/develop/helm/openg2p-disability-registry/app-readme.md) — production values set, analytics component descriptions, dashboard rebuild instructions
- [`raw/repos/disability-registry/helm/openg2p-disability-registry/templates/analytics-jobs.yaml`](https://github.com/OpenG2P/disability-registry/blob/develop/helm/openg2p-disability-registry/templates/analytics-jobs.yaml) — hook chain ordering, rationale for no bulk-sample job, geography sourcing from MDS
- [`raw/repos/disability-registry/helm/openg2p-disability-registry/templates/reporting-views-refresh.yaml`](https://github.com/OpenG2P/disability-registry/blob/develop/helm/openg2p-disability-registry/templates/reporting-views-refresh.yaml) — CronJob design, `pg_depend`-based dependency-order refresh algorithm, counts-vs-lock tradeoff
- `raw/repos/disability-registry/helm/openg2p-disability-registry/files/maps/sources/` — reporting SQL with inline rationale for counts-vs-rates design and domain-breakdown query
- `disability-extension/src/.../register_domain/models/dci_crosswalk.py` — SPDCI code-list tables (not in structural file set; located inside the Python extension package)
- `disability-extension/src/.../templates/` — inbound and outbound DCI Jinja templates
