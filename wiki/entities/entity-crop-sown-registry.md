---
title: Crop Sown Registry
type: entity
slug: entity-crop-sown-registry
commit_sha: f7059e5512125b09922bb69085e14b6fe6a8f741
sources:
  - raw/repos/crop-sown-registry/README.md
  - raw/repos/crop-sown-registry/helm/openg2p-crop-sown-registry/Chart.yaml
  - raw/repos/crop-sown-registry/helm/openg2p-crop-sown-registry/app-readme.md
  - raw/repos/crop-sown-registry/helm/openg2p-crop-sown-registry/values.yaml
  - >-
    raw/repos/crop-sown-registry/helm/openg2p-crop-sown-registry/questions.own.yaml
  - >-
    raw/repos/crop-sown-registry/helm/openg2p-crop-sown-registry/templates/dashboard-bundle-configmap.yaml
related: []
tags:
  - registry
  - agriculture
  - crop
  - activity-register
  - openg2p
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/README.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/helm/openg2p-crop-sown-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/helm/openg2p-crop-sown-registry/app-readme.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/helm/openg2p-crop-sown-registry/values.yaml
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/helm/openg2p-crop-sown-registry/questions.own.yaml
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/helm/openg2p-crop-sown-registry/templates/dashboard-bundle-configmap.yaml
input_hash: aeccc658e6a381f1f16bd6c96cc5fdf4ecbdcb10e897f29d1ddfa91224185ffc
---
## Purpose

The Crop Sown Registry is an agricultural activity register built as a variant of the OpenG2P registry platform. It tracks crop seasons plot by plot and season by season, capturing what each farmer planned, prepared, sowed, observed, and harvested. It is not a beneficiary registry but an activity registry: the registrants are Clusters (farmer groups with a shared geographic plot allocation), and the records are timestamped activity events across the crop-season lifecycle. It serves field-level development agents with current-state summaries and work lists, and exposes analytics via Superset dashboards. Activities arrive via three channels: the staff portal, signed DCI-style partner API calls, and ODK Central form submissions.

## Public surface

The Crop Sown Registry inherits the full openg2p-registry API surface — staff API, partner API, and registry connector — via the helm subchart. It contributes no additional API routes of its own. The inherited surface includes:
- A **staff API** used by development agents via the staff portal UI for activity entry and cluster management.
- A **partner API** accepting DCI-style signed ingest calls; consent subject-ID type mapping is configured as `UIN → FAYDA_FAN` (an Ethiopia-specific default indicating MOSIP/Fayda identity integration).
- A **registry connector** (ingestion gateway) enabled by default, bridging ODK Central form submissions, webhooks, and event buses into the partner API's `ingest_data` endpoint.

No OpenAPI spec is present in the extracted structural files. The inherited API shape is defined in the openg2p-registry subchart.

## Data model

The registry owns two logical record types:

- **Cluster** — a named group of farmers and their allocated plots, organised within a geographic hierarchy. The Cluster register mints functional IDs with the `CL-` prefix (10-digit pool). Clusters require approval via AWE before they are active; approval policies and approver assignments live in AWE metadata, not in this registry's database. Sample clusters are loaded by `db-seed` when `loadSampleData` is enabled.

- **Crop season activity** — a timestamped activity event (plan, preparation, sowing, observation, or harvest) for one plot in one crop season. The activity register does not mint independent registrant IDs; it hangs off Cluster records. Activities reference crop codes, seed types, fertiliser types, pest/disease codes, and season codes — all resolved live from Master Data, not stored locally.

Code lists (crop varieties, seasons, seed and fertiliser catalogues, pest classifications) are intentionally not seeded into this registry's database; they are fetched at runtime from Master Data's API. This creates a hard runtime dependency on the Master Data service and on the agriculture domain data being loaded there (`geoSeed.domains: [agriculture]`).

For the full schema, see the openg2p-registry migration files (not extracted here).

## Rationale

The chart is a **thin overlay**: it owns no Helm templates and contributes only a values file over `openg2p-registry`. This design means the Crop Sown Registry stays in lockstep with platform-level changes (services, gateway configuration, IAM wiring, db-seed machinery) without forking. The trade-off is that any structural change requires a compatible version of the platform subchart.

Code lists are read live from Master Data rather than seeded locally to avoid data divergence across deployments. The consequence — noted explicitly in the values comments — is that every activity validation rejects records with unknown crop codes if the agriculture domain has not been loaded into Master Data.

IAM registration is configured as a regular Kubernetes Job rather than a Helm hook (`runAsHook: false`) to avoid a Rancher compatibility issue where post-install hooks can fail an entire release. This matches the pattern used by the Farmer Registry and commons deployments.

Superset dashboards are packaged as a binary ConfigMap (a ZIP delivered via `helm.sh/hook`), imported by the platform's dashboard Job at install/upgrade time. Each release gets its own named connection and titled dashboards, allowing multiple installs to coexist in one Superset instance.

## State and lifecycle

The crop season follows a five-stage activity lifecycle, each stage a discrete write to the activity register:

