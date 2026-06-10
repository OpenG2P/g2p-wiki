---
title: Farmer Registry
type: entity
slug: entity-farmer-registry
commit_sha: 8763b08371df96af3ba39429b3998da96bc4ed25
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/questions.yaml
related: []
tags:
  - registry
  - agriculture
  - farmer
  - social-protection
  - helm
  - python
created: 2026-06-10T00:00:00.000Z
updated: 2026-06-10T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/8763b08371df96af3ba39429b3998da96bc4ed25/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/8763b08371df96af3ba39429b3998da96bc4ed25/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/8763b08371df96af3ba39429b3998da96bc4ed25/helm/openg2p-farmer-registry/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/8763b08371df96af3ba39429b3998da96bc4ed25/helm/openg2p-farmer-registry/values.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/8763b08371df96af3ba39429b3998da96bc4ed25/helm/openg2p-farmer-registry/questions.yaml
---
## Purpose

Farmer Registry is an instantiation of the OpenG2P Registry Gen 2 platform scoped to the agricultural domain. It extends the platform with a Python package (`farmer-extension`) that adds domain-specific SQLAlchemy models, Pydantic schemas, domain services, an ID generator configuration, and seeded configuration SQL for the entities that matter in agricultural and social-protection targeting: farmers, households, lands, crops, livestock, farm inputs, and membership details. Everything else — the API surface, background workers, UI, infrastructure templates, access control — comes unmodified from the base platform. Farmer Registry is therefore a vertical slice of the Gen 2 platform, not a standalone service.

## Public surface

The Farmer Registry exposes the same five-service surface as the base Registry Gen 2 platform: Staff Portal API, Partner API, Staff Portal UI, Celery Worker, and Celery Beat Producer. The `farmer-extension` package may add domain-specific endpoints or data-model routes on top, but no OpenAPI spec is present in the ingested structural files for this repo. The public API contract is inherited from the base platform; characterisation of that surface lives with the base platform entity. The only Farmer-Registry-specific contribution to the API surface is the domain data model that those inherited endpoints operate over.

The Rancher questions form (`questions.yaml`) exposes the commonly-changed operator knobs: hostname, Keycloak URL, per-image tag overrides, DB seed toggle, and sample-data toggle. Advanced configuration requires editing `values.yaml` directly.

## Data model

The `farmer-extension` package is the sole owner of the Farmer Registry's domain model. It defines SQLAlchemy models and Pydantic schemas for:

- **Farmer** — the individual enrolled in the registry, the leaf record of the domain.
- **Household** — the grouping unit above the farmer; receives a separate 10-digit foundational ID.
- **Land** — a parcel of agricultural land associated with a household or farmer.
- **Crop** — crop types grown on a land parcel.
- **Livestock** — livestock holdings attached to a farmer or household.
- **Farm inputs** — inputs (seeds, fertiliser, etc.) received or applied.
- **Membership** — associative records linking farmers to groups, schemes, or organisations.

The two foundational ID types — `farmer` (12 digits) and `household` (10 digits) — are issued by the platform's ID Generator service and represent the durable identifiers that programmes use to target and enrol beneficiaries.

Migration files are not present in the ingested structural files. Point at `farmer-extension/src/` for model definitions and at sample SQL files under `farmer-extension/src/.../sample_data/` for the seeded configuration rows.

## Rationale

The thin-wrapper pattern was chosen deliberately: the Farmer Registry contributes only the domain model and seeded configurations, pulling all infrastructure, templates, and operational defaults from the base `openg2p-registry` chart. This means:

1. Platform improvements (security patches, new features, API upgrades) propagate to the Farmer Registry by bumping the base chart dependency — no parallel maintenance burden.
2. The Farmer Registry can be stood up in a new context by supplying only domain-specific overrides, keeping the deployment surface narrow.
3. Other vertical registries (e.g., National Social Registry) can follow the same pattern, making the extension model reusable across domains.

The branch-equals-version convention (`0.0.0-develop` on the `develop` branch, dropping the `-develop` suffix on release) ties chart version to source branch, simplifying CI and dependency tracking between the wrapper and base chart.

## State and lifecycle

The Farmer Registry inherits the base platform's lifecycle model. No Farmer-Registry-specific state machine is visible in the structural files. The DB seed job (`dbSeed`) runs once after pod startup to load register definitions, schemas, attribute lookups, and (optionally) sample data; it is a one-shot Kubernetes Job, not a long-running service.

## Dependencies

**Internal (OpenG2P):**
- OpenG2P Registry Gen 2 core — the base platform this repo extends; all API, worker, UI, and infrastructure components come from there.
- OpenG2P Registry Gen 2 Helm chart (`openg2p-registry`) — base chart pinned at `0.0.0-develop` on the develop branch.

**External:**
- PostgreSQL — primary data store (connection via `global.postgresqlHost`).
- Keycloak — OIDC identity provider for all components (connection via `global.keycloakBaseUrl`).
- Redis — message broker for Celery workers (provided by the base chart). (The base chart README's mention of "rabbitmq" is stale; OpenG2P uses Redis as the Celery broker.)
- ID Generator service — issues foundational `farmer` and `household` IDs.

## Cross-layer flows

- Agricultural programme enrolment flow (farmer lookup → eligibility check → programme enrolment) — no flow page exists yet.
- Partner data ingest flow (external partner submits farmer data via Partner API → base platform classifies and enriches → change request raised) — no flow page exists yet.
- DB seed bootstrap flow (Helm install → dbSeed Job → register definitions + sample data loaded into PostgreSQL) — no flow page exists yet.

## Deployment shape

Five services plus one job, all Kubernetes workloads provisioned by the base chart templates:

| Service | Image |
|---|---|
| Staff Portal API | `openg2p/openg2p-farmer-registry-staff-portal-api` |
| Partner API | `openg2p/openg2p-farmer-registry-partner-api` |
| Staff Portal UI | `openg2p/openg2p-farmer-registry-staff-portal-ui` |
| Celery Worker + Beat | `openg2p/openg2p-farmer-registry-celery` (single image, mode via env vars) |
| DB Seed (Job) | `openg2p/openg2p-farmer-registry-db-seed` |

The wrapper chart carries no templates of its own — all Kubernetes manifests originate from the base `openg2p-registry` dependency. The Rancher catalog annotation (`catalog.cattle.io/certified: partner`) marks it as installable via the Rancher UI. Sample data loading is controlled by `openg2p-registry.dbSeed.loadSampleData`; the helm README recommends enabling it only for dev/test installs.

Point at `helm/openg2p-farmer-registry/` for the full chart. The base chart helm chart (`openg2p-registry`) carries all deployment templates; see the base platform entity for infrastructure detail.

## Where to read deeper

- `raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml` — dependency declaration and versioning convention.
- `raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml` — image overrides and ID type configuration; the complete list of what this wrapper contributes over the base chart.
- `raw/repos/farmer-registry/helm/openg2p-farmer-registry/README.md` — operator install instructions and upgrade path.
- `raw/repos/farmer-registry/helm/openg2p-farmer-registry/questions.yaml` — Rancher UI form structure; reveals what operator-facing knobs exist.
- `farmer-extension/src/` (not ingested) — SQLAlchemy models, Pydantic schemas, domain services, ID generator config, and sample SQL for the full domain model.
