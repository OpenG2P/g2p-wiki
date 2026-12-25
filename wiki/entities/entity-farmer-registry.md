---
title: Farmer Registry
type: entity
slug: entity-farmer-registry
commit_sha: e5cb02d149b674c073fe4181af9c7ef0a3efcbaa
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/docs/seeding-vs-configuration-analysis.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/analytics-jobs.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/reporting-views-refresh.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/maps-content-configmap.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/dashboard-bundle-configmap.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/vc-card-templates-configmap.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/files/maps/sources/level1_summary.sql
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/files/maps/sources/level2_summary.sql
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/files/maps/sources/level3_summary.sql
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/files/maps/sources/level2_commodities.sql
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/files/maps/pages/index.md
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/files/pdf-templates/farmer-card.svg
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/questions.own.yaml
related: []
tags:
  - registry
  - farmer
  - agriculture
  - openg2p
  - helm
  - analytics
  - evidence
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/docs/seeding-vs-configuration-analysis.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/values.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/templates/analytics-jobs.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/templates/reporting-views-refresh.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/templates/maps-content-configmap.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/templates/dashboard-bundle-configmap.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/templates/vc-card-templates-configmap.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/files/maps/sources/level1_summary.sql
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/files/maps/sources/level2_summary.sql
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/files/maps/sources/level3_summary.sql
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/files/maps/sources/level2_commodities.sql
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/files/maps/pages/index.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/files/pdf-templates/farmer-card.svg
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/questions.own.yaml
input_hash: aec84652aa0392ea6be213fc41e53752ebc3d3d57a9337a45709f1bf24bdddae
---
## Purpose

The Farmer Registry is a production-ready, installable registry for agricultural populations, built as a thin domain extension on top of the OpenG2P registry platform (`openg2p-registry`). It follows an inverted build model: the platform publishes versioned base images and the shared `openg2p-registry` Helm chart; this repository contributes only the farmer domain on top — a Python extension package (`farmer-extension`) carrying farmer-specific models, schemas, services, seed metadata, AWE policy, and DCI templates, plus thin Docker images and a wrapper Helm chart that owns the analytics layer. The farmer images and the platform chart version are pinned together in lockstep, so the two can never silently diverge.

## Public surface

The Farmer Registry inherits its full API surface from the `openg2p-registry` platform (staff API, partner API, beneficiary API, agent portal API). This repo adds no new API routes or controllers — the domain model and seed metadata are injected via the `REGISTRY_EXTENSION_MODULE` environment variable (Option C), which causes the platform to load the farmer extension at startup.

The only farmer-owned endpoints are those the platform's agent portal API exposes after the farmer extension registers its VC view (`farmer_vc_view`) and functional ID pool. The credential card the agent portal renders is controlled by an SVG template shipped by this chart ([`files/pdf-templates/farmer-card.svg`](https://github.com/OpenG2P/farmer-registry/blob/develop/helm/openg2p-farmer-registry/files/pdf-templates/farmer-card.svg)), not by code.

Where to read the full API surface: the platform repository (`registry-platform`) holds the OpenAPI spec and controller stubs; this repo holds no spec file of its own.

## Data model

The farmer domain data lives in the platform's PostgreSQL database under the farmer register's schema. The domain introduces:

- **Farmer record** — the core individual or household entry in the farmer register, owned by the platform's registry machinery. The farmer extension adds domain fields (land, agricultural practice, cooperative membership, main crops) via its schema definitions.
- **Land parcels** — a subordinate entity tracking individual parcels per farmer, including area (ha) and title status. The relationship to the farmer record is 1-to-many; `has_land` and `has_any_title` are derived boolean flags on the farmer record.
- **Main crops** — a many-to-many join between farmers and crop commodity codes (Master Data `CROP_COMMODITY`). Declaration is at registration time; what is sown each season belongs to a separate Crop Sown Registry, not this one.
- **Geography** — unpacked positionally into `geo_N`/`geo_N_id` columns (N = 2, 3, 4 at reporting level). Positional naming is deliberate: it makes the views country-pack-agnostic. The actual level names (region, zone, woreda) are labels, not column names.
- **Reporting views** — four materialized views (`fr_rpt_farmer`, `fr_rpt_land`, `fr_rpt_farmer_main_crop`, and a generated set of entity-node views) that back the dashboards, maps, and Ask tab. These are owned by this chart, not the platform.

