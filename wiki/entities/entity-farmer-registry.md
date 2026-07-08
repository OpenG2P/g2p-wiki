---
title: Farmer Registry
type: entity
slug: entity-farmer-registry
commit_sha: 70c88596ad1a9b87c4605fd1a62428e1840d3e6d
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/questions.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/_helpers.tpl
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/_validate.tpl
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/awe-callback-hmac-secret.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/db-seed/job.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/iam-register/job.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/iam-register/configmap.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/bene-portal-api/deployment.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/celery-beat-producer/deployment.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/celery-worker/deployment.yaml
related: []
tags:
  - registry
  - agriculture
  - farmer
  - dci
  - awe
  - helm
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/70c88596ad1a9b87c4605fd1a62428e1840d3e6d/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/70c88596ad1a9b87c4605fd1a62428e1840d3e6d/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/70c88596ad1a9b87c4605fd1a62428e1840d3e6d/helm/openg2p-farmer-registry/questions.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/70c88596ad1a9b87c4605fd1a62428e1840d3e6d/helm/openg2p-farmer-registry/templates/_helpers.tpl
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/70c88596ad1a9b87c4605fd1a62428e1840d3e6d/helm/openg2p-farmer-registry/templates/_validate.tpl
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/70c88596ad1a9b87c4605fd1a62428e1840d3e6d/helm/openg2p-farmer-registry/templates/awe-callback-hmac-secret.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/70c88596ad1a9b87c4605fd1a62428e1840d3e6d/helm/openg2p-farmer-registry/templates/db-seed/job.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/70c88596ad1a9b87c4605fd1a62428e1840d3e6d/helm/openg2p-farmer-registry/templates/iam-register/job.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/70c88596ad1a9b87c4605fd1a62428e1840d3e6d/helm/openg2p-farmer-registry/templates/iam-register/configmap.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/70c88596ad1a9b87c4605fd1a62428e1840d3e6d/helm/openg2p-farmer-registry/templates/bene-portal-api/deployment.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/70c88596ad1a9b87c4605fd1a62428e1840d3e6d/helm/openg2p-farmer-registry/templates/celery-beat-producer/deployment.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/70c88596ad1a9b87c4605fd1a62428e1840d3e6d/helm/openg2p-farmer-registry/templates/celery-worker/deployment.yaml
---
## Purpose

Farmer Registry is a domain-specific beneficiary registry built on the OpenG2P Registry platform, scoped to agricultural populations. It stores and manages records for farmers, their households, land holdings, crops, livestock, farm inputs, and membership affiliations. It is one of the OpenG2P "vertical" registries — the same underlying platform as the Social Registry, but pre-configured with an agriculture-domain data model, ID-generation scheme (12-digit farmer IDs, 10-digit household IDs), and a seeded sample dataset for demonstrations. It exposes a staff portal for registry operators, a DCI-compliant partner API for data consumers, and a beneficiary portal API for self-service access.

## Public surface

The registry exposes four distinct HTTP APIs, each running as its own Kubernetes Deployment:

- **Staff Portal API** — the primary operator surface; manages registry configuration, ingestion, data models, change requests, and completion scoring. Inherits the RPC-shaped, permission-gated surface pattern of the OpenG2P Registry platform (see the Social Registry entity for characterisation). Auth is OIDC via Keycloak.
- **Partner API** — DCI-envelope interface for external data consumers. DCI signature verification is toggled via `global.partnerSignatureValidationEnabled`; consent enforcement via `global.consentEnforcementEnabled` (both default off; operators enable for production). Three crypto backends are supported: `partner-mgmt` (recommended, fetches keys from Partner Management), `keymanager` (legacy MOSIP path), and `local` (seeded keys, testing only).
- **Beneficiary Portal API** — self-service API for farmers to access their own records.
- **Staff Portal UI** — web front-end served from its own Deployment; talks to the Staff Portal API.

No machine-readable OpenAPI spec is present in the ingested structural files. For endpoint detail, read the source repository's API code directly.

Notable non-CRUD surfaces:
- `GET /ping` — health probe used by the db-seed init-container to gate seeding until all APIs are ready.
- The IAM registration job self-registers roles and permissions into the IAM service at install/upgrade time by POSTing a bundled `payload.json` payload — each registry instance self-declares its own application tile and permission catalog, enabling multiple instances to coexist under different Keycloak client IDs.

## Data model

No migration files were present in the ingested structural files; the data model must be read from the Python source directly.

From the Helm seed configuration, the domain entities are: **farmer** (the primary registrant), **household** (grouping unit; a farmer belongs to one household), **land** (land parcels associated with a farmer or household), **crop** (crop records per season), **livestock**, **farm inputs** (seeds, fertiliser, equipment), and **membership** (cooperative or scheme membership). A separate **master-data database** (provisioned by commons-services, not this chart) holds geographic reference data (administrative boundaries) that the registry reads but does not own.

ID generation is domain-specific: farmer records receive 12-digit IDs and household records receive 10-digit IDs, both produced by the bundled `openg2p-id-generator` sub-chart.

## Rationale

The chart description explicitly records a key architectural migration: it was previously a thin wrapper over the `openg2p-registry` base chart, delegating all templates and defaults upstream. That dependency was eliminated — the base chart's templates and defaults now live directly in the farmer-registry chart. The stated reason (inferred from the Chart.yaml comment) is self-sufficiency: a single chart that can be installed without a separate base chart dependency, simplifying versioning and per-vertical customisation.

