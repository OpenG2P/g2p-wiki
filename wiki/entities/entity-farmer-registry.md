---
title: Farmer Registry
type: entity
slug: entity-farmer-registry
commit_sha: c5e4dfa9caa5338ea31f80ff250b96965bbd66cd
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/questions.yaml
related: []
tags:
  - agriculture
  - registry
  - social-protection
  - farmer
  - household
created: 2026-05-01
updated: 2026-05-01
confidence: medium
---

## Purpose

The Farmer Registry is an OpenG2P product built on top of the OpenG2P Registry Gen 2 platform, specialised for registering farmers and their associated agricultural assets: households, land parcels, crops, livestock, farm inputs, and membership details. It is used by social-protection and agricultural programmes to target, enrol, and deliver benefits. The repository contributes the domain-specific Python extension package (`farmer-extension/`) — containing SQLAlchemy models, Pydantic schemas, domain services, an ID generator configuration, and seed SQL — on top of the base registry infrastructure; no base-chart templates are redefined.

## Public surface

No OpenAPI specification files were present in the ingested structural files. The helm chart exposes five networked services whose ingress hostnames are derived from the configured `registryHostname`:

| Service | Default hostname pattern |
|---|---|
| Staff Portal UI | `{registryHostname}` |
| Staff Portal API | `staff-{registryHostname}` |
| Partner API | `partner-{registryHostname}` |
| ID Generator | `idgenerator-{release-name}.{namespace}.openg2p.org` |
| DB Seed | Job (no ingress) |

A Beneficiary Portal API component is available via the base chart (`benePortalApi`) but disabled by default in the Farmer Registry deployment.

The ID Generator service issues two foundational ID types: `farmer` (12-digit IDs) and `household` (10-digit IDs).

## Data model

The `farmer-extension/` Python package defines the Farmer Registry domain model on top of the base registry schema. Per the README, the extension covers the following domain entities:

- **Farmer** — individual farmer record, issued a 12-digit foundational ID
- **Household** — household unit grouping one or more farmers, issued a 10-digit foundational ID
- **Land** — land parcels associated with a household or farmer
- **Crop** — crop records linked to land
- **Livestock** — livestock records
- **Farm input** — input (seed, fertiliser, etc.) records
- **Membership** — programme or group membership details

The canonical model definitions reside in `farmer-extension/src/.../` (SQLAlchemy models) and the seed SQL and sample data live under `farmer-extension/src/.../sample_data/`. No migration files were included in the ingested structural files.

## Dependencies

**Internal (OpenG2P):**
- OpenG2P Registry Gen 2 platform (`openg2p-registry` base Helm chart, version `0.0.0-develop`) — provides all infrastructure templates, deployments, services, ingress rules, and default configuration
- OpenG2P ID Generator service — integrated via the base chart; configured with Farmer Registry ID types

**External:**
- PostgreSQL — primary relational data store (host configured via `global.postgresqlHost`)
- Keycloak — OIDC identity provider used by all components (URL configured via `global.keycloakBaseUrl`); optional Keycloak Init Job creates the realm and OIDC client
- RabbitMQ — message broker for Celery asynchronous task processing (wired by the base chart)

## Deployment shape

The Farmer Registry deploys as five components, each built from a distinct Docker image produced by this repository:

| Component | Image | Mode |
|---|---|---|
| Staff Portal API | `openg2p/openg2p-farmer-registry-staff-portal-api:develop` | Long-running API server |
| Partner API | `openg2p/openg2p-farmer-registry-partner-api:develop` | Long-running API server |
| Staff Portal UI | `openg2p/openg2p-farmer-registry-staff-portal-ui:develop` | Long-running web server |
| Celery Beat Producer | `openg2p/openg2p-farmer-registry-celery:develop` | Scheduler mode (env-var-selected) |
| Celery Worker | `openg2p/openg2p-farmer-registry-celery:develop` | Worker mode (env-var-selected) |
| DB Seed | `openg2p/openg2p-farmer-registry-db-seed:develop` | One-shot Kubernetes Job |

The Helm deployment is a thin wrapper chart (`openg2p-farmer-registry`, version `0.0.0-develop`) that adds only image overrides and ID-type configuration on top of the `openg2p-registry` base chart. All infrastructure templates, ingress, resource defaults, and helper jobs come from the base chart.

The DB Seed job loads register definitions, schemas, tabs, sections, and attribute lookups; an optional `loadSampleData` flag inserts demo households, farmers, lands, crops, livestock, and farm inputs (intended for dev/test only).

The chart carries Rancher catalog annotations (`catalog.cattle.io/certified: partner`) and ships a `questions.yaml` for Rancher UI-driven installs. Minimum Kubernetes version: 1.23.0.

## Where to read deeper

- `raw/repos/farmer-registry/README.md` — repository layout overview and pointer to full documentation
- `raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml` — versioning convention and base-chart dependency declaration
- `raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml` — complete list of Farmer Registry image overrides and ID-type configuration
- `raw/repos/farmer-registry/helm/openg2p-farmer-registry/README.md` — installation instructions, upgrade guidance, and Rancher form notes
- `raw/repos/farmer-registry/helm/openg2p-farmer-registry/questions.yaml` — full Rancher UI form surface (all configurable knobs)
