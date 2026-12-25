---
title: Livestock Registry
type: entity
slug: entity-live-stock-registry
commit_sha: 56131814adb9018cf18363925925a5fef374091a
sources:
  - raw/repos/live-stock-registry/README.md
  - raw/repos/live-stock-registry/helm/openg2p-livestock-registry/Chart.yaml
  - raw/repos/live-stock-registry/helm/openg2p-livestock-registry/app-readme.md
  - raw/repos/live-stock-registry/helm/openg2p-livestock-registry/values.yaml
  - >-
    raw/repos/live-stock-registry/helm/openg2p-livestock-registry/questions.own.yaml
  - >-
    raw/repos/live-stock-registry/helm/openg2p-livestock-registry/templates/dashboard-bundle-configmap.yaml
related: []
tags:
  - registry
  - livestock
  - agri-stack
  - dci
  - awe
  - consent
  - farmer-registry
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/live-stock-registry/blob/56131814adb9018cf18363925925a5fef374091a/README.md
  - >-
    https://github.com/OpenG2P/live-stock-registry/blob/56131814adb9018cf18363925925a5fef374091a/helm/openg2p-livestock-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/live-stock-registry/blob/56131814adb9018cf18363925925a5fef374091a/helm/openg2p-livestock-registry/app-readme.md
  - >-
    https://github.com/OpenG2P/live-stock-registry/blob/56131814adb9018cf18363925925a5fef374091a/helm/openg2p-livestock-registry/values.yaml
  - >-
    https://github.com/OpenG2P/live-stock-registry/blob/56131814adb9018cf18363925925a5fef374091a/helm/openg2p-livestock-registry/questions.own.yaml
  - >-
    https://github.com/OpenG2P/live-stock-registry/blob/56131814adb9018cf18363925925a5fef374091a/helm/openg2p-livestock-registry/templates/dashboard-bundle-configmap.yaml
input_hash: bb5f3f2a39600bf71e8efc59133b1679345551ac0dc5d26ce364b0025a0267d5
---
## Purpose

The Livestock Registry is a domain-specific deployment of the OpenG2P registry platform, purpose-built for a livestock department within an agri-stack. It maintains three registers: an **Animal** register (10-digit Animal IDs, linked to the Farmer Registry by owner), a **Veterinarian** register (8-digit Vet IDs for animal health workers), and a **LivestockEvent** activity register that records births, vaccinations, treatments, sales, and deaths as an append-only audit trail per animal. It sits alongside the Farmer Registry in the agri-stack and exposes animal records to partner systems (insurance, credit, government services) via DCI-scoped search, gated by farmer consent. All Animal and Vet record mutations are routed through the shared AWE approval workflow before being committed.

## Public surface

The Livestock Registry's API surface is entirely inherited from the `openg2p-registry` platform subchart. This repo contributes no new endpoints — it ships custom-built images layered on top of the platform's staff-api and partner-api bases, with livestock-specific configuration injected as environment variables.