AWE (approval workflow engine) was deliberately removed from this chart's sub-dependencies and is now consumed as a shared instance from commons-services per environment. The comment in Chart.yaml names this explicitly: "AWE is no longer bundled here — it is installed once per environment by commons-services." This avoids running N AWE instances for N registry deployments.

The HMAC secret for AWE callbacks is provisioned via a standalone Kubernetes Secret template rather than through `postgres-init`. The chart comments document the specific bug this avoids: reusing `postgres-init.databases` for a non-DB secret caused (a) duplicate Job names that failed under Helm 4 server-side apply, and (b) `postgres-init`'s idempotent `ALTER USER ... WITH PASSWORD` overwriting the registry user's password with the HMAC value on reinstall.

The release-name length is hard-capped at 18 characters. The cap is derived from the worst-case Job name pattern (`<release>-idgen-pg-init-<release>-idgenerator`), which doubles the release name and must fit in Kubernetes' 63-character label-value limit. The validation template (`_validate.tpl`) enforces this upfront with a clear error rather than allowing a cryptic mid-install failure.

## State and lifecycle

The db-seed Job models a two-phase readiness gate:
1. Waits for PostgreSQL to accept connections (`pg_isready`).
2. Polls each enabled API's `/ping` endpoint until all return 200 — because the APIs run Alembic migrations on startup and create the schema before the seed can run.

Only after both gates pass does the seed container execute SQL scripts and optionally upload sample data, profile images, and Jinja templates to MinIO.

The iam-register Job runs post-install/post-upgrade (after keycloak-init, weight 20) and self-registers the registry instance into the IAM service. It retries token acquisition and registration separately, tolerating the Keycloak client still being provisioned when the Job starts.

The AWE callback HMAC secret is provisioned with `helm.sh/resource-policy: keep` — it persists across reinstalls and is lookup-guarded to avoid overwriting the value that the AWE `callback_secret` table and the staff-portal-api signer must agree on.

## Dependencies

**Internal OpenG2P:**
- OpenG2P Registry platform (the codebase this chart's images are built from)
- AWE (Approval Workflow Engine) — shared per-environment instance from commons-services; not bundled
- Partner Management service — source of partner public keys for DCI signature verification
- Consent Manager — optional PDP endpoint for consent enforcement
- IAM service (OpenG2P IAM) — application registration and permission catalogue

**External:**
- PostgreSQL — registry database and master-data database (geo reference)
- Redis — Celery broker (via `redis` sub-chart, conditionally enabled)
- Keycloak — OIDC IdP; initialised via `keycloak-init` sub-chart
- MinIO — S3-compatible object storage for profile images and Jinja templates (external, accessed via `global.minioHost`)
- `openg2p-id-generator` — ID generation service (bundled as sub-chart alias `idgenerator`)
- Bitnami `common` chart (v2.30.0) — shared Helm helpers
- `postgres-init` (v1.2.0) — database and user bootstrap

## Cross-layer flows

- DCI partner data request (Partner API receives a DCI-envelope search request, verifies signature against Partner Management keys, optionally enforces consent via Consent Manager, returns farmer records) — no flow page exists yet.
- Farmer record change-request and approval via AWE (staff portal submits a change request, AWE approval workflow runs, HMAC-signed webhook triggers staff-portal-api callback to apply the approved change) — no flow page exists yet.
- DB seed and schema initialisation (APIs start → run Alembic migrations → db-seed job polls /ping → seeds SQL, images, templates) — no flow page exists yet.
- IAM self-registration (post-install Job obtains Keycloak client-credentials token → posts roles/permissions payload to IAM staff-portal API) — no flow page exists yet.

## Deployment shape

Seven workload types per installation: `staffPortalApi`, `staffPortalUi`, `partnerApi`, `benePortalApi`, `celeryBeatProducer`, `celeryWorker` (all Deployments with HPA support), plus `idgenerator` (sub-chart Deployment). Two post-install/post-upgrade Jobs: `db-seed` and `iam-register`. Traffic is routed via Istio Gateway and VirtualService per API service.

The Rancher catalog annotation (`catalog.cattle.io/certified: partner`) indicates this chart is published to the OpenG2P Helm registry and surfaced in Rancher's UI catalog.

Configuration surface is large (~40 Rancher questions): hostname, PostgreSQL, Keycloak, MinIO, per-component image tags, consent and partner-signature toggles, AWE globals, ID generator config, and db-seed data-loading flags.

See `helm/openg2p-farmer-registry/Chart.yaml` for sub-chart versions, and `helm/openg2p-farmer-registry/templates/` for the full Kubernetes manifest templates.

## Where to read deeper

- `raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml` — sub-chart dependencies, architectural migration notes, versioning scheme
- `raw/repos/farmer-registry/helm/openg2p-farmer-registry/questions.yaml` — full operator configuration surface (Rancher UI questions)
- `raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/_validate.tpl` — release-name length constraint and derivation
- `raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/awe-callback-hmac-secret.yaml` — HMAC secret provisioning rationale (well-commented)
- `raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/db-seed/job.yaml` — two-phase readiness gate and seed data options
- `raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/iam-register/job.yaml` — self-registration flow and retry logic
