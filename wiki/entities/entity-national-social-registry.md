---
title: National Social Registry (NSR)
type: entity
slug: entity-national-social-registry
commit_sha: 3e44be794f1759d453862f632845e5fd378c5c0a
sources:
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/questions.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/templates/_helpers.tpl
  - raw/repos/national-social-registry/helm/openg2p-nsr/templates/_validate.tpl
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/awe-callback-hmac-secret.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/db-seed/job.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/iam-register/job.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/iam-register/configmap.yaml
related: []
tags:
  - registry
  - nsr
  - social-protection
  - helm
  - deployment
  - prototype
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/questions.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/templates/_helpers.tpl
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/templates/_validate.tpl
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/templates/awe-callback-hmac-secret.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/templates/db-seed/job.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/templates/iam-register/job.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/templates/iam-register/configmap.yaml
---
## Purpose

The National Social Registry (NSR) is an OpenG2P-branded prototype of a national-scale social registry built as a self-sufficient deployment layer on top of the OpenG2P Registry Platform. This repository's primary artefact is a Helm chart (`openg2p-nsr`) that assembles the full NSR stack — staff portal API/UI, partner API, beneficiary portal API, asynchronous Celery workers, an NSR-configured ID generator, and a database seeding job — into a single deployable unit with NSR-specific branding, ID configurations, and IAM role registration. The application code itself lives in the OpenG2P Registry Platform repositories; this repo supplies the NSR-specific packaging, configuration, and extension tables on top of that platform.

## Public surface

Four distinct API surfaces are deployed as independent services:

- **Staff Portal API** — the primary back-office API used by registry operators. Registers its full roles/permissions catalog with the OpenG2P IAM service at install time, enabling RBAC.
- **Partner API** — accepts data ingest and queries from government or integration partners.
- **Beneficiary Portal API** — serves beneficiary-facing self-service flows; gated independently from staff operations.
- **Staff Portal UI** — a frontend that proxies through to the Staff Portal API.

All three backend APIs expose a `/ping` health endpoint that the db-seed job polls to gate startup sequencing. No OpenAPI spec was present in the ingested structural files; endpoint-level details are not derivable from this source.

## Data model

The NSR owns two primary databases and references a third:

- **Registry DB** (`nsr`) — owns all application data: individuals, households, and NSR-specific extension tables. The db-seed job can optionally load 100 sample households and 500 individuals along with NSR sub-tables.
- **Master Data DB** — geo reference data (administrative geography). Owned by a separate `commons-services` release; NSR holds credentials and the db-seed job writes to it for geo reference seeding.
- **AWE DB** — owned by the shared AWE (Address Verification Engine) service. NSR's db-seed job seeds the AWE `callback_secret` table during install to wire up HMAC-signed webhook callbacks between AWE and this registry.

MinIO object storage holds profile images (linked to individual records) and Jinja templates (used for document generation). Pre-signed S3 URLs are generated server-side and followed directly by browsers, so the MinIO S3 API host must be publicly reachable from end users — not just from within the cluster.

No migration files were present in the ingested structural files; schema details live in the application-layer registry platform repositories.

## Rationale

**From wrapper to self-contained chart**: `openg2p-nsr` was originally a thin wrapper over an `openg2p-registry` base chart. The base chart's templates and defaults were absorbed directly into this chart, eliminating the inter-chart dependency and making NSR independently deployable and versioned without requiring a compatible base chart release.

**AWE externalized**: The AWE service is deliberately not bundled here. It is installed once per environment by `commons-services`. Bundling it would run a redundant AWE instance per registry deployment; the shared instance can serve multiple registries in the same cluster.

**WebSub disabled by default**: WebSub and websub-consolidator sub-charts are listed as dependencies but disabled because they require an external Kafka cluster and a websub config-server, neither of which is provisioned by this chart.

**IAM self-registration**: The chart registers its application tile, roles, and permissions with the OpenG2P IAM service via a post-install Kubernetes Job. This lets multiple NSR instances coexist in the same Keycloak realm, each registering under its own `client_id` (= `application_mnemonic`).

**18-character release name cap**: A validation guard in `_validate.tpl` rejects release names longer than 18 characters. The constraint comes from Kubernetes' 63-character label value limit: the release name appears twice in the `postgres-init` id-generator Job name (`<release>-idgen-pg-init-<release>-idgenerator`), and the auto-injected `batch.kubernetes.io/job-name` label would exceed 63 characters for longer names.