Attribute code lists (crop types, source-of-income, etc.) are **not** copied into the farmer registry's tables. They are read live from Master Data Service at runtime — the registry has no attribute tables of its own (this is the state as of 2026-10-03; see [`docs/seeding-vs-configuration-analysis.md`](https://github.com/OpenG2P/farmer-registry/blob/develop/docs/seeding-vs-configuration-analysis.md) for the history of the transition).

Point at the farmer-extension schema files in `farmer-extension/` for column-level detail.

## Rationale

**Why this split (thin extension, not a fork)?** The platform (`openg2p-registry`) delivers all services, IAM wiring, db-seed machinery, sanity tests, and Helm templates. A fork would have to track every platform update. The extension model means the farmer registry gets platform improvements for free and contributes back only domain meaning.

**Why lockstep versioning of images and chart?** The farmer images are built `FROM openg2p/openg2p-registry-*`; the wrapper chart pins the same platform chart version as a dependency. If these drifted, a farmer pod would run code from one platform release mounted against infrastructure provisioned by another. The lock is enforced by a CI test (`test/test_rp_pin_lockstep.py`) that fails the build if they diverge — deliberate drift is possible, silent drift is not.

**Why maps content ships as a ConfigMap instead of an image?** Maps SQL queries read `fr_rpt_farmer` and farmer-specific measures that no other registry owns. An earlier design shipped them inside a container image built `FROM` the G2P Insights (Evidence) builder, which created a dependency inversion: a registry's pipeline would fail because an analytics release had not yet published a matching image. Making the content a ConfigMap that Insights mounts breaks the coupling — this chart does not need to know that Insights exists; Insights reads the ConfigMap when it does an install.

**Why materialized views, not live queries?** The dashboards and maps are read-heavy aggregations over the entire farmer population. Materializing avoids full-table scans on every dashboard load, at the cost of staleness between refresh cycles. The refresh CronJob runs `CONCURRENTLY` to avoid blocking active readers, and resolves the dependency order at runtime from `pg_depend` rather than a hand-maintained list — preventing the silent half-update that occurs when a child view is refreshed before the parent it reads.