The partner-facing DCI search endpoint is configured to find animals by three owner identity types: `UIN` (national ID mapped to `owner_national_id`), `FARMER_ID` (mapped to `owner_farmer_id`), and `FID` (the animal's own functional record ID). The consent enforcement is unusual: because animals are not persons, the consent subject fields are the owner columns (`owner_national_id`, `owner_farmer_id`), not an animal ID — this means a partner with a farmer's consent gets back only that farmer's animals, enforced at the platform level.

Staff portal endpoints, IAM wiring, Registry Connector, and the Celery task surface are inherited unchanged from the platform.

No separate OpenAPI spec file is present in the structural files; the platform's spec applies. See [`helm/openg2p-livestock-registry/values.yaml`](https://github.com/OpenG2P/live-stock-registry/blob/develop/helm/openg2p-livestock-registry/values.yaml) for the DCI column mappings and allowed search fields.

## Data model

Three logical registers, each owned by this deployment's PostgreSQL database (named after the Helm release):

- **Animal** — the core register. Carries Animal ID (generated, 10 digits), ear tag, species, breed, sex, date of birth, dam linkage, acquisition method, owner identity (both `owner_farmer_id` and `owner_national_id`), and geographic placement. The owner fields are foreign references into the Farmer Registry — there is no FK across deployments, so integrity is by convention. Coded fields (species, breed, sex, acquisition type) are not stored as text; they are code-list keys resolved at runtime from Master Data's agriculture domain.
- **Veterinarian** — the vet/animal-health-worker register. Carries Vet ID (generated, 8 digits) and identity fields. No relationship to Animal in the data model; the relationship is expressed through LivestockEvent.
- **LivestockEvent** — append-only activity history. Each record ties an event type (birth, vaccination, treatment, sale, death) to an Animal and captures the animal's state at that point. Events are written by the Celery worker path, not through the approval workflow.

No migration files are present in the structural files; the platform's ORM manages schema. Full table definitions come from the openg2p-registry platform source.

## Rationale

The registry is built as a thin variant overlay over `openg2p-registry` rather than a standalone application. This reuses the entire platform stack — AWE, Keycloak, DCI partner API, Registry Connector, Superset dashboards, db-seed machinery, sanity checks — without forking or duplicating. The variant identity (`registryVariant: livestock-registry`) drives naming in consent scope strings, Keycloak client registration, and Superset connection names, so multiple registry variants can coexist in one namespace.

The consent ownership design (mapping consent subjects to animal owner columns rather than to Animal IDs) reflects the domain reality that farmers, not animals, are the rights-bearing subjects in an agri-stack. This is a non-obvious configuration; it is spelled out explicitly in `REGISTRY_PARTNER_API_DCI_CONSENT_SUBJECT_FIELDS` in `values.yaml`.

IAM registration is run as a regular Kubernetes Job rather than a Helm hook because Rancher can silently skip hooks on managed installs, which would leave the registry unregistered with Keycloak. This diverges from the platform default (`runAsHook: true`) and is documented in the values overlay.

## State and lifecycle

**Animal record lifecycle** (driven by AWE approval before commit):
- `DRAFT` → `PENDING_APPROVAL` → `ACTIVE` — standard intake path; every new animal and every field change, including ownership transfers, passes through AWE.
- Sample data loaded at install is inserted directly as `ACTIVE` (bypassing approval).

**Animal operational states** (expressed via LivestockEvent):
- Animal exists in herd → sale event recorded → ownership transferred (new Animal record or owner field update, again through AWE).
- Death event recorded → animal marked deceased in its record.

**LivestockEvent** records are append-only facts; they are not approved. The Celery worker writes them directly. Sample events (births, vaccinations, treatments, a sale, a death for the sample animals) are loaded by a separate one-shot Celery task, gated by `REGISTRY_CELERY_WORKERS_ACTIVITY_LOAD_SAMPLE_DATA`.

**Vet records** follow the same AWE approval path as Animal records.

AWE approval policies and demo approver accounts (`alex.carter`, `nina.patel`) are sample data; production deployments configure policies in AWE's admin portal.

## Dependencies

**Internal (other OpenG2P entities):**
- `openg2p-registry` (subchart, pinned at `1.3.3-rc.932`) — provides all runtime services: staff-api, partner-api, celery-worker, celery-beat, db-seed, IAM registration, Registry Connector, Superset import job, sanity checks.
- Farmer Registry — linked by convention via `owner_farmer_id` and `owner_national_id` on Animal records; no service-to-service call, no FK.
- AWE (Approval Workflow Engine) — shared instance in `commons-services`; every Animal and Vet mutation routes through it. The db-seed job writes this release's callback secret to the shared AWE database on install.
- Master Data — provides `LIVESTOCK_*` code lists (species, breed, sex, acquisition type, event types) via API at runtime; `masterDataReadMode: api`. The agriculture domain must be loaded into Master Data before this registry is usable (`geoSeed.domains: [agriculture]`).
- Consent Manager — enforces that DCI partner searches are scoped to the subject's animals only.

**External:**
- PostgreSQL (`commons-postgresql`) — primary data store; database named after the Helm release.
- S3-compatible object store (commons Garage) — DCI output templates and signed document links; the host must be browser-reachable.
- Keycloak/IAM — authentication and permission enforcement.
- Apache Superset — optional dashboard visualization; install continues without it.

## Cross-layer flows

No flow pages exist yet. Relevant cross-entity flows that warrant dedicated pages:
- DCI partner search for a farmer's animals (partner → partner-api → consent check → Animal register query) — no flow page exists yet
- AWE approval of Animal or Vet record mutation (staff portal → staff-api → AWE → callback → commit) — no flow page exists yet
- LivestockEvent recording via Celery worker — no flow page exists yet

## Deployment shape

Single Helm chart (`openg2p-livestock-registry`) wrapping the `openg2p-registry` subchart. Services in a typical install:

- `staff-api` — Python/FastAPI, livestock-specific image built FROM the platform's base
- `staff-ui` — React, livestock-specific image with overrides/ applied on top of the platform source
- `partner-api` — Python/FastAPI, livestock-specific image; DCI search entry point
- `celery-worker` — background tasks including sample-event seeding
- `celery-beat` — scheduler for recurring tasks
- `db-seed` job — one-shot on install/upgrade; loads sample animals, vets, and DCI output templates
- Registry Connector — ingestion gateway (ODK Central, webhooks, event buses into partner-api); enabled by default

Beneficiary portal, Agent Portal, and Agent Portal UI are explicitly disabled.

The Superset dashboard bundle (`lsr-dashboards.zip`, shipped as a binary ConfigMap) is imported post-install/post-upgrade via a Helm hook with weight 49, before the platform's import Job at weight 50. The bundle carries ~10 charts and one overview dashboard; each install gets its own Superset connection and dashboard copies titled `<release> · <title>`.

ID generation pools: Animal (10-digit pool named `animal`) and Veterinarian (8-digit pool named `veterinarian`), provisioned by the platform's ID generator subchart.

See `helm/openg2p-livestock-registry/` for the full Helm configuration.

## Where to read deeper

- [`raw/repos/live-stock-registry/helm/openg2p-livestock-registry/Chart.yaml`](https://github.com/OpenG2P/live-stock-registry/blob/develop/helm/openg2p-livestock-registry/Chart.yaml) — chart metadata, subchart dependency pin, and narrative description of what the registry covers
- [`raw/repos/live-stock-registry/helm/openg2p-livestock-registry/values.yaml`](https://github.com/OpenG2P/live-stock-registry/blob/develop/helm/openg2p-livestock-registry/values.yaml) — the authoritative deployment config: DCI column mappings, consent subject fields, allowed search fields, ID pool sizes, service toggles, Superset settings
- [`raw/repos/live-stock-registry/helm/openg2p-livestock-registry/app-readme.md`](https://github.com/OpenG2P/live-stock-registry/blob/develop/helm/openg2p-livestock-registry/app-readme.md) — domain vocabulary, register field lists, coded-field conventions
- [`raw/repos/live-stock-registry/helm/openg2p-livestock-registry/questions.own.yaml`](https://github.com/OpenG2P/live-stock-registry/blob/develop/helm/openg2p-livestock-registry/questions.own.yaml) — installer UI questions specific to this registry (sample events toggle)
- [`raw/repos/live-stock-registry/helm/openg2p-livestock-registry/templates/dashboard-bundle-configmap.yaml`](https://github.com/OpenG2P/live-stock-registry/blob/develop/helm/openg2p-livestock-registry/templates/dashboard-bundle-configmap.yaml) — Superset dashboard import hook mechanics