**AWE HMAC secret lifecycle**: The AWE callback HMAC signing secret is minted as a pre-install/pre-upgrade Kubernetes Secret hook with `resource-policy: keep` rather than through `postgres-init`'s secret mechanism. The original approach (a second `postgres-init.databases` entry) caused two bugs: duplicate Job names under Helm 4 server-side apply, and postgres-init overwriting the registry DB user's password with the HMAC value on idempotent re-runs.

## State and lifecycle

The db-seed job's startup sequencing reveals the expected deployment order:

1. PostgreSQL becomes reachable.
2. Staff Portal API, Partner API, and Beneficiary Portal API start and run ORM migrations (tables are created by application startup, not by the db-seed job).
3. db-seed runs SQL seed scripts, optionally followed by sample data load, image uploads to MinIO, and Jinja template uploads.
4. AWE DB is seeded (if AWE is enabled) to register the HMAC callback secret and callback URL.
5. IAM registration Job runs (after keycloak-init completes) to push the application tile and permission catalog to IAM.

Application-level record lifecycle states (e.g., individual or household approval states) are not visible in the deployment-layer structural files and require reading the registry platform application code.

## Dependencies

**Internal (OpenG2P stack)**:
- OpenG2P Registry Platform — application code; NSR Docker images are NSR-branded variants of registry platform images
- OpenG2P ID Generator (`openg2p-id-generator` v0.0.0-develop.42+) — generates individual (12-digit) and household (10-digit) IDs with NSR-specific configuration
- OpenG2P IAM Service — application self-registration, RBAC catalog, Keycloak token issuance
- OpenG2P AWE (Address Verification Engine) — shared per-environment instance; consumed via HTTP + HMAC-signed callbacks
- OpenG2P Audit Manager — optional; receives audit events from staff-portal-api 1.1.x and later
- Master Data Service — geo reference data; separate `commons-services` deployment

**External**:
- PostgreSQL — three databases: registry (`nsr`), master-data (geo), AWE
- Redis 19.6.4 — Celery broker for the async task queue
- Keycloak — OIDC identity provider; `keycloak-init` provisions the per-release realm and OIDC client
- MinIO — S3-compatible object storage for profile images and document templates; requires public S3 API hostname
- Kafka + WebSub config-server — required only when WebSub event hub is enabled (disabled by default)
- Istio — service mesh; all APIs have Gateway and VirtualService templates

## Cross-layer flows

- Staff operator data entry and record management via Staff Portal API — no flow page exists yet.
- Partner data ingest through the Partner API into registry records — no flow page exists yet.
- Beneficiary self-service lookup and update via Beneficiary Portal API — no flow page exists yet.
- AWE asynchronous address verification: staff-portal-api submits address for verification; AWE calls back via HMAC-signed webhook — no flow page exists yet.
- Audit event emission from staff-portal-api to Audit Manager on state-changing operations — no flow page exists yet.

## Deployment shape

Six long-running Deployments (staff-portal-api, staff-portal-ui, partner-api, bene-portal-api, celery-beat-producer, celery-worker) plus the id-generator sub-chart deployment. Three Kubernetes Jobs run at install/upgrade time: postgres-init (DB provisioning), db-seed (post-install, waits for APIs), and iam-register (post-install, waits for keycloak-init). One pre-install Secret hook provisions the AWE HMAC signing secret.

HPA is available on the beneficiary portal API. All three backend APIs have Istio Gateway and VirtualService templates. Logging is handled cluster-wide via OpenTelemetry + Loki; no per-chart log config.

Release names are hard-capped at 18 characters by a pre-install validation guard (`_validate.tpl`).

## Where to read deeper

- `raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml` — sub-chart dependency list, version handling, AWE/WebSub architectural notes
- `raw/repos/national-social-registry/helm/openg2p-nsr/questions.yaml` — full operator configuration surface (~30 Rancher UI questions covering hostnames, images, AWE, audit, CSRF, db-seed)
- `raw/repos/national-social-registry/helm/openg2p-nsr/templates/db-seed/job.yaml` — startup sequencing, three-database seed scope, MinIO image/template upload
- `raw/repos/national-social-registry/helm/openg2p-nsr/templates/iam-register/job.yaml` — IAM self-registration flow and retry logic
- `raw/repos/national-social-registry/helm/openg2p-nsr/templates/awe-callback-hmac-secret.yaml` — HMAC secret lifecycle engineering and rationale for not using postgres-init
- `raw/repos/national-social-registry/helm/openg2p-nsr/templates/_validate.tpl` — release name guard with derivation of the 18-character cap
