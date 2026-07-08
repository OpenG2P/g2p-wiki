---
title: National Social Registry (NSR)
type: entity
slug: entity-national-social-registry
commit_sha: 87fb3a76050d5d7ef45f3e900b0928074201a6b1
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
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/bene-portal-api/deployment.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/celery-beat-producer/deployment.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/celery-worker/deployment.yaml
related:
  - entity-audit-manager
  - entity-id-generator
  - entity-keycloak-init
  - entity-awe
tags:
  - registry
  - social-registry
  - nsr
  - helm
  - python
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/87fb3a76050d5d7ef45f3e900b0928074201a6b1/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/87fb3a76050d5d7ef45f3e900b0928074201a6b1/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/87fb3a76050d5d7ef45f3e900b0928074201a6b1/helm/openg2p-nsr/questions.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/87fb3a76050d5d7ef45f3e900b0928074201a6b1/helm/openg2p-nsr/templates/_helpers.tpl
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/87fb3a76050d5d7ef45f3e900b0928074201a6b1/helm/openg2p-nsr/templates/_validate.tpl
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/87fb3a76050d5d7ef45f3e900b0928074201a6b1/helm/openg2p-nsr/templates/awe-callback-hmac-secret.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/87fb3a76050d5d7ef45f3e900b0928074201a6b1/helm/openg2p-nsr/templates/db-seed/job.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/87fb3a76050d5d7ef45f3e900b0928074201a6b1/helm/openg2p-nsr/templates/iam-register/job.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/87fb3a76050d5d7ef45f3e900b0928074201a6b1/helm/openg2p-nsr/templates/iam-register/configmap.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/87fb3a76050d5d7ef45f3e900b0928074201a6b1/helm/openg2p-nsr/templates/bene-portal-api/deployment.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/87fb3a76050d5d7ef45f3e900b0928074201a6b1/helm/openg2p-nsr/templates/celery-beat-producer/deployment.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/87fb3a76050d5d7ef45f3e900b0928074201a6b1/helm/openg2p-nsr/templates/celery-worker/deployment.yaml
---
## Purpose

The National Social Registry (NSR) is a government-grade prototype registry built directly on top of the OpenG2P Registry Platform. Its role in the OpenG2P stack is to serve as the canonical implementation of a country-level social registry: it aggregates household and individual registrant data from multiple ingestion channels (staff-driven onboarding, partner API submissions, beneficiary self-registration), assigns stable registry IDs, and exposes that data for downstream use by social protection programmes. NSR is the reference deployment that validates the OpenG2P registry stack's fitness for national-scale operation, including IAM integration, audit trails, asynchronous processing, and automated workflow approval.

## Public surface

NSR exposes four distinct API surfaces, each running as its own Kubernetes Deployment:

- **Staff Portal API** — the primary back-office interface for registry staff. Handles data entry, change-request management, search, document management, and ID assignment.
- **Staff Portal UI** — a web frontend served alongside the Staff Portal API.
- **Partner API** — an ingestion endpoint for trusted external partners submitting bulk or individual registrant data; the entry point for the partner ingest flow.
- **Beneficiary Portal API** — a self-service surface for registered individuals and households to view or update their own records.

All API components expose a `/ping` health endpoint that the `db-seed` Job polls before seeding. No OpenAPI spec was present in the ingested structural files; for endpoint details, consult the Docker image source repositories for each component.

The IAM integration is notable: at every install and upgrade, a post-hook Job auto-registers this NSR instance with the IAM staff-portal API, pushing the application tile, roles, and `<resource>:<action>` permissions catalog. This allows multiple NSR instances to coexist in one Keycloak realm, each identified by its own `client_id` / `application_mnemonic`.

## Data model

NSR owns two primary data stores and depends on two external ones:

- **Registry DB (PostgreSQL)** — the core store: households, individuals, and NSR-specific extension tables. Tables are created by the API services on startup (not by migrations run at deploy time); the db-seed Job deliberately waits for all APIs to be healthy before seeding, to ensure the schema exists.
- **Master Data DB (PostgreSQL)** — geo reference data (administrative divisions). This database belongs to the `commons-services` release; NSR holds credentials to it but does not own or migrate it. The db-seed Job optionally loads geo data here (`LOAD_GEO_DATA` flag).
- **MinIO (S3)** — object store for individual profile images (up to 500 in sample data) and Jinja2 document templates. NSR generates pre-signed S3 URLs that browsers follow directly, so the MinIO API endpoint must be reachable from end-user browsers, not just from within the cluster.
- **AWE DB (PostgreSQL)** — the Automated Workflow Engine's own database. NSR's db-seed Job seeds AWE configuration rows (including the `callback_secret` row for HMAC validation), but the AWE service itself is deployed and owned by commons-services.

The sample data set (loadable via `dbSeed.loadSampleData`) comprises 100 households and 500 individuals, used for demos and testing.

## Rationale

**Self-sufficient Helm chart**: The NSR chart was formerly a thin wrapper around the `openg2p-registry` base chart, inheriting its templates and defaults. It was restructured to absorb those templates directly, decoupling NSR's release cycle from the base chart's. This lets NSR carry NSR-specific ID generator configuration and Docker image references without requiring a coordinated base-chart release.

**AWE as a shared service**: AWE is intentionally not bundled in the NSR chart. The Helm chart comment makes this explicit: AWE is installed once per environment by `commons-services`, and all registries in that environment share one instance. This avoids per-registry AWE DB proliferation and simplifies AWE upgrades.