**Why are "db-seed" steps mostly configuration?** The analysis in [`docs/seeding-vs-configuration-analysis.md`](https://github.com/OpenG2P/farmer-registry/blob/develop/docs/seeding-vs-configuration-analysis.md) documents that what is called "seeding" is predominantly required configuration (register schema SQL, AWE policy, reporting views, Superset dashboards) that must run on every install including production. Only `load_sample_data.py` and profile images are genuinely optional demo data. The naming is baked into image names and Job names across four repos, so correction is deferred to a deliberate breaking-change release; the doc page can be corrected cheaply.

## State and lifecycle

Farmer record lifecycle states are inherited from the platform's registration and change-request machinery. The platform carries a standard approval workflow gated by AWE (Approval Workflow Engine): records pass through states such as `DRAFT → PENDING → APPROVED / REJECTED`. The farmer-specific AWE policy (approval stages, callback secret) is seeded by `awe_meta_data/*.sql` as part of the db-seed configuration step.

The dashboard bundle includes a "Record status" chart, confirming that multiple lifecycle states coexist in production data. The specific state names are defined in the platform's models; the farmer extension inherits them without modification.

## Dependencies

**Internal (OpenG2P):**
- `registry-platform` (`openg2p-registry`) — provides all services, base images, IAM/Keycloak wiring, db-seed machinery, and the shared Helm chart. The pinned version is in [`helm/openg2p-farmer-registry/Chart.yaml`](https://github.com/OpenG2P/farmer-registry/blob/develop/helm/openg2p-farmer-registry/Chart.yaml) under `dependencies`.
- Master Data Service (MDS) — source of geography hierarchy (read via API at runtime), attribute code lists (read live by dropdowns), and the agriculture domain (crop commodity codes loaded via `geoSeed.domains: [agriculture]` on the MDS chart, not this one).
- AWE (Approval Workflow Engine) — farmer-specific policy seeded into AWE's database at install time.
- Consent / Partner Management — the partner API uses `consentSubjectIdTypes` to resolve consent when a DCI search carries no explicit token.
- G2P Insights (Evidence-based) — mounts this chart's maps ConfigMap and renders the geo coverage maps.
- Superset — imports the `fr-dashboards.zip` bundle delivered by this chart's dashboard-bundle ConfigMap.

**External:**
- PostgreSQL (commons cluster) — registry database; also the backing store for the materialized reporting views.
- MinIO / S3 (commons Garage) — profile photos (sample data), document storage.
- Keycloak — IAM, client-credentials tokens for Master Data API calls by analytics jobs.

## Cross-layer flows

No dedicated flow pages exist for farmer-registry-specific paths yet.

- Partner ingest into the farmer register — no flow page exists yet.
- DCI sync-search with consent resolution — no flow page exists yet.
- Farmer credential issuance via agent portal (SVG → PDF card) — no flow page exists yet.

## Deployment shape

The wrapper Helm chart (`helm/openg2p-farmer-registry`) deploys five farmer-specific images alongside all platform services:

| Image | Role |
|---|---|
| `openg2p-farmer-registry-staff-api` | Staff-facing API (platform base + farmer extension) |
| `openg2p-farmer-registry-partner-api` | Partner/DCI ingest API |
| `openg2p-farmer-registry-celery` | Async worker and beat scheduler |
| `openg2p-farmer-registry-db-seed` | Configuration and optional sample data loader |
| `openg2p-farmer-registry-staff-ui` | Staff portal UI |

All service templates (Deployment, Service, Ingress, Keycloak wiring) come from the `openg2p-registry` subchart. The wrapper chart owns only four Kubernetes resource templates: the reporting-views Job (`analytics-jobs.yaml`), the materialized-view refresh CronJob (`reporting-views-refresh.yaml`), the Superset dashboard bundle ConfigMap (`dashboard-bundle-configmap.yaml`), the maps content ConfigMap (`maps-content-configmap.yaml`), and the VC card templates ConfigMap (`vc-card-templates-configmap.yaml`).

Install is a single Helm install that pulls the platform chart as a dependency:

```bash
helm repo add openg2p https://openg2p.github.io/openg2p-helm
helm dependency build ./helm/openg2p-farmer-registry
helm install farmer-registry ./helm/openg2p-farmer-registry \
  --set global.registryHostname=farmer-registry.example.org
```

The `questions.yaml` file for the Rancher catalog form is **generated at package time** from the platform's inherited questions plus the farmer-specific questions in `questions.own.yaml`; it is never committed to the repo. See [`helm/openg2p-farmer-registry/.gitignore`](https://github.com/OpenG2P/farmer-registry/blob/develop/helm/openg2p-farmer-registry/.gitignore).

## Where to read deeper

- [`raw/repos/farmer-registry/README.md`](https://github.com/OpenG2P/farmer-registry/blob/develop/README.md) — inverted build model, lockstep versioning, and deploy instructions.
- [`raw/repos/farmer-registry/docs/seeding-vs-configuration-analysis.md`](https://github.com/OpenG2P/farmer-registry/blob/develop/docs/seeding-vs-configuration-analysis.md) — detailed classification of db-seed steps; explains what is configuration vs. genuine sample data, and the history of the attributes-direct-read transition.
- [`raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml`](https://github.com/OpenG2P/farmer-registry/blob/develop/helm/openg2p-farmer-registry/Chart.yaml) — pinned platform dependency version; analytics template inventory.
- [`raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml`](https://github.com/OpenG2P/farmer-registry/blob/develop/helm/openg2p-farmer-registry/values.yaml) — full values overlay; global wiring for MDS, Keycloak, S3, and PostgreSQL.
- [`raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/reporting-views-refresh.yaml`](https://github.com/OpenG2P/farmer-registry/blob/develop/helm/openg2p-farmer-registry/templates/reporting-views-refresh.yaml) — the materialized-view refresh CronJob with its dependency-ordering logic.
- `raw/repos/farmer-registry/helm/openg2p-farmer-registry/files/maps/sources/` — four SQL files defining the geo-aggregation views backing the Evidence maps surface.
- [`raw/repos/farmer-registry/helm/openg2p-farmer-registry/files/maps/pages/index.md`](https://github.com/OpenG2P/farmer-registry/blob/develop/helm/openg2p-farmer-registry/files/maps/pages/index.md) — the Evidence map page template, showing the drill-down UI structure.
- [`raw/repos/farmer-registry/helm/openg2p-farmer-registry/files/pdf-templates/farmer-card.svg`](https://github.com/OpenG2P/farmer-registry/blob/develop/helm/openg2p-farmer-registry/files/pdf-templates/farmer-card.svg) — the printed farmer credential card design; placeholder variables are listed in comments.
- [`raw/repos/farmer-registry/helm/openg2p-farmer-registry/questions.own.yaml`](https://github.com/OpenG2P/farmer-registry/blob/develop/helm/openg2p-farmer-registry/questions.own.yaml) — the Rancher form questions this chart owns (analytics toggles only; VC questions come from the platform).