**Plan → Prepare → Sow → Observe → Harvest**

Each stage is an append; the current state is derived as the latest activity event per plot per season. No single state column drives this — the lifecycle is reconstructed from the event sequence.

The Cluster register has a separate approval lifecycle driven by AWE:

**Draft → Pending approval → Approved** (and potentially rejected or revision-requested, per AWE policy configuration)

Approval policies and designated approvers are sample data (`awe_meta_data/`), loaded only with `loadSampleData`. In production they are configured via AWE's admin portal. The registry's AWE callback secret is written to the shared AWE database by `db-seed` at install time.

Sample data has a declared dependency ordering: sample Cluster records must exist before sample crop season activities can be recorded (the Celery sample task waits for them). The two toggles — `dbSeed.loadSampleData` and `REGISTRY_CELERY_WORKERS_ACTIVITY_LOAD_SAMPLE_DATA` — must both be on, in that logical order, for a complete demo dataset.

## Dependencies

**Internal (OpenG2P stack):**
- **openg2p-registry** (subchart, version 1.3.3-rc.932 at this commit) — provides all services, templates, gateway, IAM wiring, and db-seed infrastructure
- **Master Data** — read via API for all code lists (crop, season, seed, fertiliser, pest) and geographic hierarchy; the agriculture domain must be pre-loaded
- **AWE (Approvals and Workflow Engine)** — shared instance in `commons-services`; receives Cluster change-request and intake-form callbacks
- **Registry Connector** — platform-managed ingestion bridge to ODK Central; enabled by default

**External:**
- **PostgreSQL** (`commons-postgresql`) — primary store; database named after the Helm release
- **S3-compatible object store** (Garage at `commons-s3`) — for documents; signed URLs returned to portals
- **Keycloak / IAM** — per-release client registration
- **ODK Central** — optional; form mappings and credentials configured in the registry database, pulled by the Celery worker
- **Superset** — optional analytics; dashboard import skipped gracefully if Superset is absent

## Cross-layer flows

- Activity ingestion from ODK Central via Registry Connector into the partner API — no flow page exists yet
- Cluster change-request approval via AWE — no flow page exists yet
- DCI-style partner ingest (signed, with consent resolution via Consent Manager using FAYDA_FAN subject ID) — no flow page exists yet

## Deployment shape

Five crop-sown-specific container images, each built `FROM` the matching openg2p-registry base image:
- `openg2p-crop-sown-registry-staff-ui` — staff portal UI with crop-sown overrides
- `openg2p-crop-sown-registry-staff-api` — staff API
- `openg2p-crop-sown-registry-partner-api` — DCI-style partner API
- `openg2p-crop-sown-registry-celery` — shared image for both Celery Worker and Celery Beat
- `openg2p-crop-sown-registry-db-seed` — database seed job

The Superset dashboard bundle ([`files/csr-dashboards.zip`](https://github.com/OpenG2P/crop-sown-registry/blob/develop/helm/openg2p-crop-sown-registry/files/csr-dashboards.zip), built by `scripts/build_dashboards.py`) ships as a binary ConfigMap applied as a Helm post-install/post-upgrade hook (weight 49, before the import Job at weight 50). The ConfigMap is deleted on success, preserved on failure for inspection.

The chart exposes one additional Helm UI question beyond the inherited ones: a toggle for loading sample crop seasons (`REGISTRY_CELERY_WORKERS_ACTIVITY_LOAD_SAMPLE_DATA`), shown only when the platform's "Load Sample Data" toggle is also on.

Cluster functional-ID pool (`cluster`, `CL-` prefix, 10-digit length) is provisioned via `idgenerator`. The subchart's default pools (individual, household, farmer) are also provisioned but unused — Helm map merging does not support removing subchart defaults.

## Where to read deeper

- [`raw/repos/crop-sown-registry/helm/openg2p-crop-sown-registry/values.yaml`](https://github.com/OpenG2P/crop-sown-registry/blob/develop/helm/openg2p-crop-sown-registry/values.yaml) — primary configuration surface; comments document every design decision visible in the structural files
- [`raw/repos/crop-sown-registry/helm/openg2p-crop-sown-registry/Chart.yaml`](https://github.com/OpenG2P/crop-sown-registry/blob/develop/helm/openg2p-crop-sown-registry/Chart.yaml) — subchart dependency and version pinning
- [`raw/repos/crop-sown-registry/helm/openg2p-crop-sown-registry/questions.own.yaml`](https://github.com/OpenG2P/crop-sown-registry/blob/develop/helm/openg2p-crop-sown-registry/questions.own.yaml) — the one Helm UI question this chart adds beyond the inherited set
- [`raw/repos/crop-sown-registry/helm/openg2p-crop-sown-registry/templates/dashboard-bundle-configmap.yaml`](https://github.com/OpenG2P/crop-sown-registry/blob/develop/helm/openg2p-crop-sown-registry/templates/dashboard-bundle-configmap.yaml) — dashboard delivery mechanism
- openg2p-registry subchart (not in this repo) — all templates, service definitions, gateway configuration, and migration files