**HMAC secret as a first-class hook resource**: The AWE callback HMAC secret was previously abused via a second `postgres-init.databases` entry, which caused two problems: duplicate Job names under Helm 4 server-side apply, and the postgres-init script overwriting the registry DB user's password with the HMAC value. The secret is now minted as a dedicated pre-install/pre-upgrade hook with `resource-policy: keep`, ensuring stability across reinstalls.

**WebSub disabled by default**: The `websub` and `websub-consolidator` sub-charts (sourced from MOSIP's Helm repo, not OpenG2P's) require an external Kafka broker and a WebSub config-server that this chart does not provision. They are opt-in for deployments that bring their own event infrastructure.

**18-character release name cap**: A hard Helm validation guard enforces release names of ≤ 18 characters. The constraint comes from Kubernetes' 63-character limit on the auto-injected `batch.kubernetes.io/job-name` pod label; with the chart's DB-name template, longer release names cause `helm install` to fail mid-way. The guard converts this into an upfront, actionable error.

## State and lifecycle

The db-seed Job implements a sequenced startup protocol that reflects the dependency order of the NSR stack:

1. **Wait for PostgreSQL** — polls `pg_isready` until the registry DB accepts connections.
2. **Wait for API pods** — polls each enabled API's `/ping` endpoint; Celery Beat and Celery Worker have no HTTP endpoint and are assumed ready once APIs are up.
3. **Wait for AWE** (if AWE enabled) — polls AWE's `/v1/awe/health` endpoint.
4. **Seed** — runs SQL scripts, optionally loads sample data, uploads images to MinIO, uploads Jinja templates to MinIO.

The IAM registration Job (running after db-seed) is retry-based: it first polls the IAM staff-portal API (`/ping`), then acquires a Keycloak `client_credentials` token with retries, then posts the registration payload with retries. This tolerates the Keycloak client still provisioning when the Job starts.

## Dependencies

**Internal (OpenG2P)**:
- [[entity-id-generator]] — bundled as a sub-chart; issues stable individual and household IDs with NSR-specific configuration (12-digit individual, 10-digit household by default).
- [[entity-keycloak-init]] — bundled as a sub-chart; provisions the Keycloak realm, OIDC client, and client secret at install time.
- [[entity-awe]] — consumed as a shared service from commons-services; NSR seeds AWE configuration and registers an HMAC callback secret but does not deploy AWE itself.
- [[entity-audit-manager]] — optional; staff-portal-api emits audit events to a shared Audit Manager instance when `global.auditEnabled` is true and `global.auditManagerUrl` is configured. Available from staff-portal-api 1.1.x onwards.
- IAM (OpenG2P Identity and Access Management) — receives the NSR application tile and permissions catalog via the `iam-register` post-install Job.

**External**:
- PostgreSQL — registry DB, master data DB, AWE DB (all external; `postgres-init` sub-chart handles DB/user creation, optionally enabled).
- Redis — Celery broker between `celery-beat-producer` and `celery-worker`; bundled as a sub-chart dependency, conditionally enabled.
- MinIO (S3-compatible) — profile images and Jinja templates; must be reachable from end-user browsers for pre-signed URL flows.
- Keycloak — OIDC identity provider; `keycloak-init` sub-chart provisions the per-release client.
- Kafka + WebSub config-server — required only when `websub`/`websub-consolidator` are enabled; not provisioned by this chart.

## Cross-layer flows

- Partner data ingestion via Partner API into the registry DB — no flow page exists yet.
- Beneficiary self-registration or record update via Beneficiary Portal API — no flow page exists yet.
- Audit event emission from staff-portal-api operations to the Audit Manager — no flow page exists yet.
- AWE workflow approval callback (webhook from AWE to staff-portal-api, HMAC-validated) — no flow page exists yet.

## Deployment shape

Six application Deployments in a single Helm release: `staff-portal-api`, `staff-portal-ui`, `partner-api`, `bene-portal-api`, `celery-beat-producer`, `celery-worker`. Two post-install/post-upgrade Jobs: `db-seed` (hook-weight 10) and `iam-register` (hook-weight 20). Optional sub-chart Deployments: `postgres-init` (Job), `redis`, `openg2p-id-generator`, `keycloak-init`.

Traffic ingress is via Istio Gateway + VirtualService per component; each API component has its own Gateway/VirtualService templates. The Rancher catalog integration is built into the chart annotations for UI-driven deployments.

Helm release names are hard-capped at 18 characters. Versioning is branch-driven: the CI `helm-publish` workflow derives the SemVer from the branch name and overrides the chart `version` field at package time; the `version: 1.0.0` in `Chart.yaml` is a local-only placeholder.

Configuration surface is exposed via `helm/openg2p-nsr/questions.yaml` for Rancher-based deployments; key globals are `registryHostname`, `postgresqlHost`, `keycloakBaseUrl`, and `minioHost`.

## Where to read deeper

- `raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml` — dependency graph, sub-chart versions, design rationale comments.
- `raw/repos/national-social-registry/helm/openg2p-nsr/questions.yaml` — full configuration surface; authoritative list of operator-facing knobs.
- `raw/repos/national-social-registry/helm/openg2p-nsr/templates/db-seed/job.yaml` — startup sequencing, seed flags, and multi-DB credential wiring.
- `raw/repos/national-social-registry/helm/openg2p-nsr/templates/iam-register/job.yaml` — IAM auto-registration flow, retry logic, payload substitution.
- `raw/repos/national-social-registry/helm/openg2p-nsr/templates/awe-callback-hmac-secret.yaml` — HMAC secret lifecycle and the rationale comment explaining the prior postgres-init abuse.
- `raw/repos/national-social-registry/helm/openg2p-nsr/templates/_validate.tpl` — release-name length guard with derivation of the 18-char limit.
